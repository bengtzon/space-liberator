// The simulation: ship, shots, enemies, bullets, items and lives. No canvas, no DOM,
// no audio. Each step() advances one fixed step and lists what happened in events.
// Everything random comes from world.rng, so a game can be replayed exactly.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const NO_INPUT = Object.freeze({});

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function overlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return Math.abs(ax - bx) * 2 < aw + bw && Math.abs(ay - by) * 2 < ah + bh;
  }

  // Removes dead entries in place, keeping the order.
  function compact(list, keep) {
    let n = 0;
    for (let i = 0; i < list.length; i++) if (keep(list[i])) list[n++] = list[i];
    list.length = n;
  }

  function emit(world, type, data) {
    const event = data || {};
    event.type = type;
    world.events.push(event);
  }

  function createShip(invulnerable, y) {
    return {
      x: C.ship.startX, y: y || C.ship.startY, alive: true,
      invulnerable: invulnerable || 0, deadTimer: 0, tilt: 0,
      held: 0, charge: 0, cooldown: 0, weaponCooldown: 0, queued: false,
      prevFire: false, prevModule: false, prevBomb: false
    };
  }

  // opts: countdown (steps), campaign (play the level), section, bossPhase,
  // weapon, weaponLevel, module, invincible.
  function createWorld(seed, opts) {
    opts = opts || {};
    const world = {
      seed: seed >>> 0,
      rng: SL.createRng(seed),
      time: 0,
      playTime: 0,
      countdown: opts.countdown || 0,
      live: !opts.countdown,
      campaign: !!opts.campaign,
      invincible: !!opts.invincible,
      ship: createShip(0),
      lives: C.ship.lives,
      over: false,
      won: false,
      score: SL.score.create(),
      weapon: opts.weapon || null,
      weaponLevel: opts.weaponLevel || 1,
      speedLevel: 0,
      shield: false,
      bombs: C.bomb.start,
      bombTimer: 0,
      module: null,
      shots: [], enemies: [], bullets: [], items: [], spawnQueue: [], warnings: [],
      scrollX: 0,
      nextWaveIn: 40, waveCount: 0, nextId: 1,
      stats: { deaths: [], kills: {} },
      events: []
    };
    if (opts.module && SL.modules) SL.modules.give(world, opts.module);
    if (world.campaign && SL.level) SL.level.init(world, opts);
    return world;
  }

  // Adds an enemy of a known type at a place.
  function spawn(world, type, props) {
    const def = SL.enemies.types[type];
    const e = Object.assign({
      id: world.nextId++, type, x: C.width + def.w / 2 + 8, y: C.height / 2,
      vx: 0, vy: 0, w: def.w, h: def.h, hp: def.hp, maxHp: def.hp, t: 0, flash: 0
    }, props);
    if (props && props.hp) e.maxHp = props.hp;
    world.enemies.push(e);
    return e;
  }

  function addBullet(world, x, y, vx, vy) {
    world.bullets.push({ x, y, vx, vy, age: 0 });
  }

  // A bullet aimed at the ship, optionally turned by an angle.
  function aim(world, x, y, speed, turn) {
    const a = Math.atan2(world.ship.y - y, world.ship.x - x) + (turn || 0);
    addBullet(world, x, y, Math.cos(a) * speed, Math.sin(a) * speed);
  }

  function reward(world, points) {
    const result = SL.score.kill(world.score, points);
    for (let i = 0; i < result.extraLives; i++) {
      if (world.lives >= C.ship.maxLives) break;
      world.lives++;
      emit(world, 'extraLife');
    }
    return result.gained;
  }

  function destroy(world, e, scoring) {
    if (e.dead) return;
    e.dead = true;
    const def = SL.enemies.types[e.type];
    const gained = scoring && def.points ? reward(world, def.points) : 0;
    if (scoring) world.stats.kills[e.type] = (world.stats.kills[e.type] || 0) + 1;
    emit(world, 'explosion', { x: e.x, y: e.y, kind: e.type, gained });
    if (def.onDeath) def.onDeath(world, e, scoring);
  }

  // source: { kind, x, vx, pierce, charged, bounced }. Returns true if damage was done.
  function damage(world, e, amount, source) {
    if (e.dead) return false;
    const def = SL.enemies.types[e.type];
    if (def.blocks && def.blocks(e, source)) {
      emit(world, 'clink', { x: source.x, y: source.y === undefined ? e.y : source.y });
      return false;
    }
    e.hp -= amount;
    e.flash = 5;
    if (e.hp <= 0) destroy(world, e, true);
    else emit(world, 'hit', { x: source.x, y: source.y === undefined ? e.y : source.y, kind: e.type });
    return true;
  }

  // Nothing can be hit before it has entered the screen.
  function onScreen(e) {
    return e.x - e.w / 2 < C.width && e.x + e.w / 2 > 0;
  }

  function solid(world, x, y, w, h) {
    return world.campaign && SL.level ? SL.level.solid(world, x, y, w, h) : false;
  }

  function moveShip(world, input) {
    const ship = world.ship;
    let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    ship.tilt = dy;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    const speed = C.ship.speed + world.speedLevel * C.ship.speedStep;
    // The boss holds the ship at a distance, so that no spot behind its attacks is safe.
    const maxX = world.boss ? Math.min(C.ship.maxX, world.boss.x - SL.boss.KEEP_OUT) : C.ship.maxX;
    ship.x = clamp(ship.x + dx * speed, C.ship.halfW, maxX);
    ship.y = clamp(ship.y + dy * speed, C.play.top + C.ship.halfH, C.play.bottom - C.ship.halfH);
  }

  function fireShot(world) {
    const ship = world.ship;
    world.shots.push({
      kind: 'basic', x: ship.x + 20, y: ship.y + 1, vx: C.shot.speed, vy: 0,
      w: C.shot.w, h: C.shot.h, damage: C.shot.damage, pierce: false, hit: []
    });
    ship.cooldown = C.shot.cooldown;
    emit(world, 'shot');
  }

  function fireCharged(world, ratio) {
    const ship = world.ship;
    const full = ratio >= 1;
    const size = 10 + Math.round(ratio * 12);
    world.shots.push({
      kind: 'charge', x: ship.x + 24, y: ship.y + 1, vx: C.charge.speed, vy: 0,
      w: size + 10, h: size, damage: full ? C.charge.damage : 2 + Math.floor(ratio * 4),
      charged: true, pierce: full, ratio, hit: []
    });
    emit(world, 'chargedShot', { ratio });
  }

  // A charge whose button was let go outside the game (pause) is dropped.
  function cancelCharge(world) {
    const ship = world.ship;
    ship.held = 0;
    ship.charge = 0;
    ship.queued = false;
    ship.prevFire = false;
  }

  // Press fires at once; holding charges; releasing fires the charged shot.
  function handleFire(world, input) {
    const ship = world.ship;
    const fire = !!input.fire;
    if (ship.cooldown > 0) ship.cooldown--;
    if (ship.weaponCooldown > 0) ship.weaponCooldown--;
    if (fire && !ship.prevFire) ship.queued = true;
    if (ship.queued && ship.cooldown === 0) {
      fireShot(world);
      ship.queued = false;
      if (world.weapon && SL.weapons && ship.weaponCooldown === 0) SL.weapons.fire(world);
    }
    if (fire) {
      ship.held++;
      const before = ship.charge;
      ship.charge = clamp((ship.held - C.charge.delay) / (C.charge.fullSteps - C.charge.delay), 0, 1);
      if (before === 0 && ship.charge > 0) emit(world, 'chargeStart');
      if (before < 1 && ship.charge === 1) emit(world, 'chargeFull');
    } else if (ship.held > 0) {
      if (ship.charge >= C.charge.minRatio) fireCharged(world, ship.charge);
      if (ship.charge > 0) emit(world, 'chargeEnd');
      ship.held = 0;
      ship.charge = 0;
    }
    ship.prevFire = fire;
  }

  // The smart bomb: clears enemy bullets and damages everything on screen.
  function detonate(world) {
    world.bombs--;
    world.bombTimer = C.bomb.cooldown;
    world.ship.invulnerable = Math.max(world.ship.invulnerable, C.bomb.invulnerable);
    emit(world, 'bomb', { x: world.ship.x, y: world.ship.y });
    for (const b of world.bullets) emit(world, 'bulletGone', { x: b.x, y: b.y });
    world.bullets.length = 0;
    const source = { kind: 'bomb', x: world.ship.x, vx: 0, pierce: true };
    for (const e of world.enemies.slice()) {
      if (!e.dead && onScreen(e)) damage(world, e, C.bomb.damage, Object.assign({}, source, { x: e.x, y: e.y }));
    }
    if (world.boss && SL.boss) SL.boss.bomb(world, C.bomb.damage);
  }

  function handleButtons(world, input) {
    const ship = world.ship;
    if (world.bombTimer > 0) world.bombTimer--;
    const bomb = !!input.bomb, mod = !!input.module;
    if (bomb && !ship.prevBomb && world.bombTimer === 0) {
      if (world.bombs > 0) detonate(world);
      else emit(world, 'empty');
    }
    if (mod && !ship.prevModule && world.module && SL.modules) SL.modules.toggle(world);
    ship.prevBomb = bomb;
    ship.prevModule = mod;
  }

  function moveEnemies(world) {
    // New enemies added while updating are handled from the next step.
    const count = world.enemies.length;
    for (let i = 0; i < count; i++) {
      const e = world.enemies[i];
      if (e.dead) continue;
      e.t++;
      if (e.flash > 0) e.flash--;
      SL.enemies.types[e.type].update(world, e);
      if (e.x < -e.w - 60 || (e.x > C.width + 200 && e.vx > 0)) e.gone = true;
    }
  }

  function moveShots(world) {
    for (const shot of world.shots) {
      if (shot.dead) continue;
      const fromX = shot.x, fromY = shot.y;
      if (SL.weapons && shot.kind !== 'basic' && shot.kind !== 'charge') SL.weapons.move(world, shot);
      else {
        shot.x += shot.vx;
        shot.y += shot.vy;
      }
      if (shot.dead) continue;
      // Swept box, so that fast shots cannot jump over a target.
      const cx = (fromX + shot.x) / 2, cy = (fromY + shot.y) / 2;
      const w = shot.w + Math.abs(shot.x - fromX), h = shot.h + Math.abs(shot.y - fromY);
      for (const e of world.enemies) {
        if (shot.dead) break;
        if (e.dead || !onScreen(e) || shot.hit.includes(e.id)) continue;
        if (!overlap(cx, cy, w, h, e.x, e.y, e.w, e.h)) continue;
        shot.hit.push(e.id);
        const done = damage(world, e, shot.damage, shot);
        // A piercing shot goes on only through what it could destroy.
        if (!shot.pierce || !done || (!e.dead && !shot.throughArmor)) shot.dead = true;
      }
      if (!shot.dead && world.boss && SL.boss) SL.boss.hitBy(world, shot, cx, cy, w, h);
      // Walls stop shots; the laser bounces in weapons.move instead.
      if (!shot.dead && !shot.pierce && shot.kind !== 'laser' && solid(world, shot.x, shot.y, shot.w / 2, 2)) {
        shot.dead = true;
        emit(world, 'spark', { x: shot.x, y: shot.y });
      }
    }
    compact(world.shots, s => !s.dead && s.x - s.w < C.width && s.x + s.w > 0 &&
      s.y > C.play.top - 20 && s.y < C.play.bottom + 20);
  }

  function moveBullets(world) {
    for (const b of world.bullets) {
      b.x += b.vx;
      b.y += b.vy;
      b.age++;
      if (solid(world, b.x, b.y, 3, 3)) b.dead = true;
    }
    compact(world.bullets, b => !b.dead && b.x > -10 && b.x < C.width + 10 && b.y > C.play.top - 6 && b.y < C.play.bottom + 6);
  }

  function moveItems(world) {
    const ship = world.ship;
    for (const item of world.items) {
      item.t++;
      if (item.homing && ship.alive) {
        const dx = ship.x - item.x, dy = ship.y - item.y, d = Math.hypot(dx, dy) || 1;
        item.x += dx / d * 2.4;
        item.y += dy / d * 2.4;
      } else {
        item.x -= 0.8;
        item.y = clamp(item.y + Math.sin(item.t / 25) * 0.9, C.play.top + 14, C.play.bottom - 14);
      }
      // Items never bob into walls or crates.
      if (!item.homing && solid(world, item.x, item.y, 22, 22)) item.y = SL.level.freeY(world, item.x, item.y, 11);
      if (ship.alive && overlap(ship.x, ship.y, 36, 24, item.x, item.y, 22, 22)) {
        item.dead = true;
        SL.items.collect(world, item);
      }
    }
    compact(world.items, i => !i.dead && i.x > -20);
  }

  function hurtShip(world, cause) {
    const ship = world.ship;
    if (!ship.alive || ship.invulnerable > 0 || world.invincible) return false;
    if (world.shield) {
      world.shield = false;
      ship.invulnerable = C.ship.shieldGrace;
      emit(world, 'shieldLost', { x: ship.x, y: ship.y });
      return false;
    }
    ship.alive = false;
    ship.deadTimer = C.ship.deathSteps;
    ship.held = 0;
    ship.charge = 0;
    ship.queued = false;
    world.lives--;
    world.weaponLevel = Math.max(1, world.weaponLevel - 1);
    world.shots.length = 0;
    SL.score.breakChain(world.score);
    world.stats.deaths.push({ cause, time: world.time, x: ship.x, y: ship.y, scrollX: world.scrollX });
    emit(world, 'chargeEnd');
    emit(world, 'playerDeath', { x: ship.x, y: ship.y, cause });
    return true;
  }

  function collideShip(world) {
    const ship = world.ship;
    if (!ship.alive) return;
    // Walls push an invulnerable ship out and destroy any other.
    if (solid(world, ship.x, ship.y, C.ship.hitW, C.ship.hitH)) {
      if (ship.invulnerable === 0 && !world.invincible) hurtShip(world, 'wall');
      if (ship.alive) ship.y = SL.level.freeY(world, ship.x, ship.y);
    }
    if (!ship.alive || ship.invulnerable > 0) return;
    for (const b of world.bullets) {
      if (overlap(ship.x, ship.y, C.ship.hitW, C.ship.hitH, b.x, b.y, 4, 4)) {
        b.dead = true;
        hurtShip(world, 'bullet');
        return;
      }
    }
    for (const e of world.enemies) {
      if (e.dead) continue;
      const def = SL.enemies.types[e.type];
      // Some things are harmless at the moment they appear.
      if (def.harmlessSteps && e.t < def.harmlessSteps) continue;
      if (overlap(ship.x, ship.y, C.ship.hitW, C.ship.hitH, e.x, e.y, e.w * 0.8, e.h * 0.8)) {
        if (!SL.enemies.types[e.type].sturdy && !world.invincible) destroy(world, e, false);
        hurtShip(world, e.type);
        return;
      }
    }
    if (world.boss && SL.boss) {
      const cause = SL.boss.touches(world, ship.x, ship.y, C.ship.hitW, C.ship.hitH);
      if (cause) hurtShip(world, cause);
    }
  }

  function respawn(world) {
    world.enemies.length = 0;
    world.bullets.length = 0;
    world.items.length = 0;
    world.shots.length = 0;
    world.spawnQueue.length = 0;
    world.warnings.length = 0;
    world.nextWaveIn = 60;
    let y = C.ship.startY;
    if (world.campaign && SL.level) y = SL.level.restart(world);
    world.ship = createShip(C.ship.invulnerableSteps, y);
    emit(world, 'respawn');
  }

  function step(world, input) {
    input = input || NO_INPUT;
    world.events.length = 0;
    if (world.over || world.won) return world;
    world.time++;
    if (input.cancel) cancelCharge(world);
    if (!world.live && world.time > world.countdown) {
      world.live = true;
      emit(world, 'go');
    }
    const ship = world.ship;

    if (ship.alive) {
      if (ship.invulnerable > 0) ship.invulnerable--;
      moveShip(world, input);
      if (world.live) {
        handleFire(world, input);
        handleButtons(world, input);
      } else {
        ship.prevFire = !!input.fire;
        ship.prevBomb = !!input.bomb;
        ship.prevModule = !!input.module;
      }
    } else if (--ship.deadTimer <= 0) {
      if (world.lives > 0) respawn(world);
      else {
        world.over = true;
        emit(world, 'gameOver');
      }
    }

    if (!world.live) return world;
    world.playTime++;
    SL.score.step(world.score);
    if (world.campaign && SL.level) SL.level.update(world);
    else if (world.ship.alive) SL.enemies.waves(world);
    moveEnemies(world);
    if (world.boss) SL.boss.update(world);
    if (world.module && SL.modules) SL.modules.update(world);
    moveShots(world);
    moveBullets(world);
    moveItems(world);
    collideShip(world);
    compact(world.enemies, e => !e.dead && !e.gone);
    return world;
  }

  SL.world = {
    create: createWorld, step, spawn, addBullet, aim, damage, destroy, reward, hurtShip,
    cancelCharge, emit, overlap, clamp, onScreen, compact, solid
  };
})(globalThis.SL || (globalThis.SL = {}));

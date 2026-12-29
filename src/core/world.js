// The simulation: ship, shots, enemies, bullets, items and lives. No canvas, no DOM,
// no audio. Each step() advances one fixed step and lists what happened in events.
// Everything random comes from world.rng, so a game can be replayed exactly.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const NO_INPUT = Object.freeze({});
  const DIRECTIONS = ['up', 'down', 'left', 'right'];
  // What the ship takes with it from one mission to the next.
  const CARRIED = ['lives', 'weapon', 'weaponLevel', 'speedLevel', 'turbo', 'shield', 'bombs'];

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
      prevFire: false, prevModule: false, prevBomb: false, prevTurbo: false,
      prevDir: {}, tapAt: {}, dash: 0, dashX: 1, dashY: 0, dashCooldown: 0
    };
  }

  // The boss of the mission being played.
  function bossOf(world) {
    return SL.bosses[world.level ? world.level.data.def.boss : 'engine'];
  }

  // opts: countdown (steps), campaign (play a mission), mission, section, seconds,
  // bossPhase, carry, weapon, weaponLevel, module, turbo, speedLevel, invincible.
  function createWorld(seed, opts) {
    opts = opts || {};
    const world = {
      seed: seed >>> 0,
      rng: SL.createRng(seed),
      mission: opts.mission || 0,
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
      speedLevel: opts.speedLevel || 0,
      turbo: !!opts.turbo,
      shield: false,
      bombs: C.bomb.start,
      bombTimer: 0,
      module: null,
      shots: [], enemies: [], bullets: [], items: [], spawnQueue: [], warnings: [],
      allies: [], hazards: null, wind: 0,
      scrollX: 0,
      nextWaveIn: 40, waveCount: 0, nextId: 1,
      midDown: false, bossDeaths: {}, goals: {}, rescued: {},
      stats: { deaths: [], kills: {} },
      events: []
    };
    const carry = opts.carry;
    if (carry) {
      for (const key of CARRIED) world[key] = carry[key];
      world.score.points = carry.points;
      world.score.nextExtraLife = carry.nextExtraLife;
    }
    const module = carry ? carry.module : opts.module;
    if (module && SL.modules) SL.modules.give(world, module);
    if (world.campaign && SL.level) SL.level.init(world, opts);
    return world;
  }

  function carryOf(world) {
    const carry = { points: world.score.points, nextExtraLife: world.score.nextExtraLife };
    for (const key of CARRIED) carry[key] = world[key];
    carry.module = world.module ? world.module.type : null;
    // A mission won as the last ship went down still sends one ship on.
    carry.lives = Math.max(1, carry.lives);
    return carry;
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

  // ay makes a shot fall in an arc.
  function addBullet(world, x, y, vx, vy, ay) {
    world.bullets.push({ x, y, vx, vy, ay: ay || 0, age: 0 });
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

  // source: { kind, x, y, vx, pierce, charged, bounced }. Returns true if damage was done.
  function damage(world, e, amount, source) {
    if (e.dead) return false;
    const def = SL.enemies.types[e.type];
    const at = { x: source.x, y: source.y === undefined ? e.y : source.y };
    if (def.blocks && def.blocks(e, source)) {
      emit(world, 'clink', at);
      return false;
    }
    const weak = !!(def.weak && def.weak(e, source));
    e.hp -= weak ? amount * 2 : amount;
    e.flash = 5;
    if (e.hp <= 0) destroy(world, e, true);
    else emit(world, 'hit', { x: at.x, y: at.y, kind: e.type, weak });
    return true;
  }

  // Nothing can be hit before it has entered the screen.
  function onScreen(e) {
    return e.x - e.w / 2 < C.width && e.x + e.w / 2 > 0;
  }

  function solid(world, x, y, w, h) {
    return world.level ? SL.level.solid(world, x, y, w, h) : false;
  }

  function startDash(world, dx, dy) {
    const ship = world.ship;
    if (ship.dashCooldown > 0) return;
    const norm = Math.hypot(dx, dy) || 1;
    ship.dashX = dx / norm;
    ship.dashY = dy / norm;
    ship.dash = C.turbo.steps;
    ship.dashCooldown = C.turbo.cooldown;
    ship.invulnerable = Math.max(ship.invulnerable, C.turbo.invulnerable);
    emit(world, 'dashShip', { x: ship.x, y: ship.y, dx: ship.dashX, dy: ship.dashY });
  }

  // Turbo: two quick taps in one direction, or its own key.
  function handleTurbo(world, input) {
    const ship = world.ship;
    if (ship.dashCooldown > 0) ship.dashCooldown--;
    for (const dir of DIRECTIONS) {
      const down = !!input[dir];
      if (down && !ship.prevDir[dir] && world.turbo && !input.notap) {
        const last = ship.tapAt[dir];
        if (last !== undefined && world.time - last <= C.turbo.tapSteps) {
          startDash(world, dir === 'left' ? -1 : dir === 'right' ? 1 : 0, dir === 'up' ? -1 : dir === 'down' ? 1 : 0);
          delete ship.tapAt[dir];
        } else ship.tapAt[dir] = world.time;
      }
      ship.prevDir[dir] = down;
    }
    const key = !!input.turbo;
    if (key && !ship.prevTurbo && world.turbo) {
      const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0), dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      startDash(world, dx || (dy ? 0 : 1), dy);
    }
    ship.prevTurbo = key;
  }

  // How far to the right the ship may fly. A boss holds it at a distance.
  function maxX(world) {
    return world.boss ? Math.min(C.ship.maxX, world.boss.limit) : C.ship.maxX;
  }

  function shipSpeed(world) {
    return C.ship.speed + world.speedLevel * C.ship.speedStep;
  }

  function moveShip(world, input) {
    const ship = world.ship;
    let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    ship.tilt = dy;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    let speed = shipSpeed(world);
    if (ship.dash > 0) {
      ship.dash--;
      dx = ship.dashX;
      dy = ship.dashY;
      speed = C.turbo.speed;
    }
    ship.x = clamp(ship.x + dx * speed, C.ship.halfW, maxX(world));
    ship.y = clamp(ship.y + dy * speed + (world.live ? world.wind : 0), C.play.top + C.ship.halfH, C.play.bottom - C.ship.halfH);
  }

  function fireShot(world) {
    const ship = world.ship;
    world.shots.push({
      kind: 'basic', x: ship.x + 28, y: ship.y + 1, vx: C.shot.speed, vy: 0,
      w: C.shot.w, h: C.shot.h, damage: C.shot.damage, pierce: false, hit: []
    });
    ship.cooldown = C.shot.cooldown;
    emit(world, 'shot');
  }

  function fireCharged(world, ratio) {
    const ship = world.ship;
    const full = ratio >= 1;
    const size = 14 + Math.round(ratio * 18);
    world.shots.push({
      kind: 'charge', x: ship.x + 34, y: ship.y + 1, vx: C.charge.speed, vy: 0,
      w: size + 14, h: size, damage: full ? C.charge.damage : 2 + Math.floor(ratio * 4),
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
    for (const e of world.enemies.slice()) {
      if (!e.dead && onScreen(e)) damage(world, e, C.bomb.damage, { kind: 'bomb', x: e.x, y: e.y, vx: 0, pierce: true });
    }
    if (world.boss) bossOf(world).bomb(world, C.bomb.damage);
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
      if (e.x < -e.w - 60 || (e.x > C.width + 300 && e.vx > 0)) e.gone = true;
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
        const def = SL.enemies.types[e.type];
        if (def.deflects && def.deflects(e, cx, cy, w, h)) {
          shot.dead = true;
          emit(world, 'clink', { x: shot.x, y: shot.y });
          break;
        }
        if (!overlap(cx, cy, w, h, e.x, e.y, e.w, e.h)) continue;
        shot.hit.push(e.id);
        const done = damage(world, e, shot.damage, shot);
        // A piercing shot goes on only through what it could destroy.
        if (!shot.pierce || !done || (!e.dead && !shot.throughArmor)) shot.dead = true;
      }
      if (!shot.dead && world.boss) bossOf(world).hitBy(world, shot, cx, cy, w, h);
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
      b.vy += b.ay;
      b.x += b.vx;
      b.y += b.vy;
      b.age++;
      if (solid(world, b.x, b.y, 3, 3)) b.dead = true;
    }
    // Lobbed shells may leave through the top and come down again.
    compact(world.bullets, b => !b.dead && b.x > -10 && b.x < C.width + 10 &&
      b.y > (b.ay ? -300 : C.play.top - 6) && b.y < C.play.bottom + 6);
  }

  function moveItems(world) {
    const ship = world.ship;
    for (const item of world.items) {
      item.t++;
      if (item.homing && ship.alive) {
        const dx = ship.x - item.x, dy = ship.y - item.y, d = Math.hypot(dx, dy) || 1;
        item.x += dx / d * 3.6;
        item.y += dy / d * 3.6;
      } else {
        item.x -= 1.1;
        item.y = clamp(item.y + Math.sin(item.t / 25) * 1.2, C.play.top + 18, C.play.bottom - 18);
      }
      // Items never bob into walls or crates.
      if (!item.homing && solid(world, item.x, item.y, 30, 30)) item.y = SL.level.freeY(world, item.x, item.y, 15);
      if (ship.alive && overlap(ship.x, ship.y, 52, 34, item.x, item.y, 30, 30)) {
        item.dead = true;
        SL.items.collect(world, item);
      }
    }
    compact(world.items, i => !i.dead && i.x > -30);
  }

  // After two lives lost to the same boss a short hint is given.
  function bossHint(world) {
    let name = null, tip = null;
    if (world.boss) {
      const boss = bossOf(world);
      name = boss.NAME;
      tip = boss.tip(world);
    } else {
      const foe = world.enemies.find(e => !e.dead && SL.enemies.types[e.type].title);
      if (foe) {
        name = SL.enemies.types[foe.type].title;
        tip = SL.enemies.types[foe.type].tip;
      }
    }
    if (!name) return;
    world.bossDeaths[name] = (world.bossDeaths[name] || 0) + 1;
    if (world.bossDeaths[name] >= 2) world.pendingTip = tip;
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
    bossHint(world);
    ship.alive = false;
    ship.deadTimer = C.ship.deathSteps;
    ship.held = 0;
    ship.charge = 0;
    ship.queued = false;
    ship.dash = 0;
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
      if (overlap(ship.x, ship.y, C.ship.hitW, C.ship.hitH, b.x, b.y, 5, 5)) {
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
        if (!def.sturdy && !world.invincible) destroy(world, e, false);
        hurtShip(world, e.type);
        return;
      }
    }
    if (world.boss) {
      const cause = bossOf(world).touches(world, ship.x, ship.y, C.ship.hitW, C.ship.hitH);
      if (cause) {
        hurtShip(world, cause);
        return;
      }
    }
    if (world.hazards && SL.hazards) {
      const cause = SL.hazards.touches(world, ship.x, ship.y);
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
    world.allies.length = 0;
    world.hazards = null;
    world.wind = 0;
    world.nextWaveIn = 60;
    let y = C.ship.startY;
    if (world.level) y = SL.level.restart(world);
    world.ship = createShip(C.ship.invulnerableSteps, y);
    emit(world, 'respawn');
    if (world.pendingTip) {
      emit(world, 'tip', { text: world.pendingTip });
      world.pendingTip = null;
    }
  }

  // The mission is complete: count the bonus. All score is added here or in score.js.
  function win(world) {
    let parts = 0;
    if (world.boss) parts = bossOf(world).broken(world);
    let goals = 0;
    for (const key of Object.keys(world.goals)) goals += world.goals[key];
    world.bonus = {
      lives: world.lives, lifePoints: world.lives * C.score.lifeBonus,
      parts, partPoints: parts * C.score.partBonus,
      goals, goalPoints: goals * C.score.goalBonus
    };
    world.score.points += world.bonus.lifePoints + world.bonus.partPoints + world.bonus.goalPoints;
    world.won = true;
    emit(world, 'won');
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
      if (world.live) handleTurbo(world, input);
      moveShip(world, input);
      if (world.live) {
        handleFire(world, input);
        handleButtons(world, input);
      } else {
        ship.prevFire = !!input.fire;
        ship.prevBomb = !!input.bomb;
        ship.prevModule = !!input.module;
      }
    } else if (!(world.boss && world.boss.dying) && --ship.deadTimer <= 0) {
      // A boss that is already falling is allowed to fall: the mission is won.
      if (world.lives > 0) respawn(world);
      else {
        world.over = true;
        emit(world, 'gameOver');
      }
    }

    if (!world.live) return world;
    world.playTime++;
    SL.score.step(world.score);
    if (world.level) SL.level.update(world);
    else if (world.ship.alive) SL.enemies.waves(world);
    moveEnemies(world);
    if (world.boss) bossOf(world).update(world);
    if (world.module && SL.modules) SL.modules.update(world);
    if (SL.hazards) SL.hazards.update(world);
    moveShots(world);
    moveBullets(world);
    moveItems(world);
    if (SL.allies) SL.allies.update(world);
    collideShip(world);
    compact(world.enemies, e => !e.dead && !e.gone);
    return world;
  }

  SL.world = {
    create: createWorld, step, spawn, addBullet, aim, damage, destroy, reward, hurtShip,
    cancelCharge, emit, overlap, clamp, onScreen, compact, solid, win, carryOf, bossOf,
    maxX, shipSpeed
  };
})(globalThis.SL || (globalThis.SL = {}));

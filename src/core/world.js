// The simulation: ship, shots, drones, hits and lives. No canvas, no DOM, no audio.
// Each call to step() advances one fixed step and lists what happened in world.events.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const NO_INPUT = Object.freeze({});

  function createShip(invulnerable) {
    return {
      x: C.ship.startX, y: C.ship.startY, alive: true,
      invulnerable: invulnerable || 0, deadTimer: 0, tilt: 0,
      held: 0, charge: 0, cooldown: 0, queued: false, prevFire: false
    };
  }

  function createWorld(seed) {
    return {
      rng: SL.createRng(seed),
      time: 0,            // steps since creation
      playTime: 0,        // steps with enemies enabled, drives difficulty
      live: true,         // false during the countdown: no enemies, no shots
      ship: createShip(0),
      lives: C.ship.lives,
      over: false,
      score: SL.score.create(),
      shots: [], drones: [], spawnQueue: [],
      nextWaveIn: 40, waveCount: 0, nextId: 1,
      events: []
    };
  }

  function overlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return Math.abs(ax - bx) * 2 < aw + bw && Math.abs(ay - by) * 2 < ah + bh;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function emit(world, type, data) {
    world.events.push(Object.assign({ type }, data));
  }

  function moveShip(world, input) {
    const ship = world.ship;
    let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    ship.tilt = dy;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    ship.x = clamp(ship.x + dx * C.ship.speed, C.ship.halfW, C.width - C.ship.halfW);
    ship.y = clamp(ship.y + dy * C.ship.speed, C.play.top + C.ship.halfH, C.play.bottom - C.ship.halfH);
  }

  function fireShot(world) {
    const ship = world.ship;
    world.shots.push({
      x: ship.x + 16, y: ship.y + 1, vx: C.shot.speed, w: C.shot.w, h: C.shot.h,
      damage: C.shot.damage, charged: false, pierce: false, ratio: 0, hit: []
    });
    ship.cooldown = C.shot.cooldown;
    emit(world, 'shot');
  }

  function fireCharged(world, ratio) {
    const ship = world.ship;
    const full = ratio >= 1;
    const size = 6 + Math.round(ratio * 8);
    world.shots.push({
      x: ship.x + 18, y: ship.y + 1, vx: C.charge.speed, w: size + 6, h: size,
      damage: full ? C.charge.damage : 2 + Math.floor(ratio * 4),
      charged: true, pierce: full, ratio, hit: []
    });
    emit(world, 'chargedShot', { ratio });
  }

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
    if (fire && !ship.prevFire) ship.queued = true;
    if (ship.queued && ship.cooldown === 0) {
      fireShot(world);
      ship.queued = false;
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

  // A wave is a line of drones following the same sine path.
  function queueWave(world) {
    const rng = world.rng;
    const level = Math.min(1, world.playTime / (90 * C.stepsPerSecond));
    const count = 5 + Math.floor(rng() * 2) + Math.round(level * 2);
    const amp = 18 + rng() * 28;
    const margin = amp + 10;
    const baseY = C.play.top + margin + rng() * (C.play.bottom - C.play.top - margin * 2);
    const speed = 1.25 + level * 0.8 + rng() * 0.25;
    const freq = 0.035 + rng() * 0.025;
    const phase = rng() * Math.PI * 2;
    // Every third wave comes as two mirrored lines.
    const mirrored = world.waveCount % 3 === 2;
    for (let i = 0; i < count; i++) {
      const delay = i * 17;
      world.spawnQueue.push({ delay, baseY, amp, freq, phase, speed });
      if (mirrored) world.spawnQueue.push({ delay, baseY, amp: -amp, freq, phase, speed });
    }
    world.waveCount++;
    world.nextWaveIn = Math.round(170 - level * 70 + count * 8);
  }

  function addDrone(world, spec) {
    const drone = {
      id: world.nextId++, x: C.width + 10, y: 0, baseY: spec.baseY, amp: spec.amp,
      freq: spec.freq, phase: spec.phase, speed: spec.speed, age: 0, hp: C.drone.hp
    };
    drone.y = drone.baseY + Math.sin(drone.phase) * drone.amp;
    world.drones.push(drone);
    return drone;
  }

  function spawn(world) {
    if (--world.nextWaveIn <= 0) queueWave(world);
    for (let i = world.spawnQueue.length - 1; i >= 0; i--) {
      const spec = world.spawnQueue[i];
      if (spec.delay-- <= 0) {
        addDrone(world, spec);
        world.spawnQueue.splice(i, 1);
      }
    }
  }

  function moveDrones(world) {
    for (const d of world.drones) {
      d.age++;
      d.x -= d.speed;
      d.y = d.baseY + Math.sin(d.phase + d.age * d.freq) * d.amp;
    }
    world.drones = world.drones.filter(d => d.x > -C.drone.w);
  }

  function destroyDrone(world, drone, scoring) {
    drone.hp = 0;
    let gained = 0;
    if (scoring) {
      const result = SL.score.kill(world.score, C.drone.points);
      gained = result.gained;
      for (let i = 0; i < result.extraLives; i++) {
        world.lives++;
        emit(world, 'extraLife');
      }
    }
    emit(world, 'explosion', { x: drone.x, y: drone.y, gained });
  }

  function moveShots(world) {
    for (const shot of world.shots) {
      const fromX = shot.x;
      shot.x += shot.vx;
      // Swept box, so that fast shots cannot jump over a target.
      const cx = (fromX + shot.x) / 2;
      const w = shot.w + (shot.x - fromX);
      for (const d of world.drones) {
        if (shot.dead) break;
        // Nothing can be hit before it has entered the screen.
        if (d.hp <= 0 || d.x - C.drone.w / 2 >= C.width || shot.hit.includes(d.id)) continue;
        if (!overlap(cx, shot.y, w, shot.h, d.x, d.y, C.drone.w, C.drone.h)) continue;
        shot.hit.push(d.id);
        d.hp -= shot.damage;
        if (d.hp <= 0) destroyDrone(world, d, true);
        else emit(world, 'hit', { x: d.x, y: d.y });
        if (!shot.pierce) shot.dead = true;
      }
    }
    world.shots = world.shots.filter(s => !s.dead && s.x - s.w / 2 < C.width);
    world.drones = world.drones.filter(d => d.hp > 0);
  }

  function killShip(world) {
    const ship = world.ship;
    ship.alive = false;
    ship.deadTimer = C.ship.deathSteps;
    ship.held = 0;
    ship.charge = 0;
    ship.queued = false;
    world.lives--;
    world.shots = [];
    SL.score.breakChain(world.score);
    emit(world, 'chargeEnd');
    emit(world, 'playerDeath', { x: ship.x, y: ship.y });
  }

  function collideShip(world) {
    const ship = world.ship;
    if (!ship.alive || ship.invulnerable > 0) return;
    for (const d of world.drones) {
      if (overlap(ship.x, ship.y, C.ship.hitW, C.ship.hitH, d.x, d.y, C.drone.w, C.drone.h)) {
        destroyDrone(world, d, false);
        world.drones = world.drones.filter(o => o !== d);
        killShip(world);
        return;
      }
    }
  }

  function respawn(world) {
    world.ship = createShip(C.ship.invulnerableSteps);
    world.drones = [];
    world.spawnQueue = [];
    world.nextWaveIn = 60;
    emit(world, 'respawn');
  }

  function step(world, input) {
    input = input || NO_INPUT;
    world.events = [];
    if (world.over) return world;
    world.time++;
    const ship = world.ship;

    if (ship.alive) {
      if (ship.invulnerable > 0) ship.invulnerable--;
      moveShip(world, input);
      if (world.live) handleFire(world, input);
      else ship.prevFire = !!input.fire;
    } else if (--ship.deadTimer <= 0) {
      if (world.lives > 0) respawn(world);
      else {
        world.over = true;
        emit(world, 'gameOver');
      }
    }

    if (world.live) {
      world.playTime++;
      SL.score.step(world.score);
      if (world.ship.alive) spawn(world);
      moveDrones(world);
      moveShots(world);
      collideShip(world);
    }
    return world;
  }

  SL.world = { create: createWorld, step, addDrone, cancelCharge };
})(globalThis.SL || (globalThis.SL = {}));

// Enemy types: size, strength, points and behaviour.
// Common to all: nothing shoots from outside the screen, and nothing appears on the ship.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const RAIDER_WARNING = 90;
  const MIN_FIRE_DISTANCE = 90;

  // True when an enemy may shoot: well inside the screen and not right on top of the ship.
  function mayShoot(world, e) {
    return world.ship.alive && e.x > 40 && e.x < C.width - 12 &&
      Math.hypot(e.x - world.ship.x, e.y - world.ship.y) > MIN_FIRE_DISTANCE;
  }

  // Keeps flying things out of walls when a level is played.
  function avoidWalls(world, e) {
    if (world.campaign && SL.level) e.y = SL.level.freeY(world, e.x, e.y, e.h * 0.6);
    e.y = W().clamp(e.y, C.play.top + e.h / 2, C.play.bottom - e.h / 2);
  }

  const types = {
    // Flies in a wave along a sine path.
    drone: {
      w: 20, h: 18, hp: 1, points: 100,
      update(world, e) {
        e.x -= e.speed;
        e.y = e.baseY + Math.sin(e.phase + e.t * e.freq) * e.amp;
      }
    },

    // Comes in, settles on the ship's height, flashes and dashes.
    hunter: {
      w: 30, h: 16, hp: 2, points: 300,
      update(world, e) {
        if (e.mode === undefined) e.mode = 'enter';
        if (e.mode === 'enter') {
          e.x -= 3;
          if (e.x < C.width - 70) {
            e.mode = 'aim';
            e.timer = 55;
            W().emit(world, 'telegraph', { x: e.x, y: e.y });
          }
        } else if (e.mode === 'aim') {
          e.x -= 0.3;
          // Follows the height during the first half of the warning only.
          if (e.timer > 25) e.y += W().clamp(world.ship.y - e.y, -2.6, 2.6);
          if (--e.timer <= 0) {
            e.mode = 'dash';
            // A parting shot as it sets off.
            if (mayShoot(world, e)) W().aim(world, e.x - 14, e.y, 3);
            W().emit(world, 'dash', { x: e.x, y: e.y });
          }
        } else e.x -= 7;
      }
    },

    // Fixed to floor (side 1) or ceiling (side -1) and moves with the ground.
    turret: {
      w: 30, h: 18, hp: 4, points: 400, sturdy: true,
      update(world, e) {
        e.x = e.worldX - world.scrollX;
        e.angle = Math.atan2(world.ship.y - e.y, world.ship.x - e.x);
        // Only aims into the half it can reach.
        if (e.side > 0 && e.angle > 0) e.angle = e.angle > Math.PI / 2 ? Math.PI : 0;
        if (e.side < 0 && e.angle < 0) e.angle = e.angle < -Math.PI / 2 ? Math.PI : 0;
        if (e.cool === undefined) e.cool = 60;
        if (e.cool > 0) e.cool--;
        e.charging = e.cool < 24 && mayShoot(world, e);
        if (e.cool === 0 && mayShoot(world, e)) {
          const bx = e.x + Math.cos(e.angle) * 16, by = e.y + Math.sin(e.angle) * 16;
          W().addBullet(world, bx, by, Math.cos(e.angle) * 2.6, Math.sin(e.angle) * 2.6);
          W().emit(world, 'enemyShot', { x: bx, y: by });
          e.cool = 100;
        }
      }
    },

    // Armoured in front: only shots from behind, bounces, beams, bombs and full
    // charges get through.
    guard: {
      w: 36, h: 36, hp: 8, points: 800, sturdy: true,
      blocks(e, source) {
        if (!source) return false;
        if (source.kind === 'bomb' || source.kind === 'beam' || source.bounced) return false;
        if (source.kind === 'charge' && source.pierce) return false;
        // From behind.
        if (source.vx < 0 || source.x > e.x + 6) return false;
        return true;
      },
      update(world, e) {
        e.x -= e.speed || 0.8;
        e.y += W().clamp(world.ship.y - e.y, -0.55, 0.55);
        avoidWalls(world, e);
        if (e.cool === undefined) e.cool = 90;
        if (--e.cool <= 0 && mayShoot(world, e) && e.x > world.ship.x + 60) {
          for (const dy of [-13, 13]) W().addBullet(world, e.x - 20, e.y + dy, -3, 0);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
          e.cool = 115;
        }
      }
    },

    // Slow, and leaves mines behind.
    miner: {
      w: 34, h: 26, hp: 6, points: 600, sturdy: true,
      update(world, e) {
        e.x -= 0.9;
        if (e.baseY === undefined) e.baseY = e.y;
        e.y = e.baseY + Math.sin(e.t / 38) * 34;
        avoidWalls(world, e);
        if (e.t % 95 === 40 && e.x < C.width - 20 && e.x > 80 && Math.hypot(e.x - world.ship.x, e.y - world.ship.y) > 70) {
          W().spawn(world, 'mine', { x: e.x + 14, y: e.y });
          W().emit(world, 'mineDrop', { x: e.x, y: e.y });
        }
      }
    },

    // Hangs in the air and drifts with the station.
    mine: {
      w: 14, h: 14, hp: 2, points: 50,
      update(world, e) {
        e.x -= world.campaign && SL.level ? SL.level.speed(world) : 1.1;
      }
    },

    // Unarmed. Drops an item.
    carrier: {
      w: 38, h: 24, hp: 3, points: 500,
      update(world, e) {
        e.x -= 1.2;
        if (e.baseY === undefined) e.baseY = e.y;
        e.y = e.baseY + Math.sin(e.t / 30) * 26;
        avoidWalls(world, e);
      },
      onDeath(world, e, scoring) {
        if (scoring) SL.items.drop(world, e.drop || 'weapon', e.x, e.y, e.dropExtra);
      }
    },

    // Bursts into two quick shards.
    splitter: {
      w: 30, h: 30, hp: 4, points: 400,
      update(world, e) {
        e.x -= 1.2;
        e.y += Math.sin(e.t / 22) * 0.9;
        avoidWalls(world, e);
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        for (const side of [-1, 1]) {
          W().spawn(world, 'shard', { x: e.x + 12, y: e.y + side * 10, vx: -1.3, vy: side * 2.4 });
        }
        W().emit(world, 'split', { x: e.x, y: e.y });
      }
    },

    shard: {
      w: 14, h: 12, hp: 1, points: 150, harmlessSteps: 24,
      update(world, e) {
        // Flies apart first, so the ship is never hit at the moment of the burst.
        e.x += e.t < 20 ? 0.8 : e.vx * 2;
        e.y += e.vy;
        if (e.y < C.play.top + 8 || e.y > C.play.bottom - 8 || W().solid(world, e.x, e.y, 12, 10)) {
          e.vy = -e.vy;
          e.y += e.vy * 2;
        }
      }
    },

    // Enters from behind; a warning is shown first (see queueRaider).
    raider: {
      w: 32, h: 16, hp: 3, points: 500,
      update(world, e) {
        e.x += e.t < 50 ? 3.4 : 2.6;
        e.vx = 3;
        if (!e.fired && e.x > world.ship.x + 120 && mayShoot(world, e)) {
          W().aim(world, e.x - 14, e.y, 2.8);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
          e.fired = true;
        }
      }
    },

    // The mid boss: a heavy loader that shoots fans and lunges with its forks.
    foreman: {
      w: 90, h: 96, hp: 130, points: 8000, sturdy: true,
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.timer = 0;
          e.reach = 0;
          e.round = 0;
        }
        e.timer++;
        const home = C.width - 110;
        e.y = W().clamp(e.y, 108, 248);
        const set = mode => {
          e.mode = mode;
          e.timer = 0;
        };
        if (e.mode === 'enter') {
          e.x -= 1.5;
          if (e.x <= home) set('fan');
        } else if (e.mode === 'fan') {
          e.y += W().clamp(world.ship.y - e.y, -0.9, 0.9);
          // A glint 40 steps before each fan.
          if (e.timer % 80 === 30) W().emit(world, 'telegraph', { x: e.x - 50, y: e.y });
          if (e.timer % 80 === 70 && mayShoot(world, e)) {
            for (let i = -3; i <= 3; i++) W().aim(world, e.x - 40, e.y - 4, 2.7, i * 0.2);
            W().emit(world, 'enemyShot', { x: e.x, y: e.y });
          }
          if (e.timer >= 250) set('warn');
        } else if (e.mode === 'warn') {
          e.y += W().clamp(world.ship.y - e.y, e.timer < 30 ? -1.6 : 0, e.timer < 30 ? 1.6 : 0);
          if (e.timer === 1) W().emit(world, 'telegraph', { x: e.x - 50, y: e.y });
          if (e.timer >= 55) {
            set('lunge');
            W().emit(world, 'claw', { x: e.x, y: e.y });
          }
        } else if (e.mode === 'lunge') {
          e.reach = Math.min(200, e.reach + 9);
          if (e.timer >= 40) set('retract');
        } else if (e.mode === 'retract') {
          e.reach = Math.max(0, e.reach - 4);
          if (e.reach === 0) set(++e.round >= 7 ? 'leave' : 'fan');
        } else {
          // Gives up after a while, so that the game never stands still for ever.
          e.x += 2;
          e.vx = 2;
        }
        // The forks hurt as well.
        if (e.reach > 0 && world.ship.alive) {
          for (const dy of [-26, 30]) {
            if (W().overlap(world.ship.x, world.ship.y, C.ship.hitW, C.ship.hitH, e.x - 65 - e.reach / 2, e.y + dy, e.reach + 40, 8)) {
              W().hurtShip(world, 'foreman');
            }
          }
        }
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        world.foremanDown = true;
        SL.items.drop(world, 'weapon', e.x - 40, e.y - 30);
        SL.items.drop(world, 'bomb', e.x - 40, e.y + 30);
      }
    }
  };

  function drone(world, spec) {
    const e = W().spawn(world, 'drone', {
      baseY: spec.baseY, amp: spec.amp, freq: spec.freq, phase: spec.phase, speed: spec.speed
    });
    e.y = e.baseY + Math.sin(e.phase) * e.amp;
    return e;
  }

  // A line of drones following the same path. Used by the level and by endless waves.
  function queueWave(world, opts) {
    const rng = world.rng;
    const amp = opts.amp === undefined ? 30 + rng() * 40 : opts.amp;
    const margin = Math.abs(amp) + 14;
    const low = C.play.top + margin, high = C.play.bottom - margin;
    const baseY = opts.y === undefined ? low + rng() * (high - low) : W().clamp(opts.y, low, high);
    const speed = opts.speed || 2 + rng() * 0.4;
    const freq = 0.03 + rng() * 0.02;
    const phase = rng() * Math.PI * 2;
    for (let i = 0; i < (opts.count || 6); i++) {
      const spec = { kind: 'drone', delay: i * 17, baseY, amp, freq, phase, speed };
      world.spawnQueue.push(spec);
      if (opts.mirrored) world.spawnQueue.push(Object.assign({}, spec, { amp: -amp }));
    }
  }

  // A raider from behind: the warning marks the left edge before it comes.
  function queueRaider(world, y) {
    world.spawnQueue.push({ kind: 'raider', delay: RAIDER_WARNING, y });
    W().emit(world, 'raiderWarning', { x: 0, y });
  }

  // Releases what is due and lists the warnings to show.
  function releaseQueue(world) {
    const queue = world.spawnQueue;
    world.warnings.length = 0;
    let n = 0;
    for (let i = 0; i < queue.length; i++) {
      const spec = queue[i];
      if (spec.delay-- > 0) {
        queue[n++] = spec;
        if (spec.kind === 'raider') world.warnings.push({ y: spec.y });
      } else if (spec.kind === 'raider') W().spawn(world, 'raider', { x: -24, y: spec.y });
      else drone(world, spec);
    }
    queue.length = n;
  }

  // Endless waves, for worlds that do not play the level.
  function waves(world) {
    const level = Math.min(1, world.playTime / (90 * C.stepsPerSecond));
    if (--world.nextWaveIn <= 0) {
      const count = 5 + Math.floor(world.rng() * 2) + Math.round(level * 2);
      queueWave(world, { count, speed: 2 + level * 1.2, mirrored: world.waveCount % 3 === 2 });
      world.waveCount++;
      world.nextWaveIn = Math.round(170 - level * 70 + count * 8);
    }
    releaseQueue(world);
  }

  SL.enemies = { types, drone, queueWave, queueRaider, releaseQueue, waves, mayShoot, RAIDER_WARNING };
})(globalThis.SL || (globalThis.SL = {}));

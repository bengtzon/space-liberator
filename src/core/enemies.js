// Enemy types: size, strength, points and behaviour.
// Common to all: nothing shoots from outside the screen, and nothing appears on the ship.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const RAIDER_WARNING = 90;
  const MIN_FIRE_DISTANCE = 130;
  const MID = () => (C.play.top + C.play.bottom) / 2;

  // Where the Foreman's parts are, relative to its centre.
  const FOREMAN = Object.freeze({ coreY: -8, coreHalf: 28, forkY: Object.freeze([-56, 64]), forkHalf: 9 });
  // The Stormcaller's two engines: the only places that take damage.
  const ENGINES = Object.freeze({ y: Object.freeze([-40, 40]), half: 17 });

  // True when an enemy may shoot: well inside the screen and not right on top of the ship.
  function mayShoot(world, e) {
    return world.ship.alive && e.x > 60 && e.x < C.width - 12 &&
      Math.hypot(e.x - world.ship.x, e.y - world.ship.y) > MIN_FIRE_DISTANCE;
  }

  // Keeps flying things out of walls when a level is played.
  function avoidWalls(world, e) {
    if (world.level) e.y = SL.level.freeY(world, e.x, e.y, e.h * 0.6);
    e.y = W().clamp(e.y, C.play.top + e.h / 2, C.play.bottom - e.h / 2);
  }

  // How fast the ground moves.
  const ground = world => (world.level ? SL.level.speed(world) : 1.6);

  function groundY(world, worldX) {
    return C.play.bottom - SL.level.floorAt(worldX, world.level && world.level.data);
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
          e.x -= 4.5;
          if (e.x < C.width - 110) {
            e.mode = 'aim';
            e.timer = 55;
            W().emit(world, 'telegraph', { x: e.x, y: e.y });
          }
        } else if (e.mode === 'aim') {
          e.x -= 0.4;
          // Follows the height during the first half of the warning only.
          if (e.timer > 25) e.y += W().clamp(world.ship.y - e.y, -3.6, 3.6);
          if (--e.timer <= 0) {
            e.mode = 'dash';
            // A parting shot as it sets off.
            if (mayShoot(world, e)) W().aim(world, e.x - 14, e.y, 4.2);
            W().emit(world, 'dash', { x: e.x, y: e.y });
          }
        } else e.x -= 10;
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
        if (e.cool === undefined) e.cool = 55;
        if (e.cool > 0) e.cool--;
        e.charging = e.cool < 24 && mayShoot(world, e);
        if (e.cool === 0 && mayShoot(world, e)) {
          const bx = e.x + Math.cos(e.angle) * 16, by = e.y + Math.sin(e.angle) * 16;
          W().addBullet(world, bx, by, Math.cos(e.angle) * 3.1, Math.sin(e.angle) * 3.1);
          W().emit(world, 'enemyShot', { x: bx, y: by });
          e.cool = 115;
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
        e.x -= e.speed || 1.2;
        e.y += W().clamp(world.ship.y - e.y, -0.8, 0.8);
        avoidWalls(world, e);
        if (e.cool === undefined) e.cool = 80;
        if (--e.cool <= 0 && mayShoot(world, e) && e.x > world.ship.x + 90) {
          for (const dy of [-13, 13]) W().addBullet(world, e.x - 20, e.y + dy, -4, 0);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
          e.cool = 110;
        }
      }
    },

    // Slow, and leaves mines behind.
    miner: {
      w: 34, h: 26, hp: 6, points: 600, sturdy: true,
      update(world, e) {
        e.x -= 1.3;
        if (e.baseY === undefined) e.baseY = e.y;
        e.y = e.baseY + Math.sin(e.t / 38) * 52;
        avoidWalls(world, e);
        if (e.t % 75 === 30 && e.x < C.width - 20 && e.x > 110 && Math.hypot(e.x - world.ship.x, e.y - world.ship.y) > 100) {
          W().spawn(world, 'mine', { x: e.x + 14, y: e.y });
          W().emit(world, 'mineDrop', { x: e.x, y: e.y });
        }
      }
    },

    // Hangs in the air and drifts with the station.
    mine: {
      w: 14, h: 14, hp: 2, points: 50, drifts: true,     // moves with the ground
      update(world, e) {
        e.x -= ground(world);
      }
    },

    // Unarmed. Drops an item.
    carrier: {
      w: 38, h: 24, hp: 3, points: 500,
      update(world, e) {
        e.x -= 1.8;
        if (e.baseY === undefined) e.baseY = e.y;
        e.y = e.baseY + Math.sin(e.t / 30) * 40;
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
        e.x -= 1.8;
        e.y += Math.sin(e.t / 22) * 1.3;
        avoidWalls(world, e);
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        for (const side of [-1, 1]) {
          W().spawn(world, 'shard', { x: e.x + 12, y: e.y + side * 10, vx: -1.8, vy: side * 3.2 });
        }
        W().emit(world, 'split', { x: e.x, y: e.y });
      }
    },

    shard: {
      w: 14, h: 12, hp: 1, points: 150, harmlessSteps: 24,
      update(world, e) {
        // Flies apart first, so the ship is never hit at the moment of the burst.
        e.x += e.t < 20 ? 1 : e.vx * 2;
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
        e.x += e.t < 50 ? 4.8 : 3.6;
        e.vx = 4;
        if (!e.fired && e.x > world.ship.x + 170 && mayShoot(world, e)) {
          W().aim(world, e.x - 14, e.y, 3.8);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
          e.fired = true;
        }
      }
    },

    // A storm glider that dives towards the ship's height and climbs away again.
    kite: {
      w: 40, h: 22, hp: 2, points: 350,
      update(world, e) {
        if (e.fromY === undefined) {
          e.fromY = e.y;
          e.toY = world.ship.y;
        }
        e.x -= 3.4;
        const k = W().clamp((C.width - e.x) / (C.width - 100), 0, 1);
        e.y = e.fromY + (e.toY - e.fromY) * Math.sin(k * Math.PI);
        e.climb = k > 0.5;
        if (e.t === 55 && mayShoot(world, e)) {
          W().aim(world, e.x - 16, e.y, 3.6);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
      }
    },

    // A floating sphere that warns, then throws a ring of shots.
    sparker: {
      w: 34, h: 34, hp: 4, points: 500, sturdy: true,
      update(world, e) {
        e.x -= 1.3;
        e.y += Math.sin(e.t / 28) * 0.8;
        avoidWalls(world, e);
        const t = e.t % 160;
        const near = Math.hypot(e.x - world.ship.x, e.y - world.ship.y) < 150;
        if (t === 60 && e.x < C.width - 20) W().emit(world, 'telegraph', { x: e.x, y: e.y });
        e.charging = t >= 60 && t < 105 && e.x < C.width - 20;
        if (t === 105 && e.x < C.width - 20 && e.x > 100 && !near && world.ship.alive) {
          for (let i = 0; i < 9; i++) {
            const a = i / 9 * Math.PI * 2 + 0.2;
            W().addBullet(world, e.x + Math.cos(a) * 18, e.y + Math.sin(a) * 18, Math.cos(a) * 2.8, Math.sin(a) * 2.8);
          }
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
      }
    },

    // Walks on the ground and lobs shells.
    walker: {
      w: 44, h: 40, hp: 6, points: 700, sturdy: true,
      update(world, e) {
        if (e.worldX === undefined) e.worldX = e.x + world.scrollX;
        e.worldX -= 0.6;
        e.x = e.worldX - world.scrollX;
        e.y = groundY(world, e.worldX) - e.h / 2;
        e.charging = e.t % 120 > 85 && mayShoot(world, e);
        if (e.t % 120 === 119 && mayShoot(world, e)) {
          // An arc that comes down where the ship is now.
          const flight = 80, gravity = 0.09;
          const vx = W().clamp((world.ship.x - e.x) / flight, -6, 6);
          const vy = (world.ship.y - (e.y - 18)) / flight - gravity * flight / 2;
          W().addBullet(world, e.x, e.y - 18, vx, vy, gravity);
          W().emit(world, 'lob', { x: e.x, y: e.y });
        }
      }
    },

    // Launches slow homing rockets, which can be shot down.
    silo: {
      w: 34, h: 30, hp: 5, points: 500, sturdy: true,
      update(world, e) {
        e.x = e.worldX - world.scrollX;
        const t = e.t % 170;
        e.charging = t > 40 && t < 80 && mayShoot(world, e);
        if (t === 40 && mayShoot(world, e)) W().emit(world, 'telegraph', { x: e.x, y: e.y });
        if (t === 80 && mayShoot(world, e)) {
          W().spawn(world, 'rocket', { x: e.x, y: e.y - e.side * 20, vx: -0.5, vy: -e.side * 3 });
          W().emit(world, 'dash', { x: e.x, y: e.y });
        }
      }
    },

    rocket: {
      w: 20, h: 12, hp: 1, points: 100, harmlessSteps: 14,
      update(world, e) {
        // Steers for a while, then flies straight and can be side-stepped.
        if (e.t < 110 && world.ship.alive) {
          const dx = world.ship.x - e.x, dy = world.ship.y - e.y, d = Math.hypot(dx, dy) || 1;
          e.vx += (dx / d * 3.6 - e.vx) * 0.035;
          e.vy += (dy / d * 3.6 - e.vy) * 0.035;
        }
        e.x += e.vx;
        e.y += e.vy;
        if (e.t > 14 && W().solid(world, e.x, e.y, 8, 8)) W().destroy(world, e, false);
        if (e.t > 320 || e.y < 0 || e.y > C.height) e.gone = true;
      }
    },

    // Shakes the rock, then bursts out of it.
    borer: {
      w: 28, h: 46, hp: 4, points: 600, sturdy: true, harmlessSteps: 70,
      // Still inside the rock: nothing reaches it.
      blocks(e) { return e.t < 60; },
      update(world, e) {
        e.x = e.worldX - world.scrollX;
        if (e.startY === undefined) e.startY = e.y;
        const out = -e.side;
        if (e.t < 70) {
          e.mode = 'dig';
          if (e.t === 1) W().emit(world, 'rumble', { x: e.x });
        } else if (e.t < 110) {
          e.mode = 'burst';
          e.y += out * 6;
          if (e.t === 70) W().emit(world, 'dash', { x: e.x, y: e.y });
        } else if (e.t < 200) {
          e.mode = 'wait';
          if (e.t === 140 && mayShoot(world, e)) {
            for (const turn of [-0.25, 0.25]) W().aim(world, e.x, e.y, 3, turn);
            W().emit(world, 'enemyShot', { x: e.x, y: e.y });
          }
        } else {
          e.mode = 'back';
          e.y -= out * 3;
          if (out * (e.y - e.startY) <= 0) e.gone = true;
        }
      }
    },

    // The first mid boss: a loader that shoots fans and lunges with its forks.
    foreman: {
      w: 126, h: 140, hp: 150,points: 8000, sturdy: true, holds: true, title: 'THE FOREMAN',
      tip: 'AIM FOR THE GLOWING RED CORE - THE FORKS DEFLECT SHOTS',
      // Twice the damage on the core.
      weak(e, source) { return source && source.y !== undefined && Math.abs(source.y - e.y - FOREMAN.coreY) <= FOREMAN.coreHalf; },
      // The forks send shots away.
      deflects(e, x, y, w, h) {
        return FOREMAN.forkY.some(dy => W().overlap(x, y, w, h, e.x - 112 - e.reach / 2, e.y + dy, e.reach + 78, FOREMAN.forkHalf * 2));
      },
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.timer = 0;
          e.reach = 0;
          e.round = 0;
        }
        e.timer++;
        const home = C.width - 190;
        e.y = W().clamp(e.y, MID() - 170, MID() + 170);
        const set = mode => {
          e.mode = mode;
          e.timer = 0;
        };
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= home) set('fan');
        } else if (e.mode === 'fan') {
          e.y += W().clamp(world.ship.y - e.y, -1.4, 1.4);
          // A glint 40 steps before each fan.
          if (e.timer % 75 === 25) W().emit(world, 'telegraph', { x: e.x - 50, y: e.y });
          if (e.timer % 75 === 65 && mayShoot(world, e)) {
            for (let i = -3; i <= 3; i++) W().aim(world, e.x - 40, e.y - 4, 3.6, i * 0.19);
            W().emit(world, 'enemyShot', { x: e.x, y: e.y });
          }
          if (e.timer >= 240) set('warn');
        } else if (e.mode === 'warn') {
          if (e.timer < 30) e.y += W().clamp(world.ship.y - e.y, -2.6, 2.6);
          if (e.timer === 1) W().emit(world, 'telegraph', { x: e.x - 50, y: e.y });
          if (e.timer >= 55) {
            set('lunge');
            W().emit(world, 'claw', { x: e.x, y: e.y });
          }
        } else if (e.mode === 'lunge') {
          e.reach = Math.min(380, e.reach + 15);
          if (e.timer >= 42) set('retract');
        } else if (e.mode === 'retract') {
          e.reach = Math.max(0, e.reach - 7);
          if (e.reach === 0) set(++e.round >= 7 ? 'leave' : 'fan');
        } else {
          // Gives up after a while, so that the game never stands still for ever.
          e.x += 3;
          e.vx = 3;
        }
        // The forks hurt as well.
        if (e.reach > 0 && world.ship.alive) {
          for (const dy of FOREMAN.forkY) {
            if (W().overlap(world.ship.x, world.ship.y, C.ship.hitW, C.ship.hitH, e.x - 105 - e.reach / 2, e.y + dy, e.reach + 64, 14)) {
              W().hurtShip(world, 'foreman');
            }
          }
        }
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        world.midDown = true;
        SL.items.drop(world, 'weapon', e.x - 60, e.y - 50);
        SL.items.drop(world, 'bomb', e.x - 60, e.y + 50);
        SL.items.drop(world, 'module', e.x - 90, e.y);
      }
    },

    // The second mid boss: a war airship. Only its two engines take damage.
    stormcaller: {
      w: 190, h: 110, hp: 100, points: 10000, sturdy: true, holds: true, title: 'THE STORMCALLER',
      tip: 'ONLY THE TWO GLOWING ENGINES TAKE DAMAGE',
      // Where helpers that aim by themselves should aim.
      aimPoints(e) { return ENGINES.y.map(dy => ({ x: e.x - 30, y: e.y + dy })); },
      blocks(e, source) {
        if (!source || source.kind === 'bomb') return false;
        return source.y === undefined || !ENGINES.y.some(dy => Math.abs(source.y - e.y - dy) <= ENGINES.half);
      },
      update(world, e) {
        if (e.mode === undefined) e.mode = 'enter';
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 180) {
            e.mode = 'fight';
            e.t = 0;
          }
          return;
        }
        if (e.mode === 'leave' || e.t > 60 * 42) {
          e.mode = 'leave';
          e.x += 3;
          e.vx = 3;
          return;
        }
        // Sails up and down on its own, so that an engine can be lined up with. Following
        // the ship would keep both engines out of reach.
        e.y += W().clamp(MID() + Math.sin(e.t / 130) * 160 - e.y, -1.2, 1.2);
        const t = e.t % 320;
        if (t === 30 || t === 150) W().emit(world, 'telegraph', { x: e.x - 90, y: e.y });
        if ((t === 70 || t === 190) && mayShoot(world, e)) {
          for (let i = -2; i <= 2; i++) W().aim(world, e.x - 90, e.y, 3.1, i * 0.22);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
        if (t === 210) SL.hazards.lightning(world, 0);
        // Escorts are announced, and never launched close to the ship.
        if (t === 245) W().emit(world, 'telegraph', { x: e.x - 60, y: e.y });
        if (t === 290) {
          for (const dy of [-60, 60]) {
            if (Math.hypot(e.x - 60 - world.ship.x, e.y + dy - world.ship.y) > 180) {
              W().spawn(world, 'kite', { x: e.x - 60, y: e.y + dy });
            }
          }
        }
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        world.midDown = true;
        SL.items.drop(world, 'weapon', e.x - 100, e.y - 50);
        SL.items.drop(world, 'bomb', e.x - 100, e.y + 50);
        SL.items.drop(world, 'module', e.x - 130, e.y);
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
    const amp = opts.amp === undefined ? 45 + rng() * 60 : opts.amp;
    const margin = Math.abs(amp) + 14;
    const low = C.play.top + margin, high = C.play.bottom - margin;
    const baseY = opts.y === undefined ? low + rng() * (high - low) : W().clamp(opts.y, low, high);
    const speed = opts.speed ? opts.speed * 1.35 : 2.7 + rng() * 0.5;
    const freq = 0.03 + rng() * 0.02;
    const phase = rng() * Math.PI * 2;
    // The larger field takes longer formations.
    const count = Math.round((opts.count || 6) * 1.35);
    for (let i = 0; i < count; i++) {
      const spec = { kind: 'drone', delay: i * 12, baseY, amp, freq, phase, speed };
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

  // Endless waves, for worlds that do not play a level.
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

  SL.enemies = { types, drone, queueWave, queueRaider, releaseQueue, waves, mayShoot, RAIDER_WARNING, FOREMAN, ENGINES };
})(globalThis.SL || (globalThis.SL = {}));

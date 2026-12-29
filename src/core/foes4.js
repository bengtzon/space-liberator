// What lives under the ice of Veyra (mission 4), the Dredger, the giant clams and the
// hot vents.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const E = () => SL.enemies;
  const MID = (C.play.top + C.play.bottom) / 2;

  const VENT = Object.freeze({ cycle: 230, warn: 75, erupt: 55, height: 340, half: 20 });
  const CLAM = Object.freeze({ closed: 110, open: 130 });
  const EEL_WARN = 60;
  const DREDGER = Object.freeze({ arm: 300, links: 7, radius: 24, cabY: -100, cabHalf: 34 });

  const floor = (world, x) => C.play.bottom - SL.level.floorAt(x + world.scrollX, world.level && world.level.data);
  const keepClear = (world, e) => {
    if (world.level) e.y = SL.level.freeY(world, e.x, e.y, e.h * 0.6);
    e.y = W().clamp(e.y, C.play.top + e.h / 2, C.play.bottom - e.h / 2);
  };

  // Where the links of the Dredger's arm are. The pivot is high on its front.
  function armLinks(e) {
    const px = e.x - 70, py = e.y - 40;
    const list = [];
    for (let i = 1; i <= DREDGER.links; i++) {
      const d = DREDGER.arm * i / DREDGER.links;
      list.push({ x: px + Math.cos(e.angle) * d, y: py + Math.sin(e.angle) * d });
    }
    return list;
  }

  Object.assign(E().types, {
    // Pulses upwards and sinks slowly.
    jelly: {
      w: 30, h: 36, hp: 3, points: 200,
      update(world, e) {
        e.x -= 1.4;
        const beat = (e.t + e.id * 11) % 80;
        e.y += beat < 22 ? -2.5 : 0.95;
        e.y = W().clamp(e.y, C.play.top + e.h / 2, C.play.bottom - e.h / 2);
        if (world.level) keepClear(world, e);
      }
    },

    // Lurks behind its lantern, then lunges.
    angler: {
      w: 52, h: 40, hp: 8, points: 700, sturdy: true,
      update(world, e) {
        const ship = world.ship;
        if (e.mode === undefined) e.mode = 'lurk';
        if (e.mode === 'lurk') {
          e.x -= 1.1;
          e.y += W().clamp(ship.y - e.y, -0.6, 0.6);
          keepClear(world, e);
          if (ship.alive && e.x - ship.x < 380 && e.x - ship.x > 160 && e.x < C.width - 40) {
            e.mode = 'warn';
            e.timer = 45;
            W().emit(world, 'telegraph', { x: e.x, y: e.y });
          }
        } else if (e.mode === 'warn') {
          if (--e.timer <= 0) {
            const d = Math.hypot(ship.x - e.x, ship.y - e.y) || 1;
            e.vx = (ship.x - e.x) / d * 7;
            e.vy = (ship.y - e.y) / d * 7;
            e.mode = 'lunge';
            e.timer = 34;
            W().emit(world, 'dash', { x: e.x, y: e.y });
          }
        } else if (e.mode === 'lunge') {
          e.x += e.vx;
          e.y = W().clamp(e.y + e.vy, C.play.top + 20, C.play.bottom - 20);
          if (--e.timer <= 0) {
            e.mode = 'tired';
            e.vx = 0;
          }
        } else e.x -= 2;
      }
    },

    // A moray from a den beyond the edge: a marked line, then a long rush across.
    eel: {
      w: 130, h: 24, hp: 6, points: 600, sturdy: true, harmlessSteps: EEL_WARN,
      blocks(e) { return e.t < EEL_WARN; },
      update(world, e) {
        if (e.t < EEL_WARN) {
          e.x = C.width + 50;
          if (e.t === 1) W().emit(world, 'telegraph', { x: C.width - 20, y: e.y });
        } else {
          if (e.t === EEL_WARN) W().emit(world, 'dash', { x: C.width, y: e.y });
          e.x -= 9;
        }
      }
    },

    // A spined mine: swells when the ship comes close, then throws its spines.
    urchin: {
      w: 32, h: 32, hp: 3, points: 250, sturdy: true, drifts: true,
      update(world, e) {
        e.x -= world.level ? SL.level.speed(world) : 1.6;
        e.y += Math.sin(e.t / 40 + e.id) * 0.5;
        if (e.swell === undefined) {
          if (world.ship.alive && e.x < C.width - 20 && Math.hypot(e.x - world.ship.x, e.y - world.ship.y) < 210) {
            e.swell = 0;
            W().emit(world, 'telegraph', { x: e.x, y: e.y });
          }
        } else if (++e.swell >= 50) {
          for (let i = 0; i < 8; i++) {
            const a = i / 8 * Math.PI * 2 + 0.39;
            W().addBullet(world, e.x + Math.cos(a) * 20, e.y + Math.sin(a) * 20, Math.cos(a) * 2.3, Math.sin(a) * 2.3);
          }
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
          W().destroy(world, e, false);
        }
      }
    },

    // Swims in, takes aim, fires a torpedo and leaves upwards.
    diver: {
      w: 40, h: 26, hp: 4, points: 500,
      update(world, e) {
        if (e.stop === undefined) e.stop = C.width - 90 - (e.id % 4) * 55;
        if (e.x > e.stop && !e.fired) e.x -= 3.2;
        else if (!e.fired) {
          e.aim = (e.aim || 0) + 1;
          e.y += W().clamp(world.ship.y - e.y, -1.6, 1.6);
          keepClear(world, e);
          if (e.aim === 20) W().emit(world, 'telegraph', { x: e.x, y: e.y });
          if (e.aim >= 75) {
            e.fired = true;
            if (E().mayShoot(world, e)) {
              W().spawn(world, 'torpedo', { x: e.x - 26, y: e.y, vx: -1 });
              W().emit(world, 'lob', { x: e.x, y: e.y });
            }
          }
        } else {
          e.x -= 1.2;
          e.y -= 2.4;
          if (e.y < -30) e.gone = true;
        }
      }
    },

    // Gathers speed in a straight line; it can be shot.
    torpedo: {
      w: 30, h: 12, hp: 1, points: 100, harmlessSteps: 10,
      update(world, e) {
        e.vx = Math.max(-8, e.vx - 0.16);
        e.x += e.vx;
      }
    },

    // A giant clam on the sea bed. Shut, nothing hurts it; open, it can be cracked.
    clam: {
      w: 72, h: 52, hp: 12, points: 2000, sturdy: true,
      blocks(e, source) { return !e.open && !(source && source.kind === 'bomb'); },
      update(world, e) {
        e.x = e.worldX - world.scrollX;
        const t = e.t % (CLAM.closed + CLAM.open);
        e.open = t >= CLAM.closed;
        if (e.x < -e.w && !e.told) {
          e.told = true;
          W().emit(world, 'radio', { line: 'm4_clam_missed' });
        }
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        SL.items.drop(world, 'pearl', e.x, e.y - 40, { fixed: 'pearl', key: e.key });
      }
    },

    // A crack in the sea bed (or the ice above) that blows boiling water. It cannot be
    // destroyed; bubbles warn before it erupts.
    vent: {
      w: 44, h: 16, hp: 1, points: 0, sturdy: true, ghost: true,
      blocks() { return true; },
      update(world, e) {
        e.x = e.worldX - world.scrollX;
        if (e.clock === undefined) e.clock = e.phase || 0;
        e.clock++;
        const t = e.clock % VENT.cycle;
        e.warning = t >= 80 && t < 80 + VENT.warn;
        e.erupting = t >= 80 + VENT.warn && t < 80 + VENT.warn + VENT.erupt;
        const seen = e.x > 0 && e.x < C.width;
        if (seen && t === 80) W().emit(world, 'ventWarn', { x: e.x, y: e.y });
        if (seen && t === 80 + VENT.warn) W().emit(world, 'vent', { x: e.x, y: e.y });
        if (e.erupting && world.ship.alive && Math.abs(world.ship.x - e.x) < VENT.half + C.ship.hitW / 2 &&
          (e.side > 0 ? world.ship.y > e.y - VENT.height : world.ship.y < e.y + VENT.height)) W().hurtShip(world, 'vent');
      }
    },

    // The mid boss: a dredging machine on the sea bed with a great swinging arm.
    dredger: {
      w: 170, h: 230, hp: 170, points: 13000, sturdy: true, holds: true, title: 'THE DREDGER',
      tip: 'SHOOT THE LIT CAB ON TOP - AND WATCH THE ARM',
      aimPoints(e) { return [{ x: e.x - 50, y: e.y + DREDGER.cabY }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb') return false;
        return source.y === undefined || Math.abs(source.y - e.y - DREDGER.cabY) > DREDGER.cabHalf;
      },
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.angle = Math.PI * 1.25;      // lifted slowly to its rest once it has arrived
        }
        e.y = C.play.bottom - e.h / 2 - 20;
        if (e.mode === 'enter') {
          e.x -= 2.2;
          if (e.x <= C.width - 110) {
            e.mode = 'work';
            e.t = 0;
          }
          return;
        }
        if (e.mode === 'leave' || e.t > 60 * 45) {
          e.mode = 'leave';
          e.x += 3;
          e.vx = 3;
          return;
        }
        // The arm rests high, warns, then sweeps down across the water and up again.
        const t = e.t % 300;
        const high = Math.PI * 1.36, low = Math.PI * 0.9;
        if (t === 100) W().emit(world, 'telegraph', { x: e.x - 70, y: e.y - 40 });
        e.warning = t >= 100 && t < 150;
        if (t >= 150 && t < 210) e.angle = high - (high - low) * (t - 150) / 60;
        else if (t >= 230) e.angle = low + (high - low) * (t - 230) / 70;
        else if (t < 150) e.angle += W().clamp(high - e.angle, -0.008, 0.008);
        if (t === 150) W().emit(world, 'claw', { x: e.x, y: e.y });
        // Rubble thrown from the bucket.
        if ((t === 30 || t === 60 || t === 260) && world.ship.alive) {
          const flight = 85, gravity = 0.09;
          const from = { x: e.x - 20, y: e.y - 130 };
          const vx = W().clamp((world.ship.x - from.x) / flight, -12, 6);
          const vy = (world.ship.y - from.y) / flight - gravity * flight / 2;
          const k = C.pace * (world.level && world.level.data.def.pace || 1);
          W().addBullet(world, from.x, from.y, vx / k, vy / k, gravity / k);
          W().emit(world, 'lob', { x: from.x, y: from.y });
        }
        if (world.ship.alive) {
          for (const p of armLinks(e)) {
            if (Math.hypot(world.ship.x - p.x, world.ship.y - p.y) < DREDGER.radius) {
              W().hurtShip(world, 'dredger');
              break;
            }
          }
        }
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        world.midDown = true;
        SL.items.drop(world, 'weapon', e.x - 110, e.y - 120);
        SL.items.drop(world, 'bomb', e.x - 110, e.y);
        SL.items.drop(world, 'module', e.x - 150, e.y - 60);
      }
    }
  });

  E().VENT = VENT;
  E().DREDGER = DREDGER;
  E().EEL_WARN = EEL_WARN;
  E().armLinks = armLinks;
  E().seabed = floor;
  E().SEA_MID = MID;
})(globalThis.SL || (globalThis.SL = {}));

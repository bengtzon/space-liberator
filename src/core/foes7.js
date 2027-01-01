// What lives and counts on Horol (missions 9 and 10): the clockwork that stops the
// machines, the enemies, the counters and the two mid bosses, the Time Clock and the
// Pendulum Warden.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const E = () => SL.enemies;
  const T = () => SL.clockwork;
  const MID = (C.play.top + C.play.bottom) / 2;

  const COG = Object.freeze({ speed: 2.4, hop: 130, air: 60, height: 130 });
  const STAMP = Object.freeze({ cycle: 170, warn: 110, down: 140, drop: 230 });

  const inside = e => e.x < C.width - 20 && e.x > 40;
  const floorUnder = (world, x) => C.play.bottom - (world.level ? SL.level.floorAt(x + world.scrollX, world.level.data) : 0);
  const ceilOver = (world, x) => C.play.top + (world.level ? SL.level.ceilAt(x + world.scrollX, world.level.data) : 0);
  const stand = (world, e) => { e.x = e.worldX - world.scrollX; };
  const shot = (world, e) => W().emit(world, 'enemyShot', { x: e.x, y: e.y });

  Object.assign(E().types, {
    // A dial on a stand. A shot stops the machines; it cannot be used again until they go.
    clockwork: {
      w: 64, h: 64, hp: 1, points: 0, sturdy: true, harmless: true, machine: true,
      blocks(e) {
        e.hit = true;
        return true;
      },
      update(world, e) {
        if (e.worldX !== undefined) stand(world, e);
        if (e.hit) {
          e.hit = false;
          if (!(e.rest > 0) && T().stop(world)) {
            e.holding = true;
            // Said the first time the machines stop for us.
            if (!world.done.stopped) {
              world.done.stopped = true;
              W().emit(world, 'radio', { line: 'm9_stopped' });
            }
          }
        }
        if (e.rest > 0) e.rest--;
        if (!world.freeze) {
          // In the arena of the Great Clock it must rest after each stop (restFor).
          if (e.holding && e.restFor) e.rest = e.restFor;
          e.holding = false;
        }
      }
    },

    // A cog that rolls along the floor (side 1) or the ceiling (-1) and hops.
    cog: {
      w: 44, h: 44, hp: 5, points: 400,
      update(world, e) {
        const side = e.side || 1;
        e.x -= COG.speed;
        const t = (e.t + e.id * 37) % COG.hop;
        const up = t < COG.air ? Math.sin(Math.PI * t / COG.air) * COG.height : 0;
        const ground = side > 0 ? floorUnder(world, e.x) - 22 : ceilOver(world, e.x) + 22;
        e.y = ground - side * up;
        if (t === COG.air / 2 && E().mayShoot(world, e)) {
          W().aim(world, e.x - 10, e.y, 2.6, 0);
          shot(world, e);
        }
      }
    },

    // Hangs over the ship, twitches, and stamps straight down.
    stamper: {
      w: 56, h: 64, hp: 9, points: 700,
      update(world, e) {
        if (e.home === undefined) e.home = Math.min(e.y, MID - 90);
        const t = e.t % STAMP.cycle;
        if (t < STAMP.warn) {
          e.x -= 1.5;
          e.y += W().clamp(e.home - e.y, -3, 3);
          if (t === STAMP.warn - 40 && inside(e)) W().emit(world, 'telegraph', { x: e.x, y: e.y + 30 });
          e.shaking = t >= STAMP.warn - 40;
        } else if (t < STAMP.down) {
          e.shaking = false;
          e.y = Math.min(e.home + STAMP.drop, e.y + 11);
          if (t === STAMP.down - 8 && E().mayShoot(world, e)) {
            for (const a of [-0.5, 0, 0.5]) W().aim(world, e.x - 26, e.y, 2.6, a);
            shot(world, e);
          }
        } else {
          e.x -= 1.5;
          e.y -= 3;
        }
      }
    },

    // A fast errand robot that lets its parcel fall on the way.
    courier: {
      w: 48, h: 30, hp: 3, points: 350,
      update(world, e) {
        e.x -= 3.4;
        e.y += Math.sin(e.t / 18 + e.id) * 1.4;
        if (!e.dropped && e.x < C.width * 0.72) {
          e.dropped = true;
          W().spawn(world, 'parcel', { x: e.x, y: e.y + 16 });
        }
      }
    },

    // The parcel of a courier: sinks, and after a moment throws what was inside.
    parcel: {
      w: 34, h: 30, hp: 3, points: 200,
      update(world, e) {
        e.x -= 1.4;
        e.y += 0.9;
        if (e.t === 40) W().emit(world, 'telegraph', { x: e.x, y: e.y });
        if (e.t === 70 && E().mayShoot(world, e)) {
          for (const a of [-0.35, 0.35]) W().aim(world, e.x, e.y, 2.5, a);
          shot(world, e);
        }
        if (e.y > floorUnder(world, e.x) - 14) e.gone = true;
      }
    },

    // A key that flies to the clockwork holding the machines and winds them up early.
    // It still leaves the warning before they start.
    winder: {
      w: 40, h: 36, hp: 4, points: 500,
      update(world, e) {
        const dial = world.freeze > T().WARN && world.enemies.find(o => o.type === 'clockwork' && o.holding && !o.dead);
        e.winding = !!dial;
        if (dial) {
          const dx = dial.x - e.x, dy = dial.y - e.y, d = Math.hypot(dx, dy) || 1;
          e.x += dx / d * 3.2;
          e.y += dy / d * 3.2;
          if (d < 34) {
            T().release(world, T().WARN);
            W().emit(world, 'wound', { x: e.x, y: e.y });
            e.gone = true;
          }
          return;
        }
        e.x -= 1.7;
        e.y += Math.sin(e.t / 24 + e.id) * 1.8;
        if (e.t % 150 === 90 && E().mayShoot(world, e)) {
          W().aim(world, e.x - 18, e.y, 2.7, 0);
          shot(world, e);
        }
      }
    },

    // Writes down every minute. A ring keeps all shots off it while time runs.
    auditor: {
      w: 58, h: 62, hp: 10, points: 900, sturdy: true,
      blocks(e, source) { return e.ringed && source.kind !== 'bomb'; },
      update(world, e) {
        e.ringed = !(world.freeze > 0);
        if (!e.ringed) return;
        e.x -= 1.3;
        e.y += Math.sin(e.t / 50 + e.id) * 0.9;
        if (e.t % 140 === 70) W().emit(world, 'telegraph', { x: e.x - 26, y: e.y });
        if (e.t % 140 === 100 && E().mayShoot(world, e)) {
          for (const a of [-0.24, 0, 0.24]) W().aim(world, e.x - 28, e.y, 2.4, a);
          shot(world, e);
        }
      }
    },

    // A counter that holds somebody's minutes, and a cabinet with a sheet of the lists.
    counter: E().cage('minutes', 'm9_counter_got', 'm9_counter_missed'),
    cabinet: E().cage('sheets', 'm10_sheet_got', 'm10_sheet_missed'),

    // The mid boss of the belt hall: the time clock. Only its face takes harm.
    timeclock: {
      w: 150, h: 210, hp: 160, points: 18000, sturdy: true, holds: true, title: 'THE TIME CLOCK',
      tip: 'HIT THE FACE - THE CASE IS IRON',
      aimPoints(e) { return [{ x: e.x - 60, y: e.y - 40 }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb') return false;
        return source.y === undefined || Math.abs(source.y - e.y + 40) > (e.bare ? 46 : 38);
      },
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.bare = !world.weapon;
          if (e.bare) e.hp = e.maxHp = 130;
        }
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 130) {
            e.mode = 'work';
            e.t = 0;
          }
          return;
        }
        e.y = MID + Math.sin(e.t / 170) * 150;
        const beat = e.bare ? 150 : 118;
        if (e.t % beat === beat - 44) W().emit(world, 'telegraph', { x: e.x - 70, y: e.y + 46 });
        if (e.t % beat === 0 && E().mayShoot(world, e)) {
          const side = e.bare ? 1 : 2;
          for (let i = -side; i <= side; i++) W().aim(world, e.x - 80, e.y + 46, 2.6, i * 0.27);
          shot(world, e);
        }
        if (e.t % 420 === 300) W().spawn(world, 'courier', { x: C.width - 30, y: MID - 200 });
      },
      onDeath(world, e, scoring) {
        if (scoring) E().midDrops(world, e);
      }
    },

    // The mid boss of the pendulum hall. It carries a great weight that swings; a
    // clockwork on the floor holds the swing still.
    warden: {
      w: 130, h: 100, hp: 180, points: 19000, sturdy: true, holds: true, title: 'THE PENDULUM WARDEN',
      tip: 'SHOOT THE WARDEN - THE STOP CLOCK HOLDS ITS WEIGHT',
      aimPoints(e) { return [{ x: e.x - 50, y: e.y }]; },
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.bare = !world.weapon;
          if (e.bare) e.hp = e.maxHp = 140;
          e.swing = 0;
        }
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 170) {
            e.mode = 'work';
            e.t = 0;
            W().spawn(world, 'weight', { x: e.x - 190, y: e.y, carrier: e.id });
            W().spawn(world, 'clockwork', { x: C.width * 0.34, y: C.play.bottom - 70, carrier: e.id });
          }
          return;
        }
        // Held time holds the whole of it still; it can be hurt as before.
        if (!(world.freeze > 0)) e.swing++;
        e.y = MID + Math.sin(e.swing / 230) * 100;
        const beat = e.bare ? 160 : 120;
        if (e.t % beat === beat - 40) W().emit(world, 'telegraph', { x: e.x - 66, y: e.y });
        if (e.t % beat === 0 && E().mayShoot(world, e)) {
          for (const a of e.bare ? [-0.2, 0.2] : [-0.3, 0, 0.3]) W().aim(world, e.x - 70, e.y, 2.6, a);
          shot(world, e);
        }
      },
      onDeath(world, e, scoring) {
        // Its weight and its dial go with it. Held time runs out with the usual warning.
        for (const o of world.enemies) if (o.carrier === e.id) o.gone = o.dead = true;
        T().release(world, T().WARN);
        if (scoring) E().midDrops(world, e);
      }
    },

    weight: {
      w: 70, h: 70, hp: 1, points: 0, sturdy: true, machine: true,
      blocks(e, source) { return source.kind !== 'bomb'; },
      update(world, e) {
        const boss = world.enemies.find(o => o.id === e.carrier && !o.dead);
        if (!boss) {
          e.gone = true;
          return;
        }
        const a = Math.sin(boss.swing / 70) * 1.25;
        e.x = boss.x - 60 - Math.cos(a) * 190;
        e.y = boss.y + Math.sin(a) * 230;
      }
    }
  });
})(globalThis.SL || (globalThis.SL = {}));

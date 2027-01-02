// What lives and hangs on Windfall (missions 13 and 14): the bellows and great fans that make
// the wind, air pumps, rent collectors, sail boats, balloon mines, kite ships, propeller
// drones, the air taps and rescue balloons, and the two mid bosses, the Air Meter and the
// Great Winch.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const E = () => SL.enemies;
  const Wind = () => SL.wind;
  const MID = (C.play.top + C.play.bottom) / 2;

  // An air pump: rest, a warning, suction, and then it blows it all out again.
  const PUMP = Object.freeze({ cycle: 320, warn: 96, suck: 192, blow: 270, reach: 280 });

  const inside = e => e.x < C.width - 20 && e.x > 40;
  const stand = (world, e) => { e.x = e.worldX - world.scrollX; };
  const shot = (world, e) => W().emit(world, 'enemyShot', { x: e.x, y: e.y });
  const warn = (world, x, y) => W().emit(world, 'telegraph', { x, y });

  // A fan on its own propellers, blowing along a level band: dir -1 towards the ship from
  // the right, 1 from behind it towards the right.
  function gale(world, y, dir, opts) {
    return W().spawn(world, 'bigfan', Object.assign({
      x: dir < 0 ? C.width + 60 : -60, y: W().clamp(y, C.play.top + 110, C.play.bottom - 110), dir
    }, opts));
  }

  // Something for the meter or the winch to shoot: a fan of `n` each side, aimed.
  function spray(world, x, y, n, gap) {
    for (let i = -n; i <= n; i++) W().aim(world, x, y, 2.5, i * gap);
    W().emit(world, 'enemyShot', { x, y });
  }

  Object.assign(E().types, {
    // The nozzle of a bellows on a deck (side 1, blows up) or under a balloon (side -1,
    // blows down). It takes no harm and can be flown past; a few shots turn it round.
    bellows: {
      w: 64, h: 44, hp: 1, points: 0, harmless: true, sturdy: true,
      struck: (world, e) => { if (e.gale) Wind().nozzle(world, e); },
      update(world, e) {
        stand(world, e);
        if (!e.gale) e.gale = { x: 0, y: -(e.side || 1), half: e.half || 80, clock: e.offset || 0, rest: e.rest, reversed: 0, hits: 0, phase: 'rest' };
      }
    },

    bigfan: {
      w: 96, h: 120, hp: 1, points: 0, harmless: true, sturdy: true, drifts: true, heavy: true,
      struck: (world, e) => { if (e.gale) Wind().nozzle(world, e); },
      update(world, e) {
        if (!e.gale) e.gale = { x: e.dir || -1, y: 0, half: e.half || 105, clock: e.offset || 0, rest: e.rest === undefined ? 60 : e.rest, reversed: 0, hits: 0, phase: 'rest' };
        const dir = e.dir || -1, home = dir < 0 ? C.width - 80 : 70;
        const stay = e.stay || 900;
        if (e.t < stay) e.x += W().clamp(home - e.x, -4, 4);
        else {
          // Off it goes, the way it came.
          e.x -= dir * 4;
          if (e.x < -80 || e.x > C.width + 80) e.gone = true;
        }
      }
    },

    // Draws the ship in after a warning, then blows out a ring of shots.
    airpump: {
      w: 70, h: 66, hp: 14, points: 900, sturdy: true,
      update(world, e) {
        stand(world, e);
        const t = (e.t + (e.offset || 0)) % PUMP.cycle;
        const near = inside(e);
        if (t === PUMP.warn && near) warn(world, e.x, e.y - (e.side || 1) * 40);
        e.warning = near && t >= PUMP.warn && t < PUMP.suck;
        if (near && t === PUMP.suck) W().emit(world, 'gust', { x: e.x, y: e.y, dx: 0, dy: 0 });
        e.suck = near && t >= PUMP.suck && t < PUMP.blow ? PUMP.reach : 0;
        if (t === PUMP.blow && near && E().mayShoot(world, e)) {
          const side = e.side || 1;
          for (let i = 1; i <= 5; i++) {
            const a = i / 6 * Math.PI;
            W().addBullet(world, e.x - Math.cos(a) * 30, e.y - side * 36, -Math.cos(a) * 2.2, -side * Math.sin(a) * 2.2);
          }
          shot(world, e);
        }
      }
    },

    // Comes from behind after a warning, takes something lying there and makes off with it.
    bailiff: {
      w: 60, h: 36, hp: 6, points: 600, drifts: true, harmlessSteps: 90,
      update(world, e) {
        if (e.t < 90) {
          e.x = -40;
          world.warnings.push({ y: e.y });
          return;
        }
        if (e.loot) {
          e.x += 4.5;
          e.y += Math.sin(e.t / 12) * 1.5;
          if (e.x > C.width + 50) e.gone = true;
          return;
        }
        const want = world.items.reduce((best, it) => !it.dead && !it.goal && it.x > e.x - 60 &&
          (!best || Math.hypot(it.x - e.x, it.y - e.y) < Math.hypot(best.x - e.x, best.y - e.y)) ? it : best, null);
        if (!want) {
          e.x += 3;
          if (e.x > C.width + 50) e.gone = true;
          return;
        }
        e.x += W().clamp(want.x - e.x, -3, 3.4);
        e.y += W().clamp(want.y - e.y, -2.6, 2.6);
        if (Math.hypot(want.x - e.x, want.y - e.y) < 24) {
          e.loot = want;
          W().compact(world.items, it => it !== want);
          W().emit(world, 'stolen', { x: e.x, y: e.y });
        }
      },
      // Shot down, it drops what it took.
      onDeath(world, e) {
        if (!e.loot) return;
        e.loot.x = W().clamp(e.x, 80, C.width - 40);
        e.loot.y = e.y;
        world.items.push(e.loot);
      }
    },

    // A small boat under a sail with a guard in it. The wind takes it far.
    skiff: {
      w: 70, h: 54, hp: 7, points: 550, sail: 1.4,
      update(world, e) {
        e.x -= 0.8;
        const dy = Math.sin(e.t / 34 + e.id) * 0.9;
        e.y = W().clamp(e.y + dy, C.play.top + 40, C.play.bottom - 70);
        if (e.t % 170 === 80 && inside(e)) warn(world, e.x - 20, e.y + 10);
        if (e.t % 170 === 120 && inside(e) && E().mayShoot(world, e)) {
          W().aim(world, e.x - 30, e.y + 10, 2.6, 0);
          shot(world, e);
        }
      }
    },

    // A mine under a little balloon. Blown into another enemy, it bursts on it.
    skymine: {
      w: 36, h: 40, hp: 2, points: 200, sail: 1.3,
      update(world, e) {
        e.x -= 0.6;
        e.y += Math.sin(e.t / 22 + e.id) * 0.5;
        if (!e.carried) return;
        const hit = world.enemies.find(o => o !== e && !o.dead && o.type !== 'skymine' && !E().types[o.type].harmless &&
          !E().types[o.type].ghost && W().overlap(e.x, e.y, e.w, e.h, o.x, o.y, o.w, o.h));
        if (hit) {
          W().damage(world, hit, 12, { kind: 'gust', x: e.x, y: e.y, vx: 1 });
          W().destroy(world, e, true);
        } else if (world.boss) {
          const blast = { kind: 'gust', x: e.x, y: e.y, vx: 1, damage: 12, pierce: false, hit: [] };
          W().bossOf(world).hitBy(world, blast, e.x, e.y, e.w, e.h);
          if (blast.hit.length) W().destroy(world, e, true);
        }
      }
    },

    // A ship shaped like a dragon, on a long rope. It sways, and the wind swings it wide.
    dragonkite: {
      w: 116, h: 60, hp: 16, points: 900, drifts: true, heavy: true,
      update(world, e) {
        if (e.ax === undefined) Object.assign(e, { ax: e.x, home: e.y, bx: 0, by: 0 });
        e.ax -= e.ax > C.width - 320 ? 3 : 1;
        const v = world.streams.length ? Wind().at(world, e.x, e.y) : { x: 0, y: 0 };
        e.bx = W().clamp((e.bx + v.x * 1.6) * 0.985, -220, 220);
        e.by = W().clamp((e.by + v.y * 1.6) * 0.985, -170, 170);
        e.x = e.ax + e.bx;
        e.y = W().clamp(e.home + Math.sin(e.t / 45 + e.id) * 90 + e.by, C.play.top + 36, C.play.bottom - 70);
        if (e.t % 170 === 90 && inside(e)) warn(world, e.x - 56, e.y);
        if (e.t % 170 === 135 && inside(e) && E().mayShoot(world, e)) spray(world, e.x - 60, e.y, 1, 0.24);
      }
    },

    // Flies in, stops, and blows a stream of its own until it is shot down.
    propdrone: {
      w: 56, h: 48, hp: 9, points: 700, drifts: true, heavy: true,
      update(world, e) {
        if (e.stop === undefined) e.stop = C.width - 190 - (e.id % 3) * 110;
        if (e.t > 900) e.x -= 4;
        else if (e.x > e.stop) {
          e.x -= 4;
          return;
        }
        if (!e.gale) e.gale = { x: -1, y: 0, half: 70, short: true, clock: 0, rest: 40, reversed: 0, hits: 0, phase: 'rest' };
      }
    },

    // An air tap that Bellows has locked. Break the lock and the air is free there.
    airtap: {
      w: 54, h: 64, hp: 12, points: 1500, sturdy: true, wanted: true,
      update(world, e) {
        stand(world, e);
        if (e.x < -e.w && !e.told) {
          e.told = true;
          W().emit(world, 'radio', { line: 'm13_tap_missed' });
        }
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        world.rescued[e.key] = true;
        world.goals.taps = (world.goals.taps || 0) + 1;
        W().emit(world, 'radio', { line: 'm13_tap_got' });
      }
    },

    // A family in a rescue balloon, tied to a sinking roof.
    familyballoon: E().cage('families', 'm14_family_got', 'm14_family_missed'),

    // The mid boss of the rent quarter: a great meter that counts every breath, hung under
    // three balloons. Only its dial takes harm.
    airmeter: {
      w: 170, h: 180, hp: 160, points: 20000, sturdy: true, holds: true, title: 'THE AIR METER',
      tip: 'HIT THE ROUND DIAL - THE CASE IS IRON',
      aimPoints(e) { return [{ x: e.x - 60, y: e.y - 16 }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb') return false;
        return source.y === undefined || Math.abs(source.y - e.y + 16) > (e.bare ? 52 : 44);
      },
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.bare = !world.weapon;
          if (e.bare) e.hp = e.maxHp = 120;
        }
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 230) {
            e.mode = 'work';
            e.t = 0;
          }
          return;
        }
        e.y = MID - 20 + Math.sin(e.t / 140) * 130;
        const beat = e.bare ? 190 : 150;
        if (e.t % beat === beat - 48) warn(world, e.x - 80, e.y - 16);
        if (e.t % beat === 0 && E().mayShoot(world, e)) spray(world, e.x - 84, e.y - 16, e.bare ? 1 : 2, 0.24);
        if (e.t % 540 === 60) gale(world, world.ship.y, -1, { stay: 420 });
        // Its mines start ahead of it, so that it is not blown up by its own.
        if (e.t % 330 === 200) W().spawn(world, 'skymine', { x: e.x - 240, y: C.play.top + 100 + (e.t % 3) * 150 });
      },
      onDeath(world, e, scoring) {
        for (const o of world.enemies) if (o.type === 'bigfan') o.stay = o.t;
        if (scoring) E().midDrops(world, e);
      }
    },

    // The mid boss of the kite yards: the winch that holds the dragon ships. Only its
    // lit drum takes harm.
    winch: {
      w: 170, h: 200, hp: 185, points: 22000, sturdy: true, holds: true, title: 'THE GREAT WINCH',
      tip: 'HIT THE LIT DRUM - THE FRAME IS IRON',
      aimPoints(e) { return [{ x: e.x - 62, y: e.y + 20 }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb') return false;
        return source.y === undefined || Math.abs(source.y - e.y - 20) > (e.bare ? 52 : 44);
      },
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.bare = !world.weapon;
          if (e.bare) e.hp = e.maxHp = 135;
        }
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 200) {
            e.mode = 'work';
            e.t = 0;
          }
          return;
        }
        e.y = MID - 20 + Math.sin(e.t / 150) * 140;
        const beat = e.bare ? 180 : 138;
        if (e.t % beat === beat - 48) warn(world, e.x - 80, e.y + 20);
        if (e.t % beat === 0 && E().mayShoot(world, e)) spray(world, e.x - 88, e.y + 20, e.bare ? 1 : 2, 0.26);
        if (e.t % 480 === 90 && world.enemies.filter(o => o.type === 'dragonkite').length < (e.bare ? 1 : 2)) {
          W().spawn(world, 'dragonkite', { x: C.width + 40, y: e.y > MID ? C.play.top + 160 : C.play.bottom - 220 });
        }
        if (e.t % 600 === 300) gale(world, world.ship.y, -1, { stay: 400 });
      },
      onDeath(world, e, scoring) {
        for (const o of world.enemies) if (o.type === 'bigfan') o.stay = o.t;
        if (scoring) E().midDrops(world, e);
      }
    }
  });

  Object.assign(E(), { PUMP, gale });
})(globalThis.SL || (globalThis.SL = {}));

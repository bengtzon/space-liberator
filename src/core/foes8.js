// What lives and works on Cindra (missions 11 and 12): slag crawlers, mine carts and ash
// bats, the hammer arms, lava gates and flying tongs of the forge, the cages and chests,
// and the two mid bosses, the Ladle Master and the Steam Hammer.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const E = () => SL.enemies;
  const V = () => SL.lava;
  const MID = (C.play.top + C.play.bottom) / 2;

  // A hammer arm: rest, shake as a warning, strike, stay down, lift.
  const ARM = Object.freeze({ cycle: 260, rest: 100, warn: 80, strike: 12, hold: 30 });
  // A lava gate: shut, drip as a warning, pour.
  const GATE = Object.freeze({ cycle: 320, shut: 130, warn: 130 });

  const inside = e => e.x < C.width - 20 && e.x > 40;
  const floorUnder = (world, x) => C.play.bottom - (world.level ? SL.level.floorAt(x + world.scrollX, world.level.data) : 0);
  const ceilOver = (world, x) => C.play.top + (world.level ? SL.level.ceilAt(x + world.scrollX, world.level.data) : 0);
  const stand = (world, e) => { e.x = e.worldX - world.scrollX; };
  // Things that move over the ground keep their own place in the level.
  function travel(world, e, speed) {
    if (e.worldX === undefined) e.worldX = e.x + world.scrollX;
    e.worldX -= speed;
    stand(world, e);
  }
  const shot = (world, e) => W().emit(world, 'enemyShot', { x: e.x, y: e.y });
  const warn = (world, x, y) => W().emit(world, 'telegraph', { x, y });

  // A cart or a crawler that has lost its hold falls; into the lava it pays well.
  function tip(world, e, look) {
    W().spawn(world, 'tipped', { x: e.x, y: e.y, look, vy: -3 });
  }

  function armState(t) {
    const strikeAt = ARM.rest + ARM.warn, holdAt = strikeAt + ARM.strike, liftAt = holdAt + ARM.hold;
    let k = 0;
    if (t >= liftAt) k = 1 - (t - liftAt) / (ARM.cycle - liftAt);
    else if (t >= holdAt) k = 1;
    else if (t >= strikeAt) k = (t - strikeAt) / ARM.strike;
    return { down: k, warning: t >= ARM.rest && t < strikeAt, striking: t >= strikeAt && t < holdAt };
  }

  function midRise(world, e, high, low) {
    if (e.t % 480 === 60) V().surge(world, 1, high);
    if (e.t % 480 === 330) V().surge(world, 1, low);
  }

  Object.assign(E().types, {
    // Creeps along the floor (side 1) or the roof (-1) and leaves hot coals behind.
    slagcrawler: {
      w: 58, h: 34, hp: 5, points: 400, burns: true,
      update(world, e) {
        const side = e.side || 1;
        travel(world, e, 0.8);
        e.y = side > 0 ? floorUnder(world, e.x) - 17 : ceilOver(world, e.x) + 17;
        if (e.t % 90 === 45 && inside(e)) W().spawn(world, 'coals', { x: e.x + 34, y: e.y + side * 8, worldX: e.x + 34 + world.scrollX, side });
        if (e.t % 220 === 70 && inside(e)) warn(world, e.x, e.y - side * 14);
        if (e.t % 220 === 100 &&E().mayShoot(world, e)) {
          W().aim(world, e.x - 20, e.y - side * 14, 2.6, 0);
          shot(world, e);
        }
      },
      onDeath(world, e, scoring) {
        if (scoring && !e.sunk) tip(world, e, 'crawler');
      }
    },

    // A low heap of coals that glows for a while. It is rock to the touch.
    coals: {
      w: 38, h: 16, hp: 2, points: 0, sturdy: true, harmlessSteps: 40,
      update(world, e) {
        stand(world, e);
        e.y = (e.side || 1) > 0 ? floorUnder(world, e.x) - 8 : ceilOver(world, e.x) + 8;
        if (e.t > 210 || V().covers(world, e.y, e.y)) e.gone = true;
      }
    },

    // A mine cart on its rail, with one of Grudd's guards in it.
    minecart: {
      w: 68, h: 42, hp: 4, points: 500, burns: true,
      update(world, e) {
        travel(world, e, 1.4);
        if (e.t % 210 === 60 && inside(e)) warn(world, e.x - 10, e.y - 30);
        if (e.t % 210 === 90 &&E().mayShoot(world, e)) {
          W().aim(world, e.x - 20, e.y - 26, 2.6, 0);
          shot(world, e);
        }
      },
      onDeath(world, e, scoring) {
        if (scoring && !e.sunk) tip(world, e, 'cart');
      }
    },

    tipped: {
      w: 56, h: 36, hp: 1, points: 0, ghost: true,
      update(world, e) {
        e.vy += 0.35;
        e.y += e.vy;
        e.x -= world.level ? SL.level.speed(world) : 1.6;
        const sunk = V().covers(world, e.y, e.y + 12);
        if (!sunk && e.y < floorUnder(world, e.x) - 12) return;
        e.gone = true;
        if (!sunk) {
          W().emit(world, 'explosion', { x: e.x, y: e.y, kind: 'drone', gained: 0 });
          return;
        }
        world.stats.burnt = (world.stats.burnt || 0) + 1;
        const gained = W().reward(world, 1500);
        W().emit(world, 'splash', { x: e.x, y: e.y });
        W().emit(world, 'explosion', { x: e.x, y: e.y, kind: 'drone', gained });
      }
    },

    // Flutters in and dives once at the height of the ship.
    ashbat: {
      w: 48, h: 26, hp: 3, points: 350,
      update(world, e) {
        if (e.goal === undefined && e.x < C.width * 0.7) {
          e.goal = world.ship.y;
          warn(world, e.x, e.y);
        }
        e.x -= 2.5;
        e.y += e.goal === undefined ? Math.sin(e.t / 14 + e.id) * 2 : W().clamp(e.goal - e.y, -2.4, 2.4);
        if (world.level) e.y = SL.level.freeY(world, e.x, e.y, e.h * 0.6);
        if (e.t % 130 === 80 && E().mayShoot(world, e)) {
          W().aim(world, e.x - 18, e.y, 2.6, 0);
          shot(world, e);
        }
      }
    },

    minercage: E().cage('miners', 'm11_cage_got', 'm11_cage_missed'),
    planchest: E().cage('plans', 'm12_plan_got', 'm12_plan_missed'),

    // A hammer on a jointed arm under the roof, that strikes the anvil below.
    smitharm: {
      w: 76, h: 58, hp: 16, points: 900, sturdy: true,
      update(world, e) {
        stand(world, e);
        const top = ceilOver(world, e.x) + 70, low = floorUnder(world, e.x) - 76;
        if (e.phase === undefined) e.phase = (e.offset || 0) % ARM.cycle;
        const state = armState((e.t + e.phase) % ARM.cycle);
        e.y = top + (low - top) * state.down;
        e.top = top;
        e.low = low;
        if (state.warning && !e.warning && inside(e)) warn(world, e.x, low);
        e.warning = state.warning;
        if (state.striking && !e.struck && inside(e)) W().emit(world, 'anvil', { x: e.x, y: low });
        e.struck = state.striking;
        e.out = state.down > 0;
      },
      // A hammer about to fall says where it will be, and it is kept clear of until it is up.
      threatens(world, e, x, y) {
        return (e.warning || e.out) && Math.abs(e.x - x) < e.w / 2 + 22 && y > e.y - 40;
      }
    },

    anvil: {
      w: 70, h: 40, hp: 1, points: 0, sturdy: true,
      blocks: () => true,
      update(world, e) {
        stand(world, e);
        e.y = floorUnder(world, e.x) - 20;
      }
    },

    // A gate in the roof that lets lava fall. A shot at its wheel shuts it for good.
    lavagate: {
      w: 60, h: 46, hp: 6, points: 800, sturdy: true, wanted: true,
      update(world, e) {
        stand(world, e);
        e.y = ceilOver(world, e.x) + 23;
        const t = (e.t + (e.offset || 0)) % GATE.cycle;
        const warning = t >= GATE.shut && t < GATE.shut + GATE.warn;
        if (warning && !e.warning && inside(e)) warn(world, e.x, e.y + 30);
        e.warning = warning;
        const pouring = t >= GATE.shut + GATE.warn && e.x > -20;
        if (pouring && !e.pouring) {
          const y = (e.y + 23 + floorUnder(world, e.x)) / 2;
          W().spawn(world, 'lavafall', { x: e.x, y, h: floorUnder(world, e.x) - e.y - 23, source: e.id, worldX: e.worldX });
          W().emit(world, 'lavaPour', { x: e.x });
        }
        e.pouring = pouring;
      },
      threatens(world, e, x) {
        return e.warning && Math.abs(e.x - x) < 40;
      }
    },

    lavafall: {
      w: 38, h: 500, hp: 1, points: 0, sturdy: true, full: true,
      blocks: () => true,
      update(world, e) {
        stand(world, e);
        const gate = world.enemies.find(o => o.id === e.source && !o.dead);
        if (!gate || !gate.pouring) e.gone = e.dead = true;
      }
    },

    // Smith's tongs that fly: they line up with the ship, open, and charge.
    tongs: {
      w: 52, h: 30, hp: 4, points: 450,
      update(world, e) {
        if (e.mode === undefined) e.mode = 'enter';
        if (e.mode === 'enter') {
          e.x -= 3.2;
          if (e.x < C.width - 140) {
            e.mode = 'aim';
            e.timer = 70;
            warn(world, e.x, e.y);
          }
        } else if (e.mode === 'aim') {
          e.x -= 0.4;
          if (e.timer > 30) e.y += W().clamp(world.ship.y - e.y, -3, 3);
          if (--e.timer <= 0) e.mode = 'charge';
        } else e.x -= 8;
        if (world.level) e.y = SL.level.freeY(world, e.x, e.y, e.h * 0.6);
      }
    },

    // The mid boss of the cart lines: a great ladle on a crane. Only its furnace door,
    // below the middle, takes harm.
    ladle: {
      w: 170, h: 170, hp: 140, points: 19000, sturdy: true, holds: true, title: 'THE LADLE MASTER',
      tip: 'HIT THE FURNACE DOOR - THE LADLE IS IRON',
      aimPoints(e) { return [{ x: e.x - 70, y: e.y + 34 }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb') return false;
        return source.y === undefined || Math.abs(source.y - e.y - 34) > (e.bare ? 48 : 40);
      },
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.bare = !world.weapon;
          if (e.bare) e.hp = e.maxHp = 110;
        }
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 140) {
            e.mode = 'work';
            e.t = 0;
          }
          return;
        }
        e.y = MID - 90 + Math.sin(e.t / 150) * 110;
        midRise(world, e, 190, 20);
        const beat = e.bare ? 210 : 175;
        if (e.t % beat === beat - 44) warn(world, e.x - 80, e.y - 20);
        if (e.t % beat === 0 && E().mayShoot(world, e)) {
          // Lumps of slag in an arc, and one straight at the ship.
          for (let i = 0; i < 2; i++) W().addBullet(world, e.x - 70, e.y - 30, -1.6 - i * 0.9, -2.6, 0.045);
          W().aim(world, e.x - 80, e.y + 34, 2.6, 0);
          shot(world, e);
        }
        if (e.t % 430 === 250) W().spawn(world, 'ashbat', { x: C.width - 30, y: C.play.top + 90 });
      },
      onDeath(world, e, scoring) {
        V().surge(world, 1, 20);
        if (scoring) E().midDrops(world, e);
      }
    },

    // The mid boss of the casting floor: a steam hammer. The round gauge takes harm.
    steamhammer: {
      w: 160, h: 220, hp: 185, points: 20000, sturdy: true, holds: true, title: 'THE STEAM HAMMER',
      tip: 'HIT THE ROUND GAUGE - THE FRAME IS IRON',
      aimPoints(e) { return [{ x: e.x - 66, y: e.y - 44 }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb') return false;
        return source.y === undefined || Math.abs(source.y - e.y + 44) > (e.bare ? 48 : 40);
      },
      update(world, e) {
        if (e.mode === undefined) {
          e.mode = 'enter';
          e.bare = !world.weapon;
          if (e.bare) e.hp = e.maxHp = 135;
        }
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 140) {
            e.mode = 'work';
            e.t = 0;
          }
          return;
        }
        e.y = MID - 40 + Math.sin(e.t / 160) * 120;
        midRise(world, e, 200, 20);
        const beat = e.bare ? 165 : 126;
        if (e.t % beat === beat - 50) warn(world, e.x - 70, e.y + 70);
        e.slam = e.t % beat > beat - 50 ? (e.t % beat - (beat - 50)) / 50 : 0;
        if (e.t % beat === 0 && E().mayShoot(world, e)) {
          const side = e.bare ? 1 : 2;
          for (let i = -side; i <= side; i++) W().aim(world, e.x - 80, e.y + 70, 2.6, i * 0.25);
          shot(world, e);
        }
        if (e.t % 400 === 260) W().spawn(world, 'tongs', { x: C.width - 30, y: MID - 150 });
      },
      onDeath(world, e, scoring) {
        V().surge(world, 1, 20);
        if (scoring) E().midDrops(world, e);
      }
    }
  });

  Object.assign(E(), { ARM, LAVAGATE: GATE, armState });
})(globalThis.SL || (globalThis.SL = {}));

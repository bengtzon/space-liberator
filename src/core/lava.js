// The lava of Cindra. It lies along the bottom of the field, and sometimes runs in a channel
// under the roof. Its level changes in calm waves, and every change is told in advance: a
// line on the walls shows how high it will come, and a horn sounds. It kills like rock.
// Flying just beside it, without touching, makes the guns GLOW for a while.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  // Levels are heights in pixels from the bottom (side 1) or from the top (side -1).
  // warn: before it rises. Before it sinks, which hurts nobody, only a moment.
  const LAVA = Object.freeze({ warn: 150, sink: 30, rate: 0.9 });
  const GLOW = Object.freeze({ near: 84, steps: 240, boost: 1.5 });
  // The way that is always left between the lava, the rock and the roof.
  const MIN_WAY = 200;

  const active = world => !!(world.level && world.level.data.def.lava && world.lava);
  const key = side => (side < 0 ? 'ceil' : 'floor');

  // The level `ahead` steps from now.
  function level(world, side, ahead) {
    if (!world.lava) return 0;
    const s = world.lava[key(side)];
    const moving = Math.max(0, (ahead || 0) - s.wait) * LAVA.rate;
    return s.h + Math.max(-moving, Math.min(moving, s.goal - s.h));
  }

  // The screen height of the surface, or null where there is no lava.
  function surface(world, side) {
    const h = level(world, side);
    if (!(h > 0)) return null;
    return side < 0 ? C.play.top + h : C.play.bottom - h;
  }

  // Is a box from `top` to `bottom` (screen pixels) in the lava?
  function covers(world, top, bottom, ahead) {
    if (!world.lava) return false;
    const floor = level(world, 1, ahead), ceil = level(world, -1, ahead);
    return floor > 0 && bottom > C.play.bottom - floor || ceil > 0 && top < C.play.top + ceil;
  }

  // Asks the lava of one side to go to a new level, after the warning.
  function surge(world, side, h) {
    if (!world.lava) return;
    const s = world.lava[key(side)];
    if (s.goal === h) return;
    s.goal = h;
    s.wait = h > s.h ? LAVA.warn : LAVA.sink;
    SL.world.emit(world, 'lavaWarn', { side: side < 0 ? -1 : 1, level: h, rising: h > s.h });
  }

  // Sets the lava as the script has left it at this place, as after a restart.
  function reset(world) {
    world.glow = 0;
    if (!world.level || !world.level.data.def.lava) {
      world.lava = null;
      return;
    }
    world.lava = { floor: { h: 0, goal: 0, wait: 0 }, ceil: { h: 0, goal: 0, wait: 0 } };
    for (const s of world.level.data.surges) {
      if (s.x > world.scrollX) break;
      const side = world.lava[key(s.side)];
      side.h = side.goal = s.h;
    }
  }

  // Is the ship beside the surface of the lava, but not in it?
  function beside(world) {
    const ship = world.ship, data = world.level.data, at = ship.x + world.scrollX;
    const floor = surface(world, 1), ceil = surface(world, -1);
    // Lava that lies below the rock warms nobody.
    const over = floor !== null && floor < C.play.bottom - SL.level.floorAt(at, data) ? floor - ship.y : -1;
    const under = ceil !== null && ceil > C.play.top + SL.level.ceilAt(at, data) ? ship.y - ceil : -1;
    return over >= 0 && over <= GLOW.near || under >= 0 && under <= GLOW.near;
  }

  function warm(world) {
    if (world.ship.alive && beside(world)) {
      if (!world.glow) {
        SL.world.emit(world, 'glowOn', { x: world.ship.x, y: world.ship.y });
        if (!world.done.glowed) {
          world.done.glowed = true;
          SL.world.emit(world, 'radio', { line: 'm11_glowing' });
        }
      }
      world.glow = GLOW.steps;
    } else if (world.glow > 0 && --world.glow === 0) SL.world.emit(world, 'glowOff');
  }

  // Marks shots just fired by a glowing ship: they hit harder.
  function heat(world, from) {
    if (!(world.glow > 0)) return;
    for (let i = from; i < world.shots.length; i++) {
      world.shots[i].damage *= GLOW.boost;
      world.shots[i].glow = true;
    }
  }

  // What the lava swallows. Whatever crawls or rides pays for it.
  function burn(world) {
    for (const e of world.enemies) {
      if (e.dead || !SL.enemies.types[e.type].burns || !SL.world.onScreen(e)) continue;
      if (!covers(world, e.y - e.h * 0.2, e.y + e.h * 0.2)) continue;
      world.stats.burnt = (world.stats.burnt || 0) + 1;
      SL.world.emit(world, 'splash', { x: e.x, y: e.y });
      e.sunk = true;
      SL.world.destroy(world, e, true);
    }
  }

  // Once per step of a level.
  function tick(world) {
    if (!active(world)) return;
    for (const s of [world.lava.floor, world.lava.ceil]) {
      if (s.wait > 0) {
        if (--s.wait === 0) SL.world.emit(world, 'lavaMove');
      } else if (s.h !== s.goal) s.h += Math.max(-LAVA.rate, Math.min(LAVA.rate, s.goal - s.h));
    }
    warm(world);
    burn(world);
  }

  SL.lava = { LAVA, GLOW, MIN_WAY, active, level, surface, covers, surge, reset, beside, heat, burn, tick };
})(globalThis.SL || (globalThis.SL = {}));

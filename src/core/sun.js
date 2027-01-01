// Sun and shade on Solm: the heat of the ship, the patches of shade and the sunbeams.
// Heat never harms: an overheated ship only fires and charges at half its pace until it
// has cooled. Only a lit sunbeam harms, and never a ship that is in shade.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;

  // Heat runs from 0 to 1; the rates are per step.
  const HEAT = Object.freeze({
    rise: 1 / (60 * 22), cool: 1 / (60 * 3.5), vent: 1 / (60 * 14), ready: 0.4
  });
  const BEAM = Object.freeze({ warn: 100, on: 36, half: 9, reach: 1500, lock: 60, bite: 6 });

  const active = world => !!(world.level && world.level.data.def.sun);

  // A patch of shade: x is its middle, y its top and h how far down it reaches.
  // opts: worldX (stands on the ground and scrolls with it) or vx (drifts by itself).
  function shade(world, props) {
    const s = Object.assign({ kind: 'tent', x: C.width, y: C.play.top, w: 160, h: 200 }, props);
    // What stands on the ground casts its shade all the way down to it.
    if (s.worldX !== undefined) s.h = Math.max(s.h, C.play.bottom - s.y);
    world.shades.push(s);
    return s;
  }

  // Shade carried by something: it is there as long as its owner holds it each step.
  function hold(world, key, props) {
    let s = world.shades.find(o => o.key === key);
    if (!s) s = shade(world, { key });
    Object.assign(s, props);
    s.held = 2;
    return s;
  }

  function inShade(world, x, y) {
    return world.shades.some(s => Math.abs(x - s.x) < s.w / 2 && y >= s.y && y <= s.y + s.h);
  }

  // opts: x, y, angle, warn, on, friendly (turned against the enemy), owner (an enemy's
  // id), dx, dy (where on the owner it starts), part (the id of a part of the boss that
  // sends it), track (aims at the ship, then at the point where the ship was at the lock).
  function beam(world, opts) {
    const b = Object.assign({ t: 0, warn: BEAM.warn, on: BEAM.on, half: BEAM.half, angle: Math.PI, friendly: false }, opts);
    if (b.track) {
      b.aim = { x: world.ship.x, y: world.ship.y };
      b.angle = Math.atan2(b.aim.y - b.y, b.aim.x - b.x);
    }
    world.beams.push(b);
    if (!b.friendly) W().emit(world, 'telegraph', { x: b.x, y: b.y });
    return b;
  }

  // How far a point is from the ray of a beam.
  function off(b, x, y) {
    const dx = x - b.x, dy = y - b.y, c = Math.cos(b.angle), s = Math.sin(b.angle);
    const along = dx * c + dy * s;
    return along < 0 || along > BEAM.reach ? Infinity : Math.abs(dy * c - dx * s);
  }

  const lit = (b, ahead) => b.t + (ahead || 0) >= b.warn && b.t + (ahead || 0) < b.warn + b.on;

  // For the autopilot: would a ship at (x, y) be in a beam `ahead` steps from now?
  function threatens(world, x, y, ahead) {
    return world.beams.some(b => !b.friendly && b.t + ahead >= b.warn - 30 && b.t + ahead < b.warn + b.on &&
      off(b, x, y) < b.half + 16) && !inShade(world, x, y);
  }

  // A beam turned against the enemy bites what it crosses.
  function burn(world, b) {
    for (const e of world.enemies) {
      const def = SL.enemies.types[e.type];
      if (e.dead || def.harmless || def.ghost || !W().onScreen(e)) continue;
      const spot = def.aimPoints && def.title ? def.aimPoints(e)[0] : e;
      if (off(b, spot.x, spot.y) < b.half + Math.min(e.w, e.h) / 2) {
        W().damage(world, e, def.title ? 2 : 1, { kind: 'sunbeam', x: spot.x, y: spot.y, vx: 0 });
      }
    }
    if (world.boss) {
      const boss = W().bossOf(world);
      for (const p of boss.targets(world)) {
        if (off(b, p.x, p.y) < b.half + p.h / 2) {
          boss.burn(world, p, 2);
          break;
        }
      }
    }
  }

  function updateBeams(world) {
    for (const b of world.beams) {
      b.t++;
      if (b.owner !== undefined) {
        const e = world.enemies.find(o => o.id === b.owner);
        if (!e || e.dead) {
          b.gone = true;
          continue;
        }
        b.x = e.x + (b.dx || 0);
        b.y = e.y + (b.dy || 0);
      }
      if (b.part !== undefined) {
        const p = world.boss && world.boss.parts.find(o => o.id === b.part);
        if (!p || p.hp <= 0) {
          b.gone = true;
          continue;
        }
        b.x = p.x;
        b.y = p.y;
      }
      // It follows the ship for a moment; then the point it aims at holds still for a full
      // second. The line still starts at the gun, wherever that goes.
      if (b.track) {
        if (b.t < b.warn - BEAM.lock) b.aim = { x: world.ship.x, y: world.ship.y };
        b.angle = Math.atan2(b.aim.y - b.y, b.aim.x - b.x);
      }
      if (b.t === b.warn && !b.friendly) W().emit(world, 'sunbeam', { x: b.x, y: b.y });
      if (!lit(b)) continue;
      if (b.friendly) {
        if (b.t % BEAM.bite === 0) burn(world, b);
      } else if (world.ship.alive && off(b, world.ship.x, world.ship.y) < b.half + C.ship.hitH / 2 &&
        !inShade(world, world.ship.x, world.ship.y)) W().hurtShip(world, 'sunbeam');
    }
    W().compact(world.beams, b => !b.gone && b.t < b.warn + b.on);
  }

  function updateShades(world) {
    for (const s of world.shades) {
      if (s.worldX !== undefined) s.x = s.worldX - world.scrollX + (s.push || 0);
      else if (s.vx) s.x += s.vx;
      if (s.held !== undefined) s.held--;
    }
    W().compact(world.shades, s => (s.held === undefined || s.held > 0) && s.x + s.w / 2 > -20 && s.w > 6);
  }

  function updateHeat(world) {
    const ship = world.ship;
    if (!ship.alive) return;
    const shaded = inShade(world, ship.x, ship.y);
    world.shaded = shaded;
    if (shaded) world.heat -= HEAT.cool;
    // The overheated ship lets heat out, so that it always passes.
    else world.heat += world.overheated ? -HEAT.vent : HEAT.rise;
    world.heat = W().clamp(world.heat, 0, 1);
    if (!world.overheated && world.heat >= 1) {
      world.overheated = true;
      W().emit(world, 'overheat', { x: ship.x, y: ship.y });
    } else if (world.overheated && world.heat <= HEAT.ready) {
      world.overheated = false;
      W().emit(world, 'cooled', { x: ship.x, y: ship.y });
    }
  }

  function update(world) {
    if (!active(world)) return;
    updateShades(world);
    updateHeat(world);
    updateBeams(world);
  }

  function reset(world) {
    world.heat = 0;
    world.overheated = world.shaded = false;
    world.shades = [];
    world.beams = [];
  }

  SL.sun = { HEAT, BEAM, active, shade, hold, inShade, beam, off, lit, threatens, update, reset };
})(globalThis.SL || (globalThis.SL = {}));

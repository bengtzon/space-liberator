// The wind of Windfall. Bellows and fans blow in clear streams, in a rhythm: they rest,
// they fill (the warning), and they blow. The wind carries the ship, whatever flies freely
// and the enemies' shots; your own shots fly straight. Shots that are blown back turn
// harmless and hurt the enemy instead. The wind never pushes the ship into anything.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  // push: pixels per step, half the ship's basic speed. fill: the warning, 1.7 s.
  const WIND = Object.freeze({ push: 2.4, rest: 170, fill: 100, blow: 200, reversed: 300, hits: 3, suck: 1.8, keep: 96, margin: 78 });
  const TURNED = Object.freeze({ speed: 6, damage: 3 });
  const FULL = Object.freeze([C.play.top, C.play.bottom]);

  const W = () => SL.world;
  const active = world => !!(world.level && world.level.data.def.wind);

  // Where an entity's stream lies and which way it goes. Vertical streams run over the
  // whole height; horizontal ones over the width, or up to the drone that blows them.
  function zone(e) {
    const g = e.gale, sign = g.reversed > 0 ? -1 : 1;
    const push = g.push || WIND.push;
    if (g.y) return { x0: e.x - g.half, x1: e.x + g.half, y0: FULL[0], y1: FULL[1], x: 0, y: g.y * sign * push, turns: false };
    const x = g.x * sign;
    // A stream towards the enemy turns their shots: it is blowing from behind the ship.
    return { x0: 0, x1: g.short ? e.x : C.width, y0: e.y - g.half, y1: e.y + g.half, x: x * push, y: 0, turns: x > 0 };
  }

  // One step of a bellows' rhythm. Returns 'rest', 'fill' or 'blow'.
  function beat(world, e) {
    const g = e.gale;
    const rest = g.rest === undefined ? WIND.rest : g.rest;
    // The other way lasts for a while of blowing; turning back is warned of as well.
    if (g.reversed > 0 && g.phase !== 'fill' && --g.reversed === 0 && g.phase === 'blow') g.clock = rest;
    if (g.hits > 0 && world.playTime % 90 === 0) g.hits--;
    // The rhythm starts only once the bellows is seen, so that its warning is too.
    if (e.x > C.width - 30 || e.x < -40) return (g.phase = 'rest');
    const t = g.clock++ % (rest + WIND.fill + WIND.blow);
    const phase = t < rest ? 'rest' : t < rest + WIND.fill ? 'fill' : 'blow';
    g.left = phase === 'fill' ? rest + WIND.fill - t : 0;
    if (phase !== g.phase && phase !== 'rest') {
      const z = zone(e);
      W().emit(world, phase === 'fill' ? 'intake' : 'gust', { x: e.x, y: e.y, dx: Math.sign(z.x), dy: Math.sign(z.y) });
    }
    return (g.phase = phase);
  }

  // A shot at the nozzle. A few of them turn the bellows round for a while.
  function nozzle(world, e) {
    const g = e.gale;
    if (g.reversed > 0) return;
    g.hits = (g.hits || 0) + 1;
    if (g.hits < WIND.hits) return;
    g.hits = 0;
    g.reversed = WIND.reversed;
    // A wind on its way or blowing fills anew, so that the other way is warned of.
    if (g.phase !== 'rest') {
      g.clock = g.rest === undefined ? WIND.rest : g.rest;
      g.phase = 'rest';
    }
    W().emit(world, 'reverse', { x: e.x, y: e.y });
  }

  // The wind at a place: pixels per step, and whether it turns shots round.
  function at(world, x, y) {
    let vx = 0, vy = 0, turns = false;
    for (const z of world.streams || []) {
      if (z.radial) {
        const dx = z.cx - x, dy = z.cy - y, d = Math.hypot(dx, dy);
        // Suction stops short of the pump: it never drags anything onto it.
        if (d > z.r || d < WIND.keep) continue;
        vx += dx / d * z.push;
        // Nor into the height the pump stands at, where it would roll into what waits.
        if (Math.abs(dy) >= WIND.keep) vy += dy / d * z.push;
      } else if (x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1) {
        vx += z.x;
        vy += z.y;
        if (z.turns) turns = true;
      }
    }
    const limit = v => Math.max(-WIND.push, Math.min(WIND.push, v));
    return { x: limit(vx), y: limit(vy), turns };
  }

  // Would the ship be in something here, now or as the level moves on?
  function blocked(world, x, y) {
    if (!world.level) return false;
    const w = C.ship.hitW + 14, h = C.ship.hitH + 14;
    if (SL.level.solid(world, x, y, w, h) || SL.level.solid(world, x + 10, y, w, h)) return true;
    return world.enemies.some(e => !e.dead && SL.enemies.types[e.type].sturdy && !SL.enemies.types[e.type].harmless &&
      Math.abs(e.x - x) < e.w / 2 + 10 && Math.abs(e.y - y) < e.h / 2 + 8);
  }

  // Up or down the wind stops well short of the ground and the balloons that are on their
  // way, so that a ship left alone is not set down where they will run into it.
  // way: 1 downwards, -1 upwards. Only what lies that way counts: wind away from the
  // ground always lifts.
  function ahead(world, x, y, way) {
    if (!world.level) return false;
    const middle = y + way * WIND.margin / 2;
    for (let dx = 40; dx <= 280; dx += 40) if (SL.level.solid(world, x + dx, middle, 40, WIND.margin)) return true;
    // Nor into the row of a pump or a tap that is rolling closer, from where it was not in it.
    const from = world.ship.y;
    if (world.enemies.some(e => !e.dead && e.worldX !== undefined && !SL.enemies.types[e.type].harmless &&
      SL.enemies.types[e.type].sturdy && e.x > x && e.x < x + 420 &&
      Math.abs(e.y - y) < e.h / 2 + WIND.margin && Math.abs(e.y - y) < Math.abs(e.y - from))) return true;
    return SL.level.solid(world, x, middle, 20, WIND.margin);
  }

  // Carries the ship. Called after it has steered.
  function carryShip(world, maxX) {
    if (!world.streams.length) return;
    const ship = world.ship, v = at(world, ship.x, ship.y);
    if (v.x) {
      const x = W().clamp(ship.x + v.x, C.ship.halfW, maxX);
      if (!blocked(world, x, ship.y)) ship.x = x;
    }
    if (v.y) {
      const y = W().clamp(ship.y + v.y, C.play.top + C.ship.halfH, C.play.bottom - C.ship.halfH);
      if (!blocked(world, ship.x, y) && !ahead(world, ship.x, y, Math.sign(v.y))) ship.y = y;
    }
  }

  // Carries what flies freely. Machines that are fixed or heavy stay where they are.
  function carryEnemies(world) {
    if (!world.streams.length) return;
    for (const e of world.enemies) {
      const def = SL.enemies.types[e.type];
      if (e.dead || e.worldX !== undefined || e.gale || def.title || def.heavy) continue;
      const v = at(world, e.x, e.y);
      if (!v.x && !v.y) {
        e.carried = false;
        continue;
      }
      const sail = def.sail || 1;
      e.carried = true;
      e.x += v.x * sail;
      const dy = W().clamp(e.y + v.y * sail, C.play.top + e.h / 2, C.play.bottom - e.h / 2) - e.y;
      e.y += dy;
      if (e.baseY !== undefined) e.baseY += dy;
    }
  }

  // A shot in the wind drifts with it; blown back it turns and is no danger any more.
  function carryBullet(world, b) {
    if (b.turned) return;
    const v = at(world, b.x, b.y);
    if (v.turns && v.x > 0) {
      b.turned = true;
      b.vx = Math.max(TURNED.speed, Math.abs(b.vx));
      b.vy *= 0.3;
      b.ay = 0;
      W().emit(world, 'turned', { x: b.x, y: b.y });
      return;
    }
    b.x += v.x;
    b.y += v.y;
  }

  // Turned shots strike whatever stands in their way.
  function strike(world) {
    for (const b of world.bullets) {
      if (!b.turned || b.dead) continue;
      const foe = world.enemies.find(e => !e.dead && !SL.enemies.types[e.type].ghost && !SL.enemies.types[e.type].harmless &&
        W().onScreen(e) && W().overlap(b.x - b.vx / 2, b.y, Math.abs(b.vx) + 8, 8, e.x, e.y, e.w, e.h));
      if (foe) {
        b.dead = true;
        W().damage(world, foe, TURNED.damage, { kind: 'gust', x: b.x, y: b.y, vx: b.vx });
      } else if (world.boss) {
        const shot = { kind: 'gust', x: b.x, y: b.y, vx: b.vx, damage: TURNED.damage, pierce: false, hit: [] };
        W().bossOf(world).hitBy(world, shot, b.x, b.y, 10, 10);
        if (shot.dead || shot.hit.length) b.dead = true;
      }
    }
  }

  // Once per step: the bellows keep their rhythm, and the streams of this step are listed.
  function tick(world) {
    const streams = world.streams;
    streams.length = 0;
    if (!active(world)) return;
    for (const e of world.enemies) {
      if (e.dead) continue;
      if (e.gale && beat(world, e) === 'blow') streams.push(zone(e));
      if (e.suck) streams.push({ radial: true, cx: e.x, cy: e.y, r: e.suck, push: WIND.suck });
    }
    // The breathing of a boss.
    const b = world.boss;
    if (b && b.breath && !b.dying) {
      const blows = b.breath;
      streams.push({ x0: 0, x1: C.width, y0: FULL[0], y1: FULL[1], x: blows.x, y: 0, turns: blows.turns });
    }
    carryEnemies(world);
  }

  SL.wind = { WIND, TURNED, active, zone, beat, nozzle, at, blocked, carryShip, carryBullet, strike, tick };
})(globalThis.SL || (globalThis.SL = {}));

// The weather of Orune: wind gusts that push the ship and lightning that strikes a
// column of sky. Both are announced well before they happen.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const WIND_WARN = 70;
  const BOLT = Object.freeze({ warn: 85, strike: 12, half: 21 });

  function state(world) {
    if (!world.hazards) world.hazards = { bolts: [], gust: null };
    return world.hazards;
  }

  // push > 0 blows downwards, < 0 upwards.
  function wind(world, push, seconds) {
    state(world).gust = { push, warn: WIND_WARN, left: Math.round(seconds * 60) };
    W().emit(world, 'wind', { push });
  }

  // A current under the sea: carries the ship along (x, y per step) after a warning.
  function current(world, x, y, seconds) {
    state(world).stream = { x, y, warn: WIND_WARN, left: Math.round(seconds * 60) };
    W().emit(world, 'wind', { push: y || x });
  }

  // Strikes where the ship is now (plus dx), after a warning.
  function lightning(world, dx) {
    const x = W().clamp(world.ship.x + (dx || 0), 40, C.width - 60);
    state(world).bolts.push({ x, t: 0 });
    W().emit(world, 'boltWarning', { x });
  }

  function update(world) {
    const h = world.hazards;
    if (!h) return;
    world.wind = 0;
    world.current = 0;
    const s = h.stream;
    if (s) {
      if (s.warn > 0) s.warn--;
      else if (--s.left >= 0) {
        world.wind = s.y;
        world.current = s.x;
      } else h.stream = null;
    }
    if (h.gust) {
      if (h.gust.warn > 0) h.gust.warn--;
      else if (--h.gust.left >= 0) world.wind = h.gust.push;
      else h.gust = null;
    }
    for (const b of h.bolts) {
      b.t++;
      if (b.t === BOLT.warn) W().emit(world, 'bolt', { x: b.x });
    }
    W().compact(h.bolts, b => b.t < BOLT.warn + BOLT.strike);
  }

  function touches(world, x) {
    return world.hazards.bolts.some(b => b.t >= BOLT.warn && Math.abs(x - b.x) < BOLT.half) ? 'lightning' : null;
  }

  function threatens(world, x, ahead) {
    return world.hazards.bolts.some(b => Math.abs(x - b.x) < BOLT.half + 14 &&
      b.t + ahead >= BOLT.warn - 30 &&b.t + ahead < BOLT.warn + BOLT.strike);
  }

  SL.hazards = { wind, current, lightning, update, touches, threatens, BOLT, WIND_WARN };
})(globalThis.SL || (globalThis.SL = {}));

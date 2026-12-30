// The machines of Horol, and the stopping of them. Presses and belts are pure functions of
// the machine clock, which stands still while a clockwork holds it. The ship, the enemies
// and the shots go by the ordinary clock. Cogs and gates are the crates and gates of
// level.js, read on the same machine clock.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;

  const FREEZE = 480;        // how long a clockwork holds the machines
  const WARN = 90;           // the last steps of it blink and tick
  // A press: rest, twitch as a warning, slam, stay out, draw back.
  const PRESS = Object.freeze({ cycle: 290, rest: 160, warn: 50, slam: 16, hold: 36, stub: 26, w: 72 });
  const PARCEL = Object.freeze({ w: 52, h: 40 });

  // The time the machines go by, `ahead` steps from now.
  const clock = (world, ahead) => world.playTime - (world.stopped || 0) + Math.max(0, (ahead || 0) - (world.freeze || 0));

  const frozen = world => world.freeze > 0;
  // Stopped, but about to start again.
  const starting = world => world.freeze > 0 && world.freeze <= WARN;

  // Where a press is in its round: { depth, warning, slamming }.
  function pressState(p, time) {
    const t = ((time + p.offset) % PRESS.cycle + PRESS.cycle) % PRESS.cycle;
    const out = p.reach - PRESS.stub;
    let k = 0;
    const slamAt = PRESS.rest + PRESS.warn, holdAt = slamAt + PRESS.slam, backAt = holdAt + PRESS.hold;
    if (t >= backAt) k = 1 - (t - backAt) / (PRESS.cycle - backAt);
    else if (t >= holdAt) k = 1;
    else if (t >= slamAt) k = (t - slamAt) / PRESS.slam;
    return { depth: PRESS.stub + out * k, warning: t >= PRESS.rest && t < slamAt, slamming: t >= slamAt && t < holdAt };
  }

  // Should a press show that it is about to strike? In its own warning, or, when it would
  // strike soon after a stop ends, already through the last steps of the stop.
  function striking(world, p) {
    const time = clock(world), state = pressState(p, time);
    if (!frozen(world)) return state.warning;
    return starting(world) && (state.warning || state.slamming || pressState(p, time + PRESS.warn).slamming);
  }

  // The press as a box, in level pixels across and screen pixels down.
  function pressBox(data, p, time) {
    const mid = p.x + p.w / 2, depth = pressState(p, time).depth;
    if (p.side > 0) {
      const base = C.play.bottom - SL.level.floorAt(mid, data);
      return { left: p.x, right: p.x + p.w, top: base - depth, bottom: base };
    }
    const base = C.play.top + SL.level.ceilAt(mid, data);
    return { left: p.x, right: p.x + p.w, top: base, bottom: base + depth };
  }


  // The parcels riding on a belt: they enter at its far end and leave at the near one.
  function parcels(b, time) {
    const out = [];
    for (let k = 0; k * b.gap < b.w; k++) {
      const gone = (time * b.speed + k * b.gap) % b.w;
      const x = b.x + b.w - gone;
      out.push({ left: x - PARCEL.w / 2, right: x + PARCEL.w / 2, top: b.y - PARCEL.h / 2, bottom: b.y + PARCEL.h / 2 });
    }
    return out;
  }

  // The weight of a pendulum, and where its rod hangs from.
  function bob(data, p, time) {
    const a = p.amp * Math.sin((time + p.offset) / p.period * Math.PI * 2);
    const top = C.play.top + SL.level.ceilAt(p.x, data);
    const x = p.x + Math.sin(a) * p.len, y = top + Math.cos(a) * p.len;
    return { x, y, top, left: x - 32, right: x + 32, bottom: y + 32, box: true };
  }

  const meets = (box, left, right, top, bottom) => right > box.left && left < box.right && bottom > box.top && top < box.bottom;

  // Is the box (level pixels across, screen pixels down) against a press or a parcel?
  function blocks(data, left, right, top, bottom, time) {
    for (const p of data.presses) {
      if (right < p.x || left > p.x + p.w) continue;
      if (meets(pressBox(data, p, time), left, right, top, bottom)) return true;
    }
    for (const b of data.belts) {
      if (right < b.x - PARCEL.w || left > b.x + b.w + PARCEL.w) continue;
      for (const parcel of parcels(b, time)) if (meets(parcel, left, right, top, bottom)) return true;
    }
    for (const p of data.swings) {
      if (right < p.x - p.len - 32 || left > p.x + p.len + 32) continue;
      const w = bob(data, p, time);
      if (right > w.left && left < w.right && bottom > w.y - 32 && top < w.bottom) return true;
    }
    return false;
  }

  // Holds the machines. Returns false while they are already held.
  function stop(world) {
    if (world.freeze > 0) return false;
    world.freeze = FREEZE;
    SL.world.emit(world, 'timeStop', { steps: FREEZE });
    return true;
  }

  // Lets the machines go again at once, or with the warning still to come.
  function release(world, steps) {
    if (world.freeze > (steps || 0)) world.freeze = steps || 0;
    if (!world.freeze) SL.world.emit(world, 'timeStart');
  }

  // Once per step of a level.
  function tick(world) {
    if (!(world.freeze > 0)) return;
    world.freeze--;
    world.stopped++;
    if (!world.freeze) SL.world.emit(world, 'timeStart');
    else if (world.freeze <= WARN && world.freeze % 30 === 0) SL.world.emit(world, 'timeWarn');
  }

  // Running machines crush what gets in their way.
  function crush(world) {
    const data = world.level.data;
    if (world.freeze > 0 || !data.def.machines) return;
    for (const e of world.enemies) {
      const def = SL.enemies.types[e.type];
      if (e.dead || def.sturdy || def.harmless || def.ghost || def.machine || !SL.world.onScreen(e)) continue;
      if (SL.level.moving(world, e.x, e.y, e.w * 0.6, e.h * 0.6)) {
        world.stats.crushed = (world.stats.crushed || 0) + 1;
        SL.world.destroy(world, e, true);
      }
    }
  }

  SL.clockwork = { FREEZE, WARN, PRESS, PARCEL, clock, frozen, starting, pressState, striking, pressBox, parcels, bob, blocks, stop, release, tick, crush };
})(globalThis.SL || (globalThis.SL = {}));

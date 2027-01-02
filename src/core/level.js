// The level engine. A mission is data: parts with their corridor shapes, and a script of
// enemies, obstacles, items and radio lines. The level of a mission is the same in every
// game. Positions are in scroll pixels: screen x = level x - world.scrollX.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const COLUMN = 32;
  const SCREEN_COLUMNS = Math.ceil(C.width / COLUMN) + 1;
  const GATE = Object.freeze({ w: 32, open: 90, closing: 60, closed: 60, opening: 60, minGap: 84 });
  const GATE_PERIOD = GATE.open + GATE.closing + GATE.closed + GATE.opening;
  const FALL = Object.freeze({ warn: 80, gravity: 0.22, maxSpeed: 9 });
  const MID = (C.play.top + C.play.bottom) / 2;
  const NUDGE_AFTER = 60 * 20, NUDGE_AGAIN = 60 * 30;

  const missions = SL.missions || (SL.missions = []);   // definitions, in order
  const compiled = [];

  const step = d => (d > 24 ? 24 : d < -24 ? -24 : d);

  function buildTerrain(data) {
    const def = data.def;
    const columns = Math.ceil((data.BOSS_X + C.width * 2) / COLUMN);
    const floor = new Array(columns).fill(0), ceil = new Array(columns).fill(0);
    const rng = SL.createRng(def.seed);
    let f = 0, c = 0, goalF = 0, goalC = 0, hold = 0;
    for (let i = 0; i < columns; i++) {
      const x = i * COLUMN;
      let section = 0;
      for (let s = 0; s < data.sections.length; s++) if (x >= data.sections[s].start + C.width) section = s;
      const shape = data.sections[section].shape;
      // Each part opens gently, so that a restart there begins in open space.
      const calm = section > 0 && x < data.sections[section].start + C.width + 300;
      if (--hold <= 0) {
        hold = 2 + Math.floor(rng() * (shape && shape.blocky ? 3 : 6));
        const pick = (low, high) => low + Math.floor(rng() * ((high - low) / 8 + 1)) * 8;
        if (!shape) goalF = goalC = 0;
        else {
          goalF = !shape.floor ? 0 : calm ? shape.floor[0] : pick(shape.floor[0], shape.floor[1]);
          goalC = !shape.ceil ? 0 : calm ? shape.ceil[0] : pick(shape.ceil[0], shape.ceil[1]);
        }
      }
      // Room for the mid boss, and for the boss.
      if (data.MID_X && x >= data.MID_X - 64 && x < data.MID_X + C.width + 160) {
        goalF = goalF ? 48 : 0;
        goalC = goalC ? 48 : 0;
      }
      if (x >= data.BOSS_X - 64) {
        goalF = def.arena[0];
        goalC = def.arena[1];
      }
      // Jagged skylines may change at once; other ground changes a block or so at a time.
      f += shape && shape.blocky ? Math.max(-64, Math.min(64, goalF - f)) : step(goalF - f);
      c += step(goalC - c);
      floor[i] = f;
      ceil[i] = c;
    }
    return { floor, ceil };
  }

  // Missions are written for the design field; these fit them to the real one.
  const D = C.design;
  const STRETCH = (C.play.bottom - C.play.top) / (D.bottom - D.top);
  const WIDEN = C.width / D.width;
  const fitY = y => (y === undefined ? undefined : C.play.top + (y - D.top) * STRETCH);
  const fitShape = shape => shape && Object.assign({}, shape, {
    floor: shape.floor && shape.floor.map(h => Math.round(h * D.corridor / 8) * 8),
    ceil: shape.ceil && shape.ceil.map(h => Math.round(h * D.corridor / 8) * 8)
  });

  // The calls a mission uses to write its script.
  function writer(data, terrain) {
    const at = (s, seconds) => Math.round(data.sections[s].start + seconds * 60 * data.sections[s].speed);
    const event = (s, t, run) => data.script.push({ x: at(s, t), run });
    const spawnAt = (w, type, y, extra) => SL.world.spawn(w, type, Object.assign({
      y: freeY(w, C.width + 40, fitY(y), 24)
    }, extra));
    // Puts something on the floor (side 1) or ceiling (side -1), just outside the screen.
    function fixed(type, s, t, side, lift, extra) {
      const x = at(s, t) + C.width + 30;
      const col = Math.floor(x / COLUMN);
      const heights = side > 0 ? terrain.floor : terrain.ceil;
      // Level with the column before, then let the ground after it ease back.
      const h = heights[col - 2];
      heights[col - 1] = heights[col] = heights[col + 1] = h;
      for (let k = col + 2; k < heights.length && Math.abs(heights[k] - heights[k - 1]) > 24; k++) {
        heights[k] = heights[k - 1] + step(heights[k] - heights[k - 1]);
      }
      const y = side > 0 ? C.play.bottom - h - lift : C.play.top + h + lift;
      event(s, t, w => {
        // What has been destroyed for good, like a transmitter, stays gone.
        if (extra && extra.key && w.rescued[extra.key]) return;
        SL.world.spawn(w, type, Object.assign({ x: x - w.scrollX, y, worldX: x, side }, extra));
      });
    }
    return {
      at, event, fixed, y: fitY,
      wave: (s, t, opts) => event(s, t, w => SL.enemies.queueWave(w, Object.assign({}, opts, {
        y: fitY(opts.y), amp: opts.amp === undefined ? undefined : opts.amp * STRETCH
      }))),
      enemy: (s, t, type, y, extra) => event(s, t, w => { spawnAt(w, type, y, extra); }),
      // `only` fixes what the dropped item gives, so that it does not change kind.
      carrier: (s, t, drop, y, only) => event(s, t, w => {
        spawnAt(w, 'carrier', y || (D.top + D.bottom) / 2, only ? { drop, dropExtra: { fixed: only } } : { drop });
      }),
      raider: (s, t) => event(s, t, w => SL.enemies.queueRaider(w, w.ship.y)),
      hint: (s, t, text) => event(s, t, w => SL.world.emit(w, 'hint', { text })),
      // `talk` lists where lines are said, so that their recordings can be loaded ahead.
      radio: (s, t, line) => {
        data.talk.push({ x: at(s, t), line });
        event(s, t, w => SL.world.emit(w, 'radio', { line }));
      },
      // A message that stops the game, placed in quiet moments.
      brief: (s, t, id) => {
        data.talk.push({ x: at(s, t), brief: id });
        event(s, t, w => SL.world.brief(w, id));
      },
      warning: (s, t, text, steps) => event(s, t, w => SL.world.emit(w, 'warning', { text, steps })),
      turret: (s, t, side) => fixed('turret', s, t, side, 8),
      midboss: (s, t, type, name, y) => event(s, t, w => {
        if (w.midDown) return;
        SL.world.emit(w, 'warning', { text: name, steps: 160 });
        SL.world.spawn(w, type, { x: C.width + 120, y: fitY(y) || MID });
      }),
      // Crates move up and down; there is always a way past.
      crate: (s, t, y, amp, period) => data.crates.push({ x: at(s, t) + C.width + 30, y: fitY(y), amp: amp * STRETCH, period, w: 64, h: 52 }),
      gate: (s, t, offset) => data.gates.push({ x: at(s, t) + C.width + 30, w: GATE.w, offset: offset || 0 }),
      // A press that slams out of the floor (side 1) or the ceiling (-1), `reach` pixels.
      press: (s, t, side, reach, offset) => data.presses.push(
        { x: at(s, t) + C.width + 30, w: SL.clockwork.PRESS.w, side, reach: Math.round((reach || 300) * 0.85), offset: offset || 0 }),
      // A belt `width` long whose parcels ride towards the ship at height y.
      belt: (s, t, y, width, speed, gap) => {
        const each = gap || 260;
        data.belts.push({ x: at(s, t) + C.width + 30, w: Math.max(1, Math.round(width / each)) * each, y: fitY(y), speed: (speed || 1.2) * 0.8, gap: each });
      },
      // A great weight swinging from the ceiling on a rod `len` long.
      pendulum: (s, t, len, period, offset) => data.swings.push(
        { x: at(s, t) + C.width + 30, len: len || 300, amp: 1, period: period || 220, offset: offset || 0 }),
      // The dial on a stand that stops the machines when it is shot.
      clockwork: (s, t, side, lift) => fixed('clockwork', s, t, side || 1, lift || 120),
      // A block that shakes, then falls. x is where it hangs, y its centre.
      fall: (s, t, y, w, h) => data.falls.push({ x: at(s, t) + C.width + 30, y: fitY(y), w: w || 64, h: h || 48 }),
      wind: (s, t, push, seconds) => event(s, t, w => SL.hazards.wind(w, push, seconds)),
      lightning: (s, t, dx) => event(s, t, w => SL.hazards.lightning(w, dx)),
      // A bellows of Windfall on a deck (side 1) or under a balloon (-1).
      bellows: (s, t, side, opts) => fixed('bellows', s, t, side, 46, opts),
      // A great fan that blows along a band at height y: dir -1 towards the ship, 1 behind it.
      fan: (s, t, y, dir, opts) => event(s, t, w => { SL.enemies.gale(w, fitY(y), dir, opts); }),
      // The lava of Cindra goes to a new level: h from the bottom (side 1) or top (-1).
      lava: (s, t, h, side) => {
        data.surges.push({ x: at(s, t), h, side: side || 1 });
        event(s, t, w => SL.lava.surge(w, side || 1, h));
      },
      // Shade that stands on the ground and comes into view: a dune or a great tent.
      // y is its top and h how far down it reaches.
      // `ahead` brings it that far into view already, for the start of a mission.
      shade: (s, t, kind, y, width, h, ahead) => {
        const x = at(s, t) + C.width + 30 + width / 2 - (ahead || 0);
        event(s, t, w => SL.sun.shade(w, { kind, y: fitY(y), w: width, h: h * STRETCH, worldX: x, x: x - w.scrollX }));
      },
      // A great ship passing overhead, with its shadow.
      barge: (s, t, width) => event(s, t, w => SL.sun.shade(w,
        { kind: 'barge', y: C.play.top + 44, w: width, h: C.play.bottom - C.play.top - 44, x: C.width + width / 2, vx: -1.1 }))
    };
  }

  function compile(index) {
    if (compiled[index]) return compiled[index];
    const def = missions[index];
    const data = { def, index, sections: [], script: [], talk: [], crates: [], gates: [], falls: [], presses: [], belts: [], swings: [], surges: [] };
    let total = 0;
    for (const s of def.sections) {
      const speed = s.speed * WIDEN;
      data.sections.push(Object.assign({}, s, { start: Math.round(total), speed, shape: fitShape(s.shape) }));
      total += s.seconds * 60 * speed;
    }
    data.BOSS_X = Math.round(total);
    data.MID_X = def.mid ? Math.round(data.sections[def.mid[0]].start + def.mid[1] * 60 * data.sections[def.mid[0]].speed) : 0;
    data.terrain = buildTerrain(data);
    def.build(writer(data, data.terrain), data);
    data.script.sort((a, b) => a.x - b.x);
    data.talk.sort((a, b) => a.x - b.x);
    data.surges.sort((a, b) => a.x - b.x);
    // The columns that a crate, a gate or a falling block ever covers.
    data.busy = [];
    const swung = data.swings.map(p => ({ x: p.x - p.len, w: p.len * 2 }));
    for (const o of [].concat(data.crates, data.gates, data.falls, data.presses, data.belts, swung)) {
      // A parcel sticks out half its width past the ends of its belt.
      const reach = SL.clockwork.PARCEL.w;
      for (let i = Math.floor((o.x - reach) / COLUMN); i <= Math.floor((o.x + o.w + reach) / COLUMN); i++) data.busy[i] = true;
    }
    compiled[index] = data;
    return data;
  }

  // ---- questions about a level -------------------------------------------
  // Without an argument they are about the first mission.

  function floorAt(x, data) {
    return (data || compile(0)).terrain.floor[Math.floor(x / COLUMN)] || 0;
  }
  function ceilAt(x, data) {
    return (data || compile(0)).terrain.ceil[Math.floor(x / COLUMN)] || 0;
  }

  function sectionAt(scrollX, data) {
    const sections = (data || compile(0)).sections;
    let n = 0;
    for (let i = 1; i < sections.length; i++) if (scrollX >= sections[i].start) n = i;
    return n;
  }

  function cratePlace(crateDef, time) {
    return crateDef.y + Math.sin(time / crateDef.period * Math.PI * 2) * crateDef.amp;
  }

  // 0 fully open .. 1 as closed as it gets.
  function gateClosing(g, time) {
    let t = (time + g.offset) % GATE_PERIOD;
    if (t < GATE.open) return 0;
    t -= GATE.open;
    if (t < GATE.closing) return t / GATE.closing;
    t -= GATE.closing;
    if (t < GATE.closed) return 1;
    return 1 - (t - GATE.closed) / GATE.opening;
  }

  // The two bars of a gate as { top, bottom } edges of the gap.
  function gateGap(g, time, data) {
    const mid = g.x + g.w / 2;
    const c = C.play.top + ceilAt(mid, data), f = C.play.bottom - floorAt(mid, data);
    const centre = (c + f) / 2, half = (f - c) / 2;
    const gap = half - (half - GATE.minGap / 2) * gateClosing(g, time);
    return { top: centre - gap, bottom: centre + gap, ceiling: c, floor: f };
  }

  // Where a falling block is: `age` steps after it began to shake (undefined: not yet).
  function fallPlace(world, block, age) {
    const data = world.level.data;
    if (age === undefined || age <= FALL.warn) return block.y;
    const t = age - FALL.warn;
    const full = Math.ceil(FALL.maxSpeed / FALL.gravity);
    const d = t < full ? FALL.gravity * t * t / 2 : FALL.gravity * full * full / 2 + FALL.maxSpeed * (t - full);
    const ground = C.play.bottom - floorAt(block.x + block.w / 2, data) - block.h / 2;
    return Math.min(ground, block.y + d);
  }

  // Is the box (centre x, y in screen pixels) inside anything solid, `ahead` steps from now?
  function solid(world, x, y, w, h, ahead, groundOnly) {
    const data = world.level.data;
    const scroll = world.scrollX + (ahead ? speed(world) * ahead : 0);
    const time = SL.clockwork.clock(world, ahead);
    const left = x + scroll - w / 2, right = x + scroll + w / 2;
    const top = y - h / 2, bottom = y + h / 2;
    const terrain = data.terrain;
    let busy = false;
    for (let i = Math.floor(left / COLUMN); i <= Math.floor(right / COLUMN); i++) {
      const f = terrain.floor[i] || 0, c = terrain.ceil[i] || 0;
      if ((f && bottom > C.play.bottom - f) || (c && top < C.play.top + c)) return true;
      if (data.busy[i]) busy = true;
    }
    // The lava of Cindra is as hard as the ground.
    if (data.def.lava && SL.lava.covers(world, top, bottom, ahead)) return true;
    // This is asked very often, and most columns have nothing that moves.
    if (!busy || groundOnly) return false;
    if (SL.clockwork.blocks(data, left, right, top, bottom, time)) return true;
    for (const k of data.crates) {
      if (right < k.x || left > k.x + k.w) continue;
      const cy = cratePlace(k, time);
      if (bottom > cy - k.h / 2 && top < cy + k.h / 2) return true;
    }
    for (const g of data.gates) {
      if (right < g.x || left > g.x + g.w) continue;
      const gap = gateGap(g, time, data);
      if (top < gap.top || bottom > gap.bottom) return true;
    }
    for (let i = 0; i < data.falls.length; i++) {
      const b = data.falls[i];
      if (right < b.x || left > b.x + b.w) continue;
      const started = world.level.falls[i];
      const cy = fallPlace(world, b, started === undefined ? undefined : world.playTime + (ahead || 0) - started);
      if (bottom > cy - b.h / 2 && top < cy + b.h / 2) return true;
    }
    return false;
  }

  // Is the box (screen pixels) against something that moves: a press, parcel, cog or gate?
  function moving(world, x, y, w, h) {
    const data = world.level.data, time = SL.clockwork.clock(world);
    const left = x + world.scrollX - w / 2, right = left + w, top = y - h / 2, bottom = y + h / 2;
    if (SL.clockwork.blocks(data, left, right, top, bottom, time)) return true;
    for (const k of data.crates) {
      if (right < k.x || left > k.x + k.w) continue;
      const cy = cratePlace(k, time);
      if (bottom > cy - k.h / 2 && top < cy + k.h / 2) return true;
    }
    for (const g of data.gates) {
      if (right < g.x || left > g.x + g.w) continue;
      const gap = gateGap(g, time, data);
      if (top < gap.top || bottom > gap.bottom) return true;
    }
    return false;
  }

  // The free height closest to y.
  function freeY(world, x, y, half, groundOnly) {
    const h = (half || 12) * 2;
    for (let d = 0; d < 480; d += 4) {
      for (const candidate of d ? [y - d, y + d] : [y]) {
        if (candidate - h / 2 < C.play.top || candidate + h / 2 > C.play.bottom) continue;
        if (!solid(world, x, candidate, 30, h, 0, groundOnly)) return candidate;
      }
    }
    return y;
  }

  // How fast the level scrolls right now.
  function speed(world) {
    const level = world.level;
    if (level.hold || world.boss || world.scrollX >= level.data.BOSS_X || !world.ship.alive) return 0;
    return level.data.sections[level.section].speed;
  }

  function seek(world, x) {
    const script = world.level.data.script;
    let i = 0;
    while (i < script.length && script[i].x < x) i++;
    world.level.next = i;
    // Blocks ahead of the restart hang again.
    const falls = world.level.data.falls;
    for (let k = 0; k < falls.length; k++) if (falls[k].x >= x) delete world.level.falls[k];
  }

  function init(world, opts) {
    const data = compile(opts.mission || 0);
    const section = opts.section || 0;
    world.level = { data, section, next: 0, hold: false, bossPhase: opts.bossPhase || 0, falls: {} };
    world.scrollX = opts.bossPhase ? data.BOSS_X : data.sections[section].start;
    if (opts.bossPhase) world.level.section = data.sections.length - 1;
    if (opts.seconds) world.scrollX += opts.seconds * 60 * data.sections[section].speed;
    seek(world, world.scrollX);
    if (SL.lava) SL.lava.reset(world);
  }

  // Back to the last checkpoint. Returns the height to restart at.
  function restart(world) {
    const level = world.level;
    level.hold = false;
    if (world.boss) {
      // In the fight you restart at the phase you had reached.
      level.bossPhase = world.boss.phase;
      world.boss = null;
      world.scrollX = level.data.BOSS_X;
      level.falls = {};
    } else {
      world.scrollX = level.data.sections[level.section].start;
      seek(world, world.scrollX);
    }
    if (SL.lava) SL.lava.reset(world);
    return freeY(world, C.ship.startX, C.ship.startY, 40);
  }

  function update(world) {
    const level = world.level, data = level.data;
    // A mid boss never gives up: the level waits until it is beaten.
    level.hold = false;
    for (const e of world.enemies) {
      const def = SL.enemies.types[e.type];
      if (!def.holds || e.dead) continue;
      level.hold = true;
      if (!world.ship.alive) continue;
      e.fought = (e.fought || 0) + 1;
      // A long fight gets a word on what to shoot at, and again later.
      if (e.fought >= NUDGE_AFTER && (e.fought - NUDGE_AFTER) % NUDGE_AGAIN === 0) SL.world.emit(world, 'tip', { text: def.tip, about: { foe: true } });
    }
    world.scrollX = Math.min(data.BOSS_X, world.scrollX + speed(world));
    SL.clockwork.tick(world);
    if (SL.lava) SL.lava.tick(world);

    const section = sectionAt(world.scrollX, data);
    if (section !== level.section || world.playTime === 1) {
      const moved = section !== level.section;
      level.section = section;
      SL.world.emit(world, 'section', { title: 'PART ' + (section + 1), name: data.sections[section].name });
      if (moved && section > 0) SL.world.emit(world, 'checkpoint', { section });
    }
    if (!world.ship.alive) return;
    while (level.next < data.script.length && data.script[level.next].x <= world.scrollX) data.script[level.next++].run(world);
    SL.enemies.releaseQueue(world);
    if (world.scrollX >= data.BOSS_X && !world.boss && !world.won) {
      const boss = SL.bosses[data.def.boss];
      if (boss) boss.start(world, level.bossPhase);
    }
    // Blocks start to shake when they come well inside the screen.
    for (let i = 0; i < data.falls.length; i++) {
      const x = data.falls[i].x - world.scrollX;
      if (level.falls[i] === undefined && x < C.width * 0.72 && x > 0) {
        level.falls[i] = world.playTime;
        SL.world.emit(world, 'rumble', { x });
      }
    }
    // Sound for gates that start to close on screen.
    for (const g of data.gates) {
      const x = g.x - world.scrollX;
      if (x > C.width || x < 0) continue;
      if (!world.freeze && (SL.clockwork.clock(world) + g.offset) % GATE_PERIOD === GATE.open) SL.world.emit(world, 'gate', { x });
    }
    SL.clockwork.crush(world);
  }

  // What the screen needs to know.
  function info(world) {
    const section = world.level.section, data = world.level.data;
    const next = data.sections[section + 1];
    const blend = next ? Math.max(0, Math.min(1, 1 - (next.start - world.scrollX) / 360)) : 0;
    return { index: section, blend, mission: data.index, name: 'PART ' + (section + 1) + ' - ' + data.sections[section].name };
  }

  SL.level = {
    COLUMN, SCREEN_COLUMNS, GATE, FALL, MID, compile,
    floorAt, ceilAt, cratePlace, gateGap, gateClosing, fallPlace, sectionAt,
    init, restart, update, info, solid, moving, freeY, speed,
    // The first mission's level, for tests and tools.
    get SECTIONS() { return compile(0).sections; },
    get BOSS_X() { return compile(0).BOSS_X; },
    get FOREMAN_X() { return compile(0).MID_X; },
    get script() { return compile(0).script; },
    get crates() { return compile(0).crates; },
    get gates() { return compile(0).gates; }
  };
})(globalThis.SL || (globalThis.SL = {}));

// The station: five parts with floor, ceiling, crates, gates, a script of enemies and
// checkpoints. The level is the same in every game. Positions are in scroll pixels:
// screen x = level x - world.scrollX.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const COLUMN = 32;
  const SCREEN_COLUMNS = Math.ceil(C.width / COLUMN) + 1;
  const GATE = Object.freeze({ w: 24, open: 90, closing: 60, closed: 60, opening: 60, minGap: 56 });
  const GATE_PERIOD = GATE.open + GATE.closing + GATE.closed + GATE.opening;

  const SECTIONS = [
    { name: 'THE APPROACH', seconds: 45, speed: 1.2 },
    { name: 'CARGO HALL', seconds: 50, speed: 1.2 },
    { name: 'MACHINE PASSAGE', seconds: 60, speed: 1.2 },
    { name: 'THE REACTOR', seconds: 50, speed: 1.7 },
    { name: 'THE CORE', seconds: 11, speed: 1.0 }
  ];
  let total = 0;
  for (const s of SECTIONS) {
    s.start = Math.round(total);
    total += s.seconds * 60 * s.speed;
  }
  const BOSS_X = Math.round(total);
  const at = (section, seconds) => Math.round(SECTIONS[section].start + seconds * 60 * SECTIONS[section].speed);
  const FOREMAN_X = at(2, 28);

  // ---- terrain -----------------------------------------------------------

  // Corridor of each part: range of floor and ceiling heights.
  const SHAPE = [
    null,
    { low: 24, high: 56 },
    { low: 56, high: 96 },
    { low: 32, high: 80 },
    { low: 24, high: 40 }
  ];

  function buildTerrain() {
    const columns = Math.ceil((BOSS_X + C.width * 2) / COLUMN);
    const floor = new Array(columns).fill(0), ceil = new Array(columns).fill(0);
    const rng = SL.createRng(2024);
    let f = 0, c = 0, goalF = 0, goalC = 0, hold = 0;
    for (let i = 0; i < columns; i++) {
      const x = i * COLUMN;
      let section = 0;
      for (let s = 0; s < SECTIONS.length; s++) if (x >= SECTIONS[s].start + C.width) section = s;
      const shape = SHAPE[section];
      // Each part opens gently, so that a restart there begins in open space.
      const calm = section > 0 && x < SECTIONS[section].start + C.width + 200;
      if (--hold <= 0) {
        hold = 2 + Math.floor(rng() * 5);
        if (!shape) goalF = goalC = 0;
        else if (calm) goalF = goalC = shape.low;
        else {
          goalF = shape.low + Math.floor(rng() * ((shape.high - shape.low) / 8 + 1)) * 8;
          goalC = shape.low + Math.floor(rng() * ((shape.high - shape.low) / 8 + 1)) * 8;
        }
      }
      // Room for the Foreman, and for the boss.
      if (x >= FOREMAN_X - 64 && x < FOREMAN_X + C.width + 128) goalF = goalC = 32;
      if (x >= BOSS_X - 64) goalF = goalC = 16;
      f += SL.clampStep(goalF - f);
      c += SL.clampStep(goalC - c);
      floor[i] = f;
      ceil[i] = c;
    }
    return { floor, ceil };
  }
  // Heights change by at most one block from column to column.
  SL.clampStep = d => (d > 16 ? 16 : d < -16 ? -16 : d);

  // ---- script ------------------------------------------------------------

  const script = [];
  const crates = [], gates = [];
  const terrain = buildTerrain();

  const event = (section, seconds, run) => script.push({ x: at(section, seconds), run });
  const wave = (s, t, opts) => event(s, t, w => SL.enemies.queueWave(w, opts));
  const enemy = (s, t, type, y, extra) => event(s, t, w => {
    SL.world.spawn(w, type, Object.assign({ y: freeY(w, C.width + 30, y, 20) }, extra));
  });
  const carrier = (s, t, drop, y, extra) => enemy(s, t, 'carrier', y || 170, Object.assign({ drop }, extra));
  const raider = (s, t) => event(s, t, w => SL.enemies.queueRaider(w, w.ship.y));
  const hint = (s, t, text) => event(s, t, w => SL.world.emit(w, 'hint', { text }));

  // A turret is placed on flat ground, just outside the right edge.
  function turret(section, seconds, side) {
    const x = at(section, seconds) + C.width + 20;
    const col = Math.floor(x / COLUMN);
    const heights = side > 0 ? terrain.floor : terrain.ceil;
    const h = heights[col];
    heights[col - 1] = heights[col + 1] = h;
    const y = side > 0 ? C.play.bottom - h - 8 : C.play.top + h + 8;
    event(section, seconds, w => {
      SL.world.spawn(w, 'turret', { x: x - w.scrollX, y, worldX: x, side });
    });
  }

  // Crates move up and down in the middle of the hall; there is always a way past.
  function crate(section, seconds, y, amp, period) {
    crates.push({ x: at(section, seconds) + C.width + 20, y, amp, period, w: 48, h: 40 });
  }
  function gate(section, seconds, offset) {
    const x = at(section, seconds) + C.width + 20;
    gates.push({ x, w: GATE.w, offset: offset || 0 });
  }

  // Part 1: open space. Steering and the charged shot are learnt here.
  wave(0, 2, { count: 5, y: 110, amp: 30 });
  wave(0, 6, { count: 5, y: 250, amp: 30 });
  hint(0, 9, 'PRESS {fire} TO SHOOT');
  wave(0, 10, { count: 6, amp: 50 });
  carrier(0, 13, 'speed', 180);
  hint(0, 16, 'HOLD {fire} TO CHARGE');
  wave(0, 17, { count: 8, y: 180, amp: 4, speed: 1.6 });
  event(0, 20, w => {
    if (!w.module) SL.items.drop(w, 'module', C.width - 30, 180, { fixed: 'orbiter', homing: true });
  });
  hint(0, 22, 'PRESS {module} TO CHANGE YOUR MODULE');
  wave(0, 23, { count: 5, y: 180, amp: 90, mirrored: true });
  enemy(0, 27, 'hunter', 120);
  carrier(0, 30, 'weapon', 200);
  enemy(0, 33, 'hunter', 90);
  enemy(0, 34, 'hunter', 260);
  wave(0, 36, { count: 6 });
  enemy(0, 39, 'splitter', 170);
  wave(0, 42, { count: 6, amp: 60 });

  // Part 2: the cargo hall.
  turret(1, 3, 1);
  turret(1, 8, -1);
  crate(1, 11, 180, 60, 260);
  wave(1, 13, { count: 6, y: 120, amp: 25 });
  turret(1, 16, 1);
  crate(1, 18, 130, 50, 220);
  crate(1, 20, 240, 40, 200);
  carrier(1, 22, 'weapon', 160);
  raider(1, 26);
  turret(1, 27, -1);
  turret(1, 28, 1);
  enemy(1, 30, 'hunter', 130);
  enemy(1, 32, 'hunter', 230);
  crate(1, 34, 180, 80, 300);
  wave(1, 35, { count: 6, y: 220, amp: 30 });
  enemy(1, 38, 'miner', 160);
  carrier(1, 41, 'shield', 200);
  turret(1, 43, -1);
  raider(1, 44);
  wave(1, 46, { count: 7, amp: 40 });

  // Part 3: the machine passage, with gates and the first guards.
  enemy(2, 4, 'guard', 180);
  hint(2, 4, 'GUARD: USE A FULL CHARGE ON ITS SHIELD');
  gate(2, 8);
  wave(2, 11, { count: 5, y: 180, amp: 20 });
  turret(2, 12, -1);
  enemy(2, 16, 'hunter', 180);
  turret(2, 45, 1);
  enemy(2, 44, 'hunter', 160);
  gate(2, 14, 90);
  carrier(2, 17, 'weapon', 180);
  turret(2, 20, 1);
  raider(2, 22);
  carrier(2, 24, 'bomb', 180);
  event(2, 28, w => {
    if (w.foremanDown) return;
    SL.world.emit(w, 'warning', { text: 'THE FOREMAN', steps: 150 });
    SL.world.spawn(w, 'foreman', { x: C.width + 80, y: 180 });
  });
  gate(2, 40);
  enemy(2, 37, 'guard', 130);
  enemy(2, 39, 'guard', 230);
  carrier(2, 42, 'module', 180);
  gate(2, 47, 140);
  turret(2, 49, -1);
  turret(2, 50, 1);
  wave(2, 52, { count: 6, y: 180, amp: 25 });
  raider(2, 55);
  enemy(2, 56, 'hunter', 180);

  // Part 4: the reactor. Faster and mixed.
  wave(3, 3, { count: 5, y: 180, amp: 80, mirrored: true });
  turret(3, 4, 1);
  raider(3, 9);
  turret(3, 19, -1);
  enemy(3, 24, 'guard', 120);
  raider(3, 41);
  turret(3, 43, 1);
  enemy(3, 46, 'hunter', 130);
  enemy(3, 47, 'hunter', 230);
  enemy(3, 6, 'miner', 120);
  enemy(3, 8, 'miner', 250);
  turret(3, 11, 1);
  turret(3, 12, -1);
  carrier(3, 13, 'weapon', 180);
  enemy(3, 16, 'splitter', 120);
  enemy(3, 18, 'splitter', 240);
  enemy(3, 21, 'hunter', 100);
  enemy(3, 22, 'hunter', 180);
  enemy(3, 23, 'hunter', 260);
  enemy(3, 26, 'guard', 180);
  raider(3, 27);
  crate(3, 28, 180, 80, 190);
  wave(3, 30, { count: 7, amp: 40 });
  carrier(3, 32, 'speed', 180);
  enemy(3, 34, 'miner', 180);
  raider(3, 36);
  turret(3, 37, 1);
  turret(3, 39, -1);
  enemy(3, 40, 'splitter', 180);
  wave(3, 42, { count: 6, y: 180, amp: 70, mirrored: true });
  carrier(3, 45, 'weapon', 180);

  // Part 5: a short calm, a warning, the boss.
  carrier(4, 1, 'shield', 130);
  carrier(4, 3, 'weapon', 230);
  carrier(4, 5, 'bomb', 180);
  event(4, 7, w => SL.world.emit(w, 'warning', { text: 'THE TYRANT ENGINE', steps: 200 }));

  script.sort((a, b) => a.x - b.x);

  // ---- questions about the level -----------------------------------------

  function floorAt(x) {
    const i = Math.floor(x / COLUMN);
    return terrain.floor[i] || 0;
  }
  function ceilAt(x) {
    const i = Math.floor(x / COLUMN);
    return terrain.ceil[i] || 0;
  }

  function sectionAt(scrollX) {
    let n = 0;
    for (let i = 1; i < SECTIONS.length; i++) if (scrollX >= SECTIONS[i].start) n = i;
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
  function gateGap(g, time) {
    const mid = g.x + g.w / 2;
    const c = C.play.top + ceilAt(mid), f = C.play.bottom - floorAt(mid);
    const centre = (c + f) / 2, half = (f - c) / 2;
    const gap = half - (half - GATE.minGap / 2) * gateClosing(g, time);
    return { top: centre - gap, bottom: centre + gap, ceiling: c, floor: f };
  }

  // Is the box (centre x, y in screen pixels) inside anything solid, `ahead` steps from now?
  function solid(world, x, y, w, h, ahead) {
    const scroll = world.scrollX + (ahead ? speed(world) * ahead : 0);
    const time = world.playTime + (ahead || 0);
    const left = x + scroll - w / 2, right = x + scroll + w / 2;
    const top = y - h / 2, bottom = y + h / 2;
    for (let i = Math.floor(left / COLUMN); i <= Math.floor(right / COLUMN); i++) {
      const f = terrain.floor[i] || 0, c = terrain.ceil[i] || 0;
      if ((f && bottom > C.play.bottom - f) || (c && top < C.play.top + c)) return true;
    }
    for (const k of crates) {
      if (right < k.x || left > k.x + k.w) continue;
      const cy = cratePlace(k, time);
      if (bottom > cy - k.h / 2 && top < cy + k.h / 2) return true;
    }
    for (const g of gates) {
      if (right < g.x || left > g.x + g.w) continue;
      const gap = gateGap(g, time);
      if (top < gap.top || bottom > gap.bottom) return true;
    }
    return false;
  }

  // The free height closest to y.
  function freeY(world, x, y, half) {
    const h = (half || 9) * 2;
    for (let d = 0; d < 320; d += 4) {
      for (const candidate of d ? [y - d, y + d] : [y]) {
        if (candidate - h / 2 < C.play.top || candidate + h / 2 > C.play.bottom) continue;
        if (!solid(world, x, candidate, 24, h)) return candidate;
      }
    }
    return y;
  }

  // How fast the level scrolls right now.
  function speed(world) {
    const level = world.level;
    if (level.hold || world.boss || world.scrollX >= BOSS_X || !world.ship.alive) return 0;
    return SECTIONS[level.section].speed;
  }

  function seek(world, x) {
    let i = 0;
    while (i < script.length && script[i].x < x) i++;
    world.level.next = i;
  }

  function init(world, opts) {
    const section = opts.section || 0;
    world.level = { section, next: 0, hold: false, bossPhase: opts.bossPhase || 0, gateState: [] };
    world.scrollX = opts.bossPhase ? BOSS_X : SECTIONS[section].start;
    if (opts.bossPhase) world.level.section = SECTIONS.length - 1;
    if (opts.seconds) {
      world.scrollX += opts.seconds * 60 * SECTIONS[section].speed;
    }
    seek(world, world.scrollX);
  }

  // Back to the last checkpoint. Returns the height to restart at.
  function restart(world) {
    const level = world.level;
    level.hold = false;
    if (world.boss) {
      // In the fight you restart at the phase you had reached.
      level.bossPhase = world.boss.phase;
      world.boss = null;
      world.scrollX = BOSS_X;
    } else {
      world.scrollX = SECTIONS[level.section].start;
      seek(world, world.scrollX);
    }
    return freeY(world, C.ship.startX, C.ship.startY, 30);
  }

  function update(world) {
    const level = world.level;
    level.hold = world.enemies.some(e => e.type === 'foreman' && !e.dead && e.mode !== 'leave');
    world.scrollX = Math.min(BOSS_X, world.scrollX + speed(world));

    const section = sectionAt(world.scrollX);
    if (section !== level.section || world.playTime === 1) {
      const moved = section !== level.section;
      level.section = section;
      SL.world.emit(world, 'section', { title: 'PART ' + (section + 1), name: SECTIONS[section].name });
      if (moved && section > 0) SL.world.emit(world, 'checkpoint', { section });
    }
    if (!world.ship.alive) return;
    while (level.next < script.length && script[level.next].x <= world.scrollX) script[level.next++].run(world);
    SL.enemies.releaseQueue(world);
    if (world.scrollX >= BOSS_X && !world.boss && !world.won && SL.boss) SL.boss.start(world, level.bossPhase);
    // Sound for gates that start to close on screen.
    for (let i = 0; i < gates.length; i++) {
      const g = gates[i];
      if (g.x - world.scrollX > C.width || g.x - world.scrollX < 0) continue;
      if ((world.playTime + g.offset) % GATE_PERIOD === GATE.open) SL.world.emit(world, 'gate', { x: g.x - world.scrollX });
    }
  }

  // What the screen needs to know.
  function info(world) {
    const section = world.level.section;
    const next = SECTIONS[section + 1];
    const blend = next ? Math.max(0, Math.min(1, 1 - (next.start - world.scrollX) / 240)) : 0;
    return { index: section, blend, name: 'PART ' + (section + 1) + ' - ' + SECTIONS[section].name };
  }

  SL.level = {
    COLUMN, SCREEN_COLUMNS, SECTIONS, BOSS_X, FOREMAN_X, GATE, script, crates, gates,
    floorAt, ceilAt, cratePlace, gateGap, gateClosing, sectionAt,
    init, restart, update, info, solid, freeY, speed
  };
})(globalThis.SL || (globalThis.SL = {}));

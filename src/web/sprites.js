// All figures, painted in code. Each entry is a list of animation frames.
(function (SL) {
  'use strict';
  const art = SL.art;
  const P = art.painter;
  const R = art.RAMPS;

  // Lamps, glows and windows a shade brighter: the second half of each animation step.
  const LIT = new Map();
  for (const name of ['orange', 'gold', 'red', 'cyan', 'green']) {
    R[name].forEach((color, i) => {
      if (i >= 3) LIT.set(color, R[name][Math.min(7, i + 2)]);
    });
  }
  const lit = img => ({ w: img.w, h: img.h, px: img.px.map(c => LIT.get(c) || c) });

  // n animation steps; each is returned twice, unlit and lit.
  function frames(n, w, h, paint) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = P(w, h);
      paint(p, i);
      const img = p.outline();
      out.push(img, lit(img));
    }
    return out;
  }

  // bank: -1 climbing, 0 level, 1 diving.
  function ship(bank) {
    const p = P(56, 30);
    const up = bank < 0 ? 3 : 0, down = bank > 0 ? 3 : 0;
    // Far wing, hull, near wing, canopy and engine. Bright, so it is easy to find.
    p.poly([[13, 11], [18, 1 + down], [27, 1 + down], [34, 12]], 'steel', 0.5);
    p.poly([[4, 11], [13, 8], [31, 10], [44, 12], [55, 15], [44, 18], [31, 20], [13, 21], [4, 18]], 'hull', 0.68);
    p.poly([[14, 16], [34, 16], [24, 28 - up], [14, 28 - up]], 'steel', 0.62);
    p.rect(1, 11, 7, 8, 'gun', 0.55);
    p.ellipse(34, 13 + bank, 8.5, 3.4, 'cyan', 0.6, { bevel: 0.3 });
    p.set(31, 11 + bank, R.cyan[7]);
    p.set(32, 11 + bank, R.cyan[7]);
    p.set(33, 11 + bank, R.cyan[7]);
    p.seam(11, 16, 42, 16, 'hull');
    p.line(16, 23 - up, 27, 19, R.orange[6]);
    p.line(16, 24 - up, 24, 22 - up, R.orange[4]);
    p.line(18, 4 + down, 26, 4 + down, R.orange[5]);
    p.line(45, 15, 52, 15, R.steel[2]);
    p.lamp(17, 26 - up, 'red', true);
    // A dark rim and then a light one: the ship stands out against anything.
    p.outline();
    return p.outline(R.cyan[3]);
  }

  const drone = frames(4, 22, 20, (p, i) => {
    const spread = [0, 1, 2, 1][i];
    p.poly([[10, 7], [17, 1 + spread], [19, 3 + spread], [14, 9]], 'rust', 0.55);
    p.poly([[10, 13], [17, 19 - spread], [19, 17 - spread], [14, 11]], 'rust', 0.45);
    p.sphere(10, 10, 8, 'steel', 0.5);
    p.ellipse(8, 10, 4.5, 4.5, 'gun', 0.25, { bevel: -0.15 });
    p.sphere(7.5, 10, 2.8 + (i === 2 ? 0.6 : 0), 'red', 0.65);
    p.set(6, 9, R.red[7]);
    p.seam(12, 4, 16, 10, 'steel');
    p.lamp(14, 13, 'orange');
  });

  // Frame 2 is the warning before it dashes.
  const hunter = frames(3, 34, 20, (p, i) => {
    const hot = i === 2;
    p.poly([[1, 10], [12, 6], [30, 7], [33, 10], [30, 13], [12, 14]], 'olive', 0.6);
    p.poly([[12, 7], [27, 1], [31, 2], [24, 8]], 'olive', 0.45);
    p.poly([[12, 13], [27, 19], [31, 18], [24, 12]], 'olive', 0.4);
    p.poly([[2, 10], [10, 8], [14, 10], [10, 12]], hot ? 'gold' : 'orange', hot ? 0.85 : 0.6);
    p.seam(14, 10, 29, 10, 'olive');
    p.rect(30, 8, 3, 4, 'gun', 0.5);
    p.lamp(18, 8, hot ? 'gold' : 'red', hot);
    p.set(33, 10, i === 1 ? R.cyan[7] : R.cyan[4]);
  });

  const turretBase = frames(2, 34, 18, (p, i) => {
    p.poly([[1, 18], [5, 10], [28, 10], [32, 18]], 'gun', 0.6);
    p.ellipse(17, 11, 11, 9, 'rust', 0.55);
    p.rect(3, 15, 28, 2, 'steel', 0.6);
    p.seam(8, 13, 26, 13, 'rust');
    p.lamp(6, 13, i ? 'red' : 'orange', !!i);
    p.lamp(26, 13, i ? 'orange' : 'red');
  });

  // Barrels in sixteen directions, centred in a square.
  const barrels = [];
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    const p = P(34, 34);
    const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
    const at = (d, s) => [17 + dx * d + nx * s, 17 + dy * d + ny * s];
    p.poly([at(2, -3), at(14, -2.4), at(14, 2.4), at(2, 3)], 'steel', 0.5);
    p.poly([at(12, -3.4), at(15, -3.4), at(15, 3.4), at(12, 3.4)], 'gun', 0.7);
    p.sphere(17, 17, 5.5, 'rust', 0.6);
    p.lamp(16, 16, 'red');
    barrels.push(p.outline());
  }

  // Heavy shield towards the player, soft red core at the back.
  const guard = frames(2, 40, 38, (p, i) => {
    p.rect(14, 11, 18, 16, 'violet', 0.45);
    p.sphere(31, 19, 6.5 + i * 0.5, 'red', 0.6);
    p.set(29, 17, R.red[7]);
    p.rect(16, 4, 14, 6, 'gun', 0.6);
    p.rect(16, 28, 14, 6, 'gun', 0.55);
    p.poly([[2, 9], [10, 1], [18, 1], [14, 19], [18, 37], [10, 37], [2, 29]], 'steel', 0.62, { bevel: 0.35 });
    p.seam(6, 10, 15, 10, 'steel');
    p.seam(6, 28, 15, 28, 'steel');
    p.line(5, 13, 5, 25, R.gold[5]);
    p.line(6, 13, 6, 25, R.gold[3]);
    p.lamp(10, 5, 'orange', !!i);
    p.lamp(10, 32, 'orange', !i);
  });

  const miner = frames(4, 38, 30, (p, i) => {
    p.ellipse(19, 13, 17, 11, 'olive', 0.5);
    p.ellipse(19, 8, 9, 6, 'teal', 0.55);
    p.seam(3, 14, 35, 14, 'olive');
    p.rect(12, 21, 14, 7, 'gun', 0.55);
    p.ellipse(19, 26, 5, 3, 'gun', 0.3);
    for (let k = 0; k < 4; k++) {
      const x = 4 + ((k * 8 + i * 2) % 32);
      p.lamp(x, 17, k % 2 ? 'gold' : 'orange');
    }
    p.line(19, 1, 19, 3, R.steel[5]);
    p.lamp(19, 1, i < 2 ? 'red' : 'gun');
  });

  const mine = frames(2, 18, 18, (p, i) => {
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2;
      p.line(9 + Math.cos(a) * 4, 9 + Math.sin(a) * 4, 9 + Math.cos(a) * 8, 9 + Math.sin(a) * 8, R.steel[5]);
    }
    p.sphere(9, 9, 5.5, 'gun', 0.65);
    p.sphere(9, 9, 2.2, i ? 'gold' : 'red', 0.75);
  });

  const carrier = frames(4, 42, 28, (p, i) => {
    p.ellipse(16, 14, 14, 9, 'hull', 0.5);
    p.rect(22, 9, 14, 10, 'steel', 0.55);
    p.rect(35, 11, 5, 6, 'gun', 0.6);
    p.sphere(15, 14, 7, 'gold', 0.55 + [0, 0.08, 0.16, 0.08][i]);
    p.set(12, 11, R.gold[7]);
    p.line(15, 8, 15, 20, R.gold[2]);
    p.poly([[24, 9], [32, 2], [36, 3], [32, 10]], 'orange', 0.55);
    p.poly([[24, 19], [32, 26], [36, 25], [32, 18]], 'orange', 0.45);
    p.lamp(27, 13, i % 2 ? 'cyan' : 'green');
    p.set(41, 14, i % 2 ? R.orange[7] : R.orange[4]);
  });

  const splitter = frames(4, 34, 34, (p, i) => {
    const gap = [1, 2, 3, 2][i];
    p.sphere(17, 17 - gap, 13, 'teal', 0.5);
    for (let y = 17 - gap; y < 34; y++) for (let x = 0; x < 34; x++) p.img.px[y * 34 + x] = null;
    const low = P(34, 34);
    low.sphere(17, 17 + gap, 13, 'teal', 0.42);
    for (let y = 17 + gap; y < 34; y++) for (let x = 0; x < 34; x++) p.img.px[y * 34 + x] = low.img.px[y * 34 + x];
    p.rect(9, 17 - gap, 16, gap * 2, 'green', 0.8, { grad: 0 });
    p.sphere(12, 11 - gap, 3, 'gold', 0.6);
    p.sphere(12, 23 + gap, 3, 'gold', 0.5);
    p.lamp(21, 8 - gap, 'green');
  });

  const shard = frames(2, 18, 16, (p, i) => {
    p.poly([[1, 8], [7, 1 + i], [16, 5], [13, 8], [16, 11], [7, 15 - i]], 'teal', 0.6);
    p.sphere(8, 8, 3, i ? 'gold' : 'green', 0.7);
  });

  // Comes from behind, so it points to the right.
  const raider = frames(2, 36, 22, (p, i) => {
    p.poly([[35, 11], [22, 6], [6, 8], [1, 11], [6, 14], [22, 16]], 'red', 0.5);
    p.poly([[18, 8], [6, 1], [2, 2], [8, 10]], 'gun', 0.65);
    p.poly([[18, 14], [6, 21], [2, 20], [8, 12]], 'gun', 0.55);
    p.ellipse(23, 10, 4.5, 2.4, 'gold', 0.65);
    p.seam(8, 12, 28, 12, 'red');
    p.set(1, 11, i ? R.orange[7] : R.gold[7]);
    p.lamp(9, 4, 'orange', !!i);
  });

  // The Foreman: a loader the size of a house. Its fork arms are drawn separately.
  // Paints with every coordinate enlarged.
  function scaled(p, k) {
    const s = v => Math.round(v * k);
    return {
      rect: (x, y, w, h, ...rest) => p.rect(s(x), s(y), s(w), s(h), ...rest),
      sphere: (x, y, r, ...rest) => p.sphere(x * k, y * k, r * k, ...rest),
      poly: (points, ...rest) => p.poly(points.map(([x, y]) => [x * k, y * k]), ...rest),
      seam: (x0, y0, x1, y1, name) => p.seam(s(x0), s(y0), s(x1), s(y1), name),
      line: (x0, y0, x1, y1, color) => p.line(s(x0), s(y0), s(x1), s(y1), color),
      lamp: (x, y, name) => p.lamp(s(x), s(y), name, true)
    };
  }

  const foreman = frames(2, 154, 162, (painter, i) => {
    const p = scaled(painter, 1.4);
    p.rect(30, 8, 66, 22, 'gold', 0.45);
    p.rect(20, 28, 84, 58, 'gold', 0.55);
    p.rect(34, 86, 62, 16, 'gun', 0.6);
    for (let x = 36; x < 92; x += 14) {
      p.sphere(x + 6, 104, 9, 'gun', 0.55);
      p.sphere(x + 6 + (i ? 1 : -1), 104, 3, 'steel', 0.6);
    }
    p.rect(8, 40, 22, 34, 'steel', 0.5);
    p.sphere(20, 57, 11, 'gun', 0.5);
    p.sphere(20, 57, 7, 'red', 0.6 + i * 0.12);
    p.rect(44, 14, 30, 11, 'cyan', 0.45);
    for (let x = 34; x < 100; x += 12) p.poly([[x, 80], [x + 6, 80], [x + 12, 86], [x + 6, 86]], 'gun', 0.3, { bevel: 0 });
    p.seam(22, 44, 102, 44, 'gold');
    p.seam(56, 30, 56, 78, 'gold');
    p.seam(80, 30, 80, 78, 'gold');
    for (let y = 50; y < 74; y += 6) p.rect(62, y, 14, 3, 'gun', 0.35);
    p.rect(98, 2, 7, 28, 'rust', 0.55);
    p.lamp(33, 11, 'orange', !i);
    p.lamp(90, 11, 'orange', !!i);
    p.lamp(92, 66, 'green', true);
  });

  const fork = frames(1, 98, 20, painter => {
    const p = scaled(painter, 1.4);
    p.poly([[1, 9], [20, 4], [70, 4], [70, 11], [1, 11]], 'steel', 0.6);
    p.rect(52, 1, 16, 12, 'gun', 0.65);
    p.line(10, 8, 46, 8, R.steel[2]);
    p.lamp(58, 6, 'orange', true);
  });

  // Power modules.
  const orbiter = frames(4, 20, 20, (p, i) => {
    p.sphere(10, 10, 8, 'orange', 0.55);
    p.sphere(10, 10, 4, 'gold', 0.6 + [0, 0.1, 0.2, 0.1][i]);
    const a = i / 4 * Math.PI / 2;
    for (let k = 0; k < 4; k++) {
      const b = a + k * Math.PI / 2;
      p.line(10 + Math.cos(b) * 5, 10 + Math.sin(b) * 5, 10 + Math.cos(b) * 8, 10 + Math.sin(b) * 8, R.gun[2]);
    }
    p.set(8, 8, R.gold[7]);
  });
  const aegis = frames(2, 16, 36, (p, i) => {
    p.poly([[2, 10], [8, 1], [13, 3], [11, 18], [13, 33], [8, 35], [2, 26]], 'blue', 0.6, { bevel: 0.3 });
    p.line(5, 9, 5, 27, R.cyan[i ? 7 : 5]);
    p.line(6, 11, 6, 25, R.cyan[i ? 5 : 3]);
    p.lamp(8, 17, 'gold', true);
  });
  const hunterModule = frames(2, 22, 18, (p, i) => {
    p.poly([[2, 4], [12, 6], [20, 9], [12, 12], [2, 14], [6, 9]], 'green', 0.55);
    p.sphere(10, 9, 4, 'hull', 0.6);
    p.sphere(11, 9, 2, 'green', 0.8);
    p.set(1, 9, i ? R.orange[7] : R.orange[4]);
  });

  // Items: a capsule with a symbol. kind -> ramp and symbol.
  const ITEM = {
    laser: ['blue', ['#....', '.#...', '..#..', '.#...', '#....']],
    missile: ['green', ['..#..', '.###.', '.###.', '.###.', '#.#.#']],
    spread: ['gold', ['....#', '..#..', '#....', '..#..', '....#']],
    beam: ['red', ['.....', '#####', '#####', '#####', '.....']],
    arc: ['violet', ['...#.', '..#..', '.###.', '..#..', '.#...']],
    pearl: ['hull', ['.###.', '##..#', '#...#', '#...#', '.###.']],
    speed: ['orange', ['#.#..', '.#.#.', '..#.#', '.#.#.', '#.#..']],
    shield: ['hull', ['#####', '#.#.#', '#####', '.###.', '..#..']],
    bomb: ['violet', ['..#.#', '..##.', '.###.', '#####', '.###.']],
    orbiter: ['orange', ['.###.', '#...#', '#.#.#', '#...#', '.###.']],
    aegis: ['blue', ['..##.', '...##', '...##', '...##', '..##.']],
    hunter: ['green', ['#....', '.##..', '..###', '.##..', '#....']]
  };
  const items = {};
  for (const kind of Object.keys(ITEM)) {
    const [name, symbol] = ITEM[kind];
    const isModule = kind === 'orbiter' || kind === 'aegis' || kind === 'hunter';
    items[kind] = frames(2, 22, 22, (p, i) => {
      if (isModule) p.poly([[11, 1], [21, 11], [11, 21], [1, 11]], name, 0.55 + i * 0.12, { bevel: 0.3 });
      else p.ellipse(11, 11, 10, 10, name, 0.55 + i * 0.12, { bevel: 0.3 });
      p.ellipse(11, 11, 7.5, 7.5, 'gun', 0.15, { bevel: 0 });
      for (let y = 0; y < 10; y++) {
        for (let x = 0; x < 10; x++) {
          if (symbol[y >> 1][x >> 1] === '#') p.set(6 + x, 6 + y, R[name][y & 1 ? 6 : 7]);
        }
      }
    });
  }

  const coin = frames(1, 26, 26, p => {
    p.sphere(13, 13, 12, 'gold', 0.55);
    p.ellipse(13, 13, 8, 8, 'gold', 0.5, { bevel: -0.25 });
    p.poly([[13, 7], [15, 11], [19, 13], [15, 15], [13, 19], [11, 15], [7, 13], [11, 11]], 'gold', 0.8);
  });

  const missile = frames(1, 16, 9, p => {
    p.poly([[3, 2], [11, 2], [15, 4.5], [11, 7], [3, 7]], 'hull', 0.6);
    p.poly([[1, 0], [6, 2], [3, 4]], 'green', 0.6);
    p.poly([[1, 9], [6, 7], [3, 5]], 'green', 0.5);
    p.set(13, 4, R.green[5]);
  });

  // Enemy bullet: the one thing in magenta, always with a dark rim.
  const bullet = [0, 1].map(i => {
    const p = P(16, 16);
    const b = art.BULLET;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d < 2.6 + i) p.set(x, y, b.core);
        else if (d < 5.6) p.set(x, y, b.glow);
        else if (d < 7.4) p.set(x, y, b.rim);
      }
    }
    return p.img;
  });

  // ---- mission 2 ----------------------------------------------------------

  // Storm glider with broad wings.
  const kite = frames(3, 48, 32, (p, i) => {
    const flap = [0, 3, 6][i];
    p.poly([[18, 15], [34, 1 + flap], [46, 3 + flap], [32, 17]], 'blue', 0.55);
    p.poly([[18, 17], [34, 31 - flap], [46, 29 - flap], [32, 15]], 'blue', 0.42);
    p.poly([[1, 16], [14, 11], [34, 14], [46, 16], [34, 19], [14, 21]], 'hull', 0.45);
    p.sphere(10, 16, 3.5, 'gold', 0.7);
    p.seam(16, 16, 40, 16, 'hull');
    p.lamp(38, 16, 'cyan');
  });

  // A sphere with four prongs that crackle.
  const sparker = frames(3, 40, 40, (p, i) => {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      p.line(20 + dx * 10, 20 + dy * 10, 20 + dx * 19, 20 + dy * 19, R.gold[5]);
      p.line(21 + dx * 10, 21 + dy * 10, 21 + dx * 18, 21 + dy * 18, R.gold[3]);
      p.sphere(20 + dx * 17, 20 + dy * 17, 2.5, 'gold', 0.6);
    }
    p.sphere(20, 20, 13, 'teal', 0.5);
    p.sphere(20, 20, 6 + i, 'cyan', 0.6 + i * 0.1);
    p.seam(9, 14, 31, 14, 'teal');
  });

  // A two-legged machine with a mortar.
  const walker = frames(4, 52, 44, (p, i) => {
    const step = [0, 3, 0, -3][i];
    p.poly([[14, 22], [20, 22], [14 + step, 36], [18 + step, 42], [6 + step, 42], [10 + step, 36]], 'gun', 0.65);
    p.poly([[32, 22], [38, 22], [42 - step, 36], [46 - step, 42], [34 - step, 42], [38 - step, 36]], 'gun', 0.55);
    p.ellipse(26, 17, 20, 11, 'rust', 0.6);
    p.rect(18, 3, 9, 12, 'gun', 0.6);
    p.rect(16, 1, 13, 5, 'steel', 0.55);
    p.sphere(12, 17, 5, 'red', 0.65);
    p.seam(14, 22, 40, 22, 'rust');
    p.lamp(32, 13, 'gold', true);
  });

  const siloBase = frames(2, 40, 32, (p, i) => {
    p.poly([[3, 32], [8, 12], [32, 12], [37, 32]], 'olive', 0.55);
    p.rect(10, 6, 20, 9, 'gun', 0.55);
    p.rect(14, 1, 12, 8, 'gun', 0.4);
    p.sphere(20, 3, 3.5, i ? 'gold' : 'red', 0.7);
    p.seam(7, 22, 33, 22, 'olive');
    p.lamp(11, 26, 'orange', !!i);
    p.lamp(28, 26, 'orange', !i);
  });

  const rocket = frames(2, 24, 14, (p, i) => {
    p.poly([[1, 7], [6, 3], [18, 3], [22, 7], [18, 11], [6, 11]], 'rust', 0.65);
    p.poly([[14, 3], [22, 0], [22, 4]], 'gun', 0.7);
    p.poly([[14, 11], [22, 14], [22, 10]], 'gun', 0.6);
    p.sphere(5, 7, 2.5, 'red', 0.75);
    p.set(23, 7, i ? R.gold[7] : R.orange[5]);
  });

  // A drill head, pointing down; the other direction is mirrored.
  const borerDown = frames(2, 34, 50, (p, i) => {
    p.rect(6, 1, 22, 24, 'gun', 0.55);
    p.ellipse(17, 24, 15, 8, 'steel', 0.55);
    p.poly([[4, 26], [30, 26], [17, 49]], 'hull', 0.45);
    for (let y = 28 + i * 2; y < 46; y += 5) p.line(8 + (y - 26) / 2, y, 26 - (y - 26) / 2, y + 3, R.hull[2]);
    p.sphere(17, 13, 6, 'red', 0.65);
    p.lamp(9, 5, 'orange', !!i);
    p.lamp(23, 5, 'orange', !i);
  });

  // Sentry around a prison capsule.
  const warder = frames(2, 28, 28, (p, i) => {
    p.poly([[14, 1], [27, 14], [14, 27], [1, 14]], 'violet', 0.55);
    p.sphere(14, 14, 7, 'steel', 0.55);
    p.sphere(14, 14, 3, i ? 'gold' : 'red', 0.75);
  });

  // The prison capsule: a window with someone in it.
  const capsule = frames(2, 40, 34, (p, i) => {
    p.ellipse(20, 17, 19, 15, 'hull', 0.55);
    p.ellipse(20, 16, 11, 10, 'cyan', 0.3, { bevel: -0.2 });
    p.sphere(20, 13, 4, 'rust', 0.75);
    p.rect(15, 18, 11, 6, 'orange', 0.55);
    p.seam(5, 26, 35, 26, 'hull');
    p.lamp(5, 16, i ? 'green' : 'gold', true);
    p.lamp(34, 16, i ? 'gold' : 'green', true);
  });

  // Refugee transport, flying to the right.
  const transport = frames(2, 66, 32, (p, i) => {
    p.poly([[2, 8], [44, 5], [64, 16], [44, 27], [2, 24]], 'hull', 0.55);
    p.rect(10, 2, 26, 6, 'steel', 0.55);
    p.rect(10, 24, 26, 6, 'steel', 0.45);
    for (let x = 12; x < 44; x += 8) p.ellipse(x, 14, 3, 3, 'gold', 0.75);
    p.ellipse(52, 15, 5, 3.5, 'cyan', 0.6);
    p.line(4, 20, 46, 20, R.green[5]);
    p.line(4, 21, 46, 21, R.green[3]);
    p.lamp(3, 10, i ? 'orange' : 'gold', true);
  });

  // Kest's borrowed fighter.
  const kestShip = frames(2, 42, 22, (p, i) => {
    p.poly([[3, 7], [20, 5], [41, 11], [20, 17], [3, 15]], 'olive', 0.7);
    p.poly([[8, 7], [12, 1], [20, 1], [24, 8]], 'orange', 0.55);
    p.poly([[8, 15], [12, 21], [20, 21], [24, 14]], 'orange', 0.45);
    p.ellipse(25, 11, 6, 3, 'green', 0.7);
    p.set(1, 11, i ? R.gold[7] : R.orange[5]);
  });

  // The Stormcaller: an airship with an engine above and below.
  const stormcaller = frames(2, 200, 124, (p, i) => {
    p.ellipse(108, 62, 88, 30, 'violet', 0.5);
    p.ellipse(120, 52, 62, 14, 'steel', 0.45);
    p.poly([[12, 62], [34, 46], [58, 62], [34, 78]], 'gun', 0.6);
    p.sphere(34, 62, 9, 'cyan', 0.6);
    p.poly([[160, 44], [198, 20], [198, 46], [180, 58]], 'gun', 0.55);
    p.poly([[160, 80], [198, 104], [198, 78], [180, 66]], 'gun', 0.45);
    for (let x = 68; x < 170; x += 22) p.lamp(x, 66, 'gold', (x + i * 22) % 44 < 22);
    p.seam(50, 74, 180, 74, 'violet');
    // Struts and the two engines, the only soft parts.
    for (const y of [22, 102]) {
      p.rect(78, Math.min(y, 62), 8, Math.abs(62 - y), 'gun', 0.5);
      p.ellipse(84, y, 26, 15, 'rust', 0.55);
      p.sphere(70, y, 10, 'orange', 0.6 + i * 0.12);
      p.sphere(70, y, 5, 'gold', 0.85);
    }
  });

  // The Jailer's head, facing left; the upper and lower jaw move apart.
  function jaw(upper) {
    const p = P(84, 36);
    p.poly([[2, 30], [14, 12], [40, 2], [70, 6], [82, 20], [80, 35], [44, 30]], 'olive', 0.55);
    p.poly([[24, 10], [46, 3], [64, 7], [50, 14]], 'gun', 0.6);
    for (let x = 8; x < 44; x += 8) p.poly([[x, 28], [x + 6, 29], [x + 2, 36]], 'hull', 0.8);
    p.sphere(44, 17, 6, 'gold', 0.7);
    p.sphere(43, 17, 2.5, 'red', 0.6);
    p.poly([[64, 6], [82, 0], [76, 14]], 'rust', 0.6);
    p.seam(30, 24, 76, 27, 'olive');
    const img = p.outline();
    return upper ? img : art.flipV(img);
  }

  // A segment of the body; with a glowing pod on its back while it lasts.
  function segment(pod) {
    const p = P(42, 42);
    p.sphere(21, 21, 17, 'olive', 0.5);
    p.ellipse(21, 21, 11, 11, 'gun', 0.45);
    p.seam(8, 14, 34, 14, 'olive');
    if (pod) {
      p.sphere(21, 21, 9, 'orange', 0.65);
      p.sphere(21, 21, 4.5, 'gold', 0.85);
    } else p.sphere(21, 21, 6, 'gun', 0.35);
    p.poly([[15, 4], [21, -2], [27, 4]], 'rust', 0.6);
    p.poly([[15, 38], [21, 44], [27, 38]], 'rust', 0.5);
    return p.outline();
  }

  const jailerCore = frames(2, 46, 46, (p, i) => {
    p.sphere(23, 23, 21, 'red', 0.5 + i * 0.12);
    p.sphere(23, 23, 11, 'orange', 0.65 + i * 0.1);
    p.sphere(21, 21, 4, 'gold', 0.9);
  });

  const life = frames(1, 18, 10, p => {
    p.poly([[1, 3], [8, 3], [17, 5], [8, 7], [1, 7]], 'hull', 0.6);
    p.poly([[4, 3], [6, 0], [9, 0], [11, 4]], 'steel', 0.45);
    p.poly([[4, 7], [6, 10], [9, 10], [11, 6]], 'steel', 0.55);
    p.set(0, 5, R.orange[6]);
    p.set(12, 4, R.cyan[6]);
  });

  SL.sprites = {
    ship: ship(0), shipUp: ship(-1), shipDown: ship(1),
    drone, hunter, turretBase, turretTop: turretBase.map(art.flipV), barrels,
    guard, miner, mine, carrier, splitter, shard, raider, foreman, fork,
    orbiter, aegis, hunterModule, items, coin, missile, bullet, life,
    kite, sparker, walker, siloBase, siloTop: siloBase.map(art.flipV), rocket,
    borerDown, borerUp: borerDown.map(art.flipV), warder, capsule, transport, kestShip, stormcaller,
    jawTop: jaw(true), jawLow: jaw(false), segment: segment(false), pod: segment(true), jailerCore
  };
})(globalThis.SL || (globalThis.SL = {}));

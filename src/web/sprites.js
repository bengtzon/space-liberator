// All figures, painted in code. Each entry is a list of animation frames.
(function (SL) {
  'use strict';
  const art = SL.art;
  const P = art.painter;
  const R = art.RAMPS;

  function frames(n, w, h, paint) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = P(w, h);
      paint(p, i);
      out.push(p.outline());
    }
    return out;
  }

  // bank: -1 climbing, 0 level, 1 diving.
  function ship(bank) {
    const p = P(40, 22);
    const up = bank < 0 ? 2 : 0, down = bank > 0 ? 2 : 0;
    // Far wing, hull, near wing, canopy and engine.
    p.poly([[9, 8], [13, 1 + down], [19, 1 + down], [24, 9]], 'steel', 0.42);
    p.poly([[3, 8], [9, 6], [22, 7], [31, 9], [39, 11], [31, 13], [22, 15], [9, 15], [3, 13]], 'hull', 0.6);
    p.poly([[10, 12], [24, 12], [17, 20 - up], [10, 20 - up]], 'steel', 0.55);
    p.rect(1, 8, 5, 6, 'gun', 0.55);
    p.ellipse(24, 9.5 + bank * 0.5, 6, 2.6, 'cyan', 0.55, { bevel: 0.3 });
    p.set(22, 8 + Math.round(bank * 0.5), R.cyan[7]);
    p.set(23, 8 + Math.round(bank * 0.5), R.cyan[7]);
    p.seam(8, 11, 30, 11, 'hull');
    p.line(12, 17 - up, 19, 14, R.orange[5]);
    p.line(12, 18 - up, 17, 16 - up, R.orange[3]);
    p.line(13, 3 + down, 18, 3 + down, R.orange[4]);
    p.line(32, 11, 37, 11, R.steel[2]);
    p.lamp(12, 19 - up, 'red');
    return p.outline();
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
  const foreman = frames(2, 110, 116, (p, i) => {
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

  const fork = frames(1, 70, 14, p => {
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
    speed: ['orange', ['#.#..', '.#.#.', '..#.#', '.#.#.', '#.#..']],
    shield: ['cyan', ['.###.', '#...#', '#.#.#', '#...#', '.###.']],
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
    const p = P(12, 12);
    const b = art.BULLET;
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 12; x++) {
        const d = Math.hypot(x - 5.5, y - 5.5);
        if (d < 1.7 + i * 0.7) p.set(x, y, b.core);
        else if (d < 3.9) p.set(x, y, b.glow);
        else if (d < 5.3) p.set(x, y, b.rim);
      }
    }
    return p.img;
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
    orbiter, aegis, hunterModule, items, coin, missile, bullet, life
  };
})(globalThis.SL || (globalThis.SL = {}));

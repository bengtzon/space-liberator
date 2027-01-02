// How Windfall looks: a bright sky with clouds in layers, deep clouds far below, and cities
// that hang from balloons, with decks, ropes, sails, flags and propellers. The sky and the
// clouds are painted once and then only laid down. All that can be flown into is dark wood,
// brass and strong cloth with a dark edge, so that it stands out against the clouds.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const art = SL.art;
  const R = art.RAMPS;
  const OUT = art.BASE.outline;
  const TILE = 1920, H = C.height, TAU = Math.PI * 2;
  const wrap = (x, draw) => { draw(x - TILE); draw(x); draw(x + TILE); };
  const { pic, rivets, wear, plate, ball, cloth } = SL.kit;

  // ---- the sky -----------------------------------------------------------------------

  const block = (ctx, x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const disc = (ctx, x, y, r, color) => {
    for (let dy = -r; dy <= r; dy += 3) {
      const half = Math.round(Math.sqrt(r * r - dy * dy));
      block(ctx, x - half, y + dy, half * 2, 3, color);
    }
  };

  // Bands of sky from the top down. Never near white: shots must show against it.
  const SKIES = {
    morning: () => [R.blue[3], R.blue[4], R.blue[4], R.blue[5], R.blue[5], R.hull[3]],
    noon: () => [R.blue[3], R.blue[3], R.blue[4], R.blue[4], R.blue[5], R.cyan[4]],
    evening: () => [R.violet[2], R.violet[3], R.blue[4], R.violet[5], R.violet[5], R.hull[3]],
    high: () => [R.blue[2], R.blue[3], R.blue[3], R.blue[4], R.violet[4], R.violet[5]]
  };
  const sky = name => function (ctx) {
    const bands = SKIES[name]();
    const each = H / bands.length;
    bands.forEach((color, i) => {
      block(ctx, 0, i * each, TILE, each + 1, color);
      // Thinning lines of each band reach into the other, so that the sky fades.
      if (!i) return;
      [6, 12, 20, 30].forEach((d, k) => {
        block(ctx, 0, i * each - d, TILE, 4 - k, color);
        block(ctx, 0, i * each + d, TILE, 4 - k, bands[i - 1]);
      });
    });
  };

  // A heap of cloud: a shaded underside, the body and a lit top.
  function cloud(ctx, x, y, size, tones) {
    const lumps = [[-1.5, 0.25, 0.65], [-0.75, -0.15, 0.9], [0.1, -0.4, 1.05], [0.95, -0.05, 0.85], [1.65, 0.3, 0.55]];
    for (const [dx, dy, k] of lumps) disc(ctx, x + dx * size, y + dy * size + 6, Math.round(k * size), tones[0]);
    for (const [dx, dy, k] of lumps) disc(ctx, x + dx * size, y + dy * size, Math.round(k * size * 0.94), tones[1]);
    for (const [dx, dy, k] of lumps) disc(ctx, x + dx * size - size * 0.15, y + dy * size - size * 0.2, Math.round(k * size * 0.5), tones[2]);
    block(ctx, x - size * 2, y + size * 0.55, size * 4, size * 0.3, tones[0]);
  }
  const clouds = (count, top, bottom, size, tones) => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = (i + rng() * 0.6) * TILE / count, y = top + rng() * (bottom - top), s = size * (0.7 + rng() * 0.6);
      const t = tones();
      wrap(x, px => cloud(ctx, px, y, s, t));
    }
  };
  const FAR = () => [R.blue[4], R.blue[5], R.hull[3]];
  const MIDDLE = () => [R.blue[5], R.hull[3], R.hull[4]];
  const DEEP = () => [R.violet[4], R.blue[4], R.blue[5]];
  const DUSK = () => [R.violet[3], R.violet[5], R.hull[3]];

  // A whole town far off, hung from balloons. Pale and without edges: it is scenery.
  const towns = count => function (ctx, rng) {
    const skin = [R.violet[5], R.blue[5], R.hull[3], R.violet[4]];
    for (let i = 0; i < count; i++) {
      const x = (i + rng() * 0.5) * TILE / count, y = 230 + rng() * 220, w = 100 + rng() * 90;
      const first = Math.floor(rng() * 4), tall = 60 + rng() * 50;
      wrap(x, px => {
        for (const [dx, r, c] of [[-w * 0.28, w * 0.24, 0], [w * 0.22, w * 0.3, 1]]) {
          const by = y - tall - r;
          disc(ctx, px + dx, by, Math.round(r), skin[(first + c) % 4]);
          block(ctx, px + dx - 1, by - r, 2, r * 2, R.blue[4]);
          for (const side of [-0.6, 0.6]) {
            for (let k = 0; k < tall + r * 0.3; k += 4) block(ctx, px + dx + side * r * (1 - k / (tall * 2.4)), by + r * 0.75 + k, 2, 4, R.blue[3]);
          }
        }
        block(ctx, px - w / 2, y, w, 10, R.blue[3]);
        for (let h = 8; h < w / 2; h += 8) block(ctx, px - w / 2 + h, y + 8 + h * 0.4, w - h * 2, 5, R.blue[3]);
        for (let k = 6; k < w - 20; k += 22) {
          const hh = 14 + (k * 7 + first * 11) % 22;
          block(ctx, px - w / 2 + k, y - hh, 16, hh, R.violet[4]);
          for (let r = 0; r < 5; r++) block(ctx, px - w / 2 + k + r * 1.6, y - hh - 5 + r, 16 - r * 3.2, 2, R.violet[3]);
          block(ctx, px - w / 2 + k + 6, y - hh + 5, 4, 5, R.hull[4]);
        }
      });
    }
  };

  // Long ropes with little flags across the sky.
  const lines = count => function (ctx, rng) {
    const flags = [R.red[5], R.gold[5], R.teal[5], R.violet[5]];
    for (let i = 0; i < count; i++) {
      const x = (i + rng() * 0.4) * TILE / count, y = 70 + rng() * 260, long = 260 + rng() * 200, sag = 30 + rng() * 50;
      wrap(x, px => {
        for (let k = 0; k <= long; k += 4) {
          const yy = y + Math.sin(k / long * Math.PI) * sag;
          block(ctx, px + k, yy, 4, 2, R.blue[3]);
          if (k % 36 === 16) for (let f = 0; f < 10; f += 2) block(ctx, px + k + f / 2, yy + 2 + f, 10 - f, 2, flags[(k / 4) % 4 | 0]);
        }
      });
    }
  };

  // Far masts with sails and slow propellers, each hung under its own small balloon.
  const masts = count => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = (i + rng() * 0.6) * TILE / count, y = 190 + rng() * 260;
      const turn = rng() * TAU;
      wrap(x, px => {
        disc(ctx, px, y - 92, 30, R.violet[5]);
        block(ctx, px - 2, y - 62, 3, 130, R.blue[3]);
        for (let k = 0; k < 70; k += 4) block(ctx, px + 2, y - 50 + k, 46 - k * 0.5, 4, k % 16 < 8 ? R.hull[4] : R.hull[3]);
        for (let a = 0; a < 3; a++) for (let d = 4; d < 34; d += 4) {
          block(ctx, px + Math.cos(turn + a / 3 * TAU) * d - 2, y + 74 + Math.sin(turn + a / 3 * TAU) * d - 2, 5, 5, R.blue[3]);
        }
        block(ctx, px - 20, y + 30, 40, 7, R.blue[3]);
      });
    }
  };

  SL.scenery = SL.scenery || [];
  SL.ground = SL.ground || [];
  const look = (n, light, mids) => {
    SL.scenery[n] = {
      day: sky(light), tint: ['cyan', 'blue', 'hull'], sky: ['deep', 'deep', 100 + n],
      mids: mids.map(([fn, speed], i) => ['w' + n + 'abc'[i], fn, speed])
    };
    const evening = light === 'evening' || light === 'high';
    SL.ground[n] = {
      deck: true, plate: 'rust', trim: 'gold', level: 0.36,
      roof: { balloon: true, plate: evening ? 'violet' : n % 2 ? 'red' : 'teal', trim: 'gold', level: 0.38 }
    };
  };
  // The deep clouds lie far below; higher up the layers thin out.
  const below = clouds(14, H - 90, H - 20, 62, DEEP);
  look(59, 'morning', [[clouds(9, 120, 520, 38, FAR), 0.08], [towns(4), 0.18], [below, 0.4]]);
  look(60, 'noon', [[clouds(7, 100, 460, 44, MIDDLE), 0.1], [towns(6), 0.22], [below, 0.42]]);
  look(61, 'noon', [[clouds(8, 140, 540, 40, FAR), 0.08], [lines(5), 0.24], [below, 0.46]]);
  look(62, 'morning', [[clouds(10, 300, 600, 52, MIDDLE), 0.12], [masts(5), 0.22], [below, 0.4]]);
  look(63, 'noon', [[clouds(8, 120, 500, 46, MIDDLE), 0.06], [towns(3), 0.12], [below, 0.24]]);
  look(64, 'evening', [[clouds(10, 380, 640, 54, DUSK), 0.12], [towns(5), 0.2], [below, 0.44]]);
  look(65, 'evening', [[clouds(8, 110, 460, 40, DUSK), 0.08], [lines(6), 0.22], [below, 0.42]]);
  look(66, 'noon', [[clouds(7, 120, 520, 44, FAR), 0.08], [masts(7), 0.22], [below, 0.46]]);
  look(67, 'high', [[clouds(6, 260, 560, 40, DUSK), 0.08], [towns(3), 0.14], [below, 0.36]]);
  look(68, 'high', [[clouds(7, 180, 560, 48, DUSK), 0.06], [masts(3), 0.12], [below, 0.24]]);

  // ---- the wind ------------------------------------------------------------------------

  const SCRAPS = () => [R.red[4], R.olive[4], R.gold[4], R.violet[3], R.green[4]];
  // A streak: pale, with a deeper line under it so that it shows on cloud and sky alike.
  function streak(gfx, ctx, x, y, dx) {
    const w = dx ? 22 : 3, h = dx ? 3 : 22;
    gfx.rect(ctx, x - w / 2, y - h / 2, w, h, R.hull[7]);
    gfx.rect(ctx, x - w / 2 + (dx ? 0 : 3), y - h / 2 + (dx ? 3 : 0), dx ? w : 2, dx ? 2 : h, R.blue[2]);
  }
  // A leaf or a scrap of cloth, turning over as it goes.
  function scrap(gfx, ctx, x, y, i, time) {
    const colors = SCRAPS(), flat = Math.floor((time + i * 7) / 6) % 3;
    gfx.rect(ctx, x - 5, y - 4, flat === 1 ? 5 : 10, flat === 2 ? 4 : 8, OUT);
    gfx.rect(ctx, x - 4, y - 3, flat === 1 ? 3 : 8, flat === 2 ? 2 : 6, colors[i % colors.length]);
  }

  // Streaks and scraps inside one stream, moving the way it blows.
  function flow(gfx, ctx, z, time, count) {
    const x0 = Math.max(0, z.x0), x1 = Math.min(C.width, z.x1), w = x1 - x0, h = z.y1 - z.y0;
    if (w <= 0) return;
    const along = z.x ? w : h, dir = Math.sign(z.x || z.y);
    for (let i = 0; i < count; i++) {
      const across = ((i * 0.618034) % 1) * 0.92 + 0.04;
      const way = (time * (8 + i % 4) + i * 211) % along;
      const at = dir > 0 ? way : along - way;
      const x = z.x ? x0 + at : x0 + across * w, y = z.x ? z.y0 + across * h : z.y0 + at;
      if (i % 4 === 3) scrap(gfx, ctx, x, y, i, time);
      else streak(gfx, ctx, x, y, !!z.x);
    }
  }

  // The lane of a bellows that is filling: a broken edge, and arrows the way it will blow.
  function lane(gfx, ctx, z, time) {
    const x0 = Math.max(0, z.x0), x1 = Math.min(C.width, z.x1), top = z.y0, bottom = z.y1;
    const on = Math.floor(time / 8) % 2;
    const color = on ? R.hull[7] : R.gold[6];
    if (z.x) {
      for (let x = x0 + 8; x < x1; x += 40) {
        gfx.rect(ctx, x, top, 20, 3, color);
        gfx.rect(ctx, x, bottom - 3, 20, 3, color);
      }
    } else {
      for (let y = top + 8; y < bottom; y += 40) {
        gfx.rect(ctx, x0, y, 3, 20, color);
        gfx.rect(ctx, x1 - 3, y, 3, 20, color);
      }
    }
    const dir = Math.sign(z.x || z.y);
    for (let i = 0; i < 4; i++) {
      const cx = z.x ? x0 + (x1 - x0) * (i + 0.5) / 4 : (x0 + x1) / 2;
      const cy = z.x ? (top + bottom) / 2 : top + (bottom - top) * (i + 0.5) / 4;
      for (let k = 0; k < 14; k += 4) {
        const tipX = z.x ? cx + dir * (7 - k) : cx, tipY = z.y ? cy + dir * (7 - k) : cy;
        for (const side of [-1, 1]) {
          gfx.rect(ctx, (z.x ? tipX : tipX + side * k) - 2, (z.y ? tipY : tipY + side * k) - 2, 5, 5, OUT);
          gfx.rect(ctx, (z.x ? tipX : tipX + side * k) - 1, (z.y ? tipY : tipY + side * k) - 1, 3, 3, color);
        }
      }
    }
  }

  // All of the wind, drawn over the ground and under all that flies.
  function wind(gfx, ctx, world, time) {
    for (const e of world.enemies) {
      if (e.gale && e.gale.phase === 'fill' && !e.dead) lane(gfx, ctx, SL.wind.zone(e), time);
      if (e.warning && e.type === 'airpump') ring(gfx, ctx, e, SL.enemies.PUMP.reach, time, false);
    }
    const b = world.boss;
    for (const z of world.streams) {
      if (z.radial) ring(gfx, ctx, { x: z.cx, y: z.cy }, z.r, time, true);
      else flow(gfx, ctx, z, time, z.x && z.y1 - z.y0 > 400 ? 24 : 14);
    }
    if (b && b.coming && !b.dying) {
      lane(gfx, ctx, { x0: 40, x1: b.x - 200, y0: C.play.top + 60, y1: C.play.bottom - 60, x: b.coming, y: 0 }, time);
    }
  }

  // The reach of a pump: marks that draw inwards while it sucks, and only a ring before.
  function ring(gfx, ctx, e, reach, time, drawing) {
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * TAU;
      const r = drawing ? reach - ((time * 6 + i * 47) % (reach - 60)) : reach;
      const x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r;
      if (y < C.play.top || y > C.play.bottom) continue;
      if (drawing) streak(gfx, ctx, x, y, Math.abs(Math.cos(a)) > 0.7);
      else gfx.rect(ctx, x - 3, y - 3, 6, 6, Math.floor(time / 8) % 2 ? R.gold[6] : R.hull[7]);
    }
  }

  // A shot that has been blown back: white and blue with a tail, no longer magenta.
  function turnedShot(gfx, ctx, b, time) {
    const x = Math.round(b.x), y = Math.round(b.y);
    for (let i = 1; i <= 4; i++) gfx.rect(ctx, x - i * 9 - 4, y - 2 + (i + Math.floor(time / 4)) % 2, 7, 3, i < 3 ? R.cyan[6] : R.blue[5]);
    gfx.blit(ctx, pic(gfx, 'turned', 17, 17, p => {
      p.sphere(8.5, 8.5, 6, 'cyan', 0.7);
      p.rect(7, 7, 3, 3, 'hull', 1, { bevel: 0, grad: 0 });
    }), x, y);
  }

  // The dark round that an item lies on, against the clouds. Painted once.
  function backing(gfx, ctx, x, y) {
    gfx.blit(ctx, pic(gfx, 'itemback', 46, 46, p => {
      p.ellipse(23, 23, 20, 20, 'night', 0.3, { bevel: 0, grad: 0 });
    }), x, y);
  }

  // ---- the figures -----------------------------------------------------------------------

  const flashing = t => t.e.flash > 2 && Math.floor(t.time / 3) % 2;
  const put = (t, img, dx, dy) => {
    if (flashing(t)) t.ctx.globalAlpha = 0.55;
    t.gfx.blit(t.ctx, img, t.x + (dx || 0), t.y + (dy || 0));
    t.ctx.globalAlpha = 1;
  };
  // Twisted rope: short lengths with a gold turn in each, few enough to be cheap.
  const rope = (gfx, ctx, x0, y0, x1, y1) => {
    const long = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(long / 14));
    const link = pic(gfx, 'link', 7, 7, p => {
      p.rect(1, 1, 5, 5, 'gold', 0.5);
    });
    for (let i = 0; i <= n; i++) gfx.blit(ctx, link, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n);
    // A thin core joins the turns.
    for (let i = 0; i < n; i++) gfx.rect(ctx, x0 + (x1 - x0) * (i + 0.5) / n, y0 + (y1 - y0) * (i + 0.5) / n, 3, 3, OUT);
  };
  // A balloon of sewn cloth with a band round it.
  const balloon = (gfx, rx, ry, ramp) => pic(gfx, 'balloon' + rx + 'x' + ry + ramp, rx * 2 + 4, ry * 2 + 4, p => {
    p.ellipse(rx + 2, ry + 2, rx, ry, ramp, 0.5, { bevel: 0.16, grad: 0.34 });
    for (const k of [-0.55, 0, 0.55]) {
      for (let a = -1; a <= 1; a += 0.04) p.set(rx + 2 + rx * k * Math.sqrt(1 - a * a), ry + 2 + ry * a, R[ramp][2]);
    }
    p.rect(rx * 0.25, ry + 1, rx * 1.5 + 4, 4, 'gold', 0.5);
    p.ellipse(rx * 0.6 + 2, ry * 0.5 + 2, rx * 0.18, ry * 0.13, ramp, 0.86, { bevel: 0, grad: 0 });
  });
  // A propeller seen from the side: a hub and blades that flick round.
  function propeller(gfx, ctx, x, y, r, time) {
    const k = Math.floor(time / 2) % 4, len = [r, r * 0.65, r * 0.3, r * 0.65][k];
    gfx.rect(ctx, x - 3, y - len - 1, 7, len * 2 + 3, OUT);
    gfx.rect(ctx, x - 2, y - len, 5, len * 2 + 1, R.gold[5]);
    gfx.disc(ctx, x, y, 5, OUT);
    gfx.disc(ctx, x, y, 3, R.gold[7]);
  }

  // The nozzle and body of a bellows, from the deck or the balloon it sits on.
  function bellowsFigure(t) {
    const { gfx, ctx, x, y, e, time } = t;
    const side = e.side || 1, g = e.gale;
    const swell = !g ? 0 : g.phase === 'fill' ? 1 - g.left / SL.wind.WIND.fill : g.phase === 'blow' ? 0.15 : 0;
    const wide = 30 + Math.round(swell * 28);
    // Boards below, then folds of leather, then the brass mouth.
    const at = dy => y + side * dy;
    for (let k = 0; k < 4; k++) {
      const w = wide * 2 - (k % 2 ? 16 : 0), top = at(14 + k * 8) - 4;
      gfx.rect(ctx, x - w / 2 - 2, top - 1, w + 4, 10, OUT);
      gfx.rect(ctx, x - w / 2, top, w, 8, k % 2 ? R.rust[2] : R.rust[4]);
    }
    put(t, plate(gfx, 84, 12, 'rust', 0.34), 0, side * 46);
    put(t, pic(gfx, 'mouth' + side, 60, 30, p => {
      if (side > 0) p.poly([[3, 2], [57, 2], [42, 27], [18, 27]], 'gold', 0.5);
      else p.poly([[18, 2], [42, 2], [57, 27], [3, 27]], 'gold', 0.5);
      p.rect(8, side > 0 ? 4 : 20, 44, 5, 'gun', 0.22);
    }), 0, -side * 2);
    if (g && g.reversed > 0) countdown(gfx, ctx, x, y, g.reversed / SL.wind.WIND.reversed);
    else if (g && g.hits) gfx.glow(ctx, x, y, 22, R.gold[5]);
    if (swell > 0.5 && Math.floor(time / 6) % 2) gfx.rect(ctx, x - 4, at(-22) - 4, 8, 8, R.gold[7]);
  }
  // A gold ring that runs out while a bellows blows the other way.
  function countdown(gfx, ctx, x, y, k) {
    for (let i = 0; i < 24; i++) {
      if (i / 24 >= k) continue;
      const a = i / 24 * TAU - Math.PI / 2;
      gfx.rect(ctx, x + Math.cos(a) * 36 - 3, y + Math.sin(a) * 36 - 3, 7, 7, OUT);
      gfx.rect(ctx, x + Math.cos(a) * 36 - 2, y + Math.sin(a) * 36 - 2, 5, 5, R.gold[6]);
    }
  }

  const painters = {
    bellows: bellowsFigure,
    bigfan(t) {
      const { gfx, ctx, x, y, e, time } = t;
      const dir = e.dir || -1;
      // It flies on two propellers of its own.
      for (const dx of [-26, 26]) {
        gfx.rect(ctx, x + dx - 2, y - 82, 5, 26, OUT);
        const w = [22, 14, 6, 14][Math.floor(time / 2 + (dx > 0 ? 2 : 0)) % 4];
        gfx.rect(ctx, x + dx - w - 1, y - 85, w * 2 + 2, 7, OUT);
        gfx.rect(ctx, x + dx - w, y - 84, w * 2, 5, R.gold[5]);
      }
      put(t, pic(gfx, 'fancase', 100, 124, p => {
        p.ellipse(50, 62, 46, 58, 'rust', 0.4);
        p.ellipse(50, 62, 36, 48, 'gun', 0.2, { bevel: -0.2 });
        rivets(p, [[50, 8], [50, 116], [8, 62], [92, 62]]);
      }));
      const turn = time * (e.gale && e.gale.phase === 'blow' ? 0.5 : e.gale && e.gale.phase === 'fill' ? 0.28 : 0.08);
      for (let a = 0; a < 4; a++) for (let d = 8; d < 40; d += 6) {
        const bx = x + Math.cos(turn + a / 4 * TAU) * d * 0.75, by = y + Math.sin(turn + a / 4 * TAU) * d;
        gfx.rect(ctx, bx - 4, by - 4, 9, 9, d > 30 ? R.hull[4] : R.hull[6]);
      }
      put(t, ball(gfx, 11, 'gold', 0.5));
      put(t, plate(gfx, 14, 40, 'gold', 0.46), dir * 48, 0);
      if (e.gale && e.gale.reversed > 0) countdown(gfx, ctx, x, y, e.gale.reversed / SL.wind.WIND.reversed);
    },
    airpump(t) {
      const { gfx, e, time } = t;
      const side = e.side || 1;
      const deep = e.suck ? 6 : e.warning ? Math.round(Math.sin(time / 3) * 5) : 0;
      put(t, plate(gfx, 70, 30, 'rust', 0.38), 0, side * 20);
      put(t, ball(gfx, 30 + deep, 'teal', 0.42), 0, -side * 2);
      put(t, pic(gfx, 'pumpmouth', 40, 40, p => {
        p.sphere(20, 20, 17, 'gold', 0.5);
        p.sphere(20, 20, 10, 'gun', 0.16);
      }), 0, -side * 14);
      if (e.warning || e.suck) gfx.glow(t.ctx, t.x, t.y - side * 14, 22, R.gold[5]);
    },
    bailiff(t) {
      const { gfx, ctx, x, y, e, time } = t;
      if (e.t < 90) return;
      put(t, pic(gfx, 'bailiff', 64, 40, p => {
        p.poly([[4, 22], [18, 10], [48, 10], [60, 20], [48, 34], [16, 34]], 'violet', 0.44);
        p.rect(22, 2, 18, 12, 'gun', 0.4);
        p.rect(18, 12, 26, 3, 'gold', 0.55);
        p.rect(44, 18, 10, 6, 'gold', 0.6);
        p.lamp(52, 26, 'gold', true);
        wear(p, 64, 40, 'violet', 5);
      }));
      propeller(gfx, ctx, x - 34, y + 2, 16, time);
      if (e.loot) {
        put(t, pic(gfx, 'sack', 26, 26, p => {
          p.sphere(13, 15, 10, 'gold', 0.46);
          p.rect(9, 2, 8, 6, 'rust', 0.5);
        }), 4, 26);
      }
    },
    skiff(t) {
      const { gfx, ctx, x, y } = t;
      rope(gfx, ctx, x - 16, y + 10, x - 8, y - 28);
      rope(gfx, ctx, x + 22, y + 10, x + 8, y - 28);
      put(t, balloon(gfx, 20, 16, 'teal'), 0, -40);
      put(t, cloth(gfx, 30, 24, 'hull', 'red', 8), 14, -4);
      put(t, pic(gfx, 'skiffhull', 76, 30, p => {
        p.poly([[2, 4], [72, 4], [58, 24], [20, 26]], 'rust', 0.46);
        p.line(6, 11, 68, 11, R.rust[2]);
        p.rect(2, 3, 70, 4, 'gold', 0.5);
      }), 0, 16);
      put(t, ball(gfx, 9, 'rust', 0.7), -20, 4);
      put(t, plate(gfx, 22, 7, 'gun', 0.4), -36, 10);
    },
    skymine(t) {
      const { gfx, ctx, x, y, time } = t;
      rope(gfx, ctx, x, y - 6, x, y + 4);
      put(t, balloon(gfx, 11, 12, 'red'), 0, -18);
      put(t, pic(gfx, 'skymine', 30, 30, p => {
        for (const [a, b] of [[15, 1], [15, 27], [1, 15], [27, 15]]) p.rect(a - 1, b - 1, 4, 4, 'gold', 0.6);
        p.sphere(15, 15, 11, 'gun', 0.34);
      }), 0, 9);
      gfx.rect(ctx, x - 2, y + 7, 4, 4, Math.floor(time / 10) % 2 ? R.red[6] : R.gold[6]);
    },
    dragonkite(t) {
      const { gfx, ctx, x, y, e, time } = t;
      // The long rope up to where it is held.
      rope(gfx, ctx, e.ax === undefined ? x : e.ax + 60, C.play.top, x + 20, y - 16);
      // A tail of paper scales that ripples behind.
      for (let i = 1; i <= 5; i++) {
        put(t, ball(gfx, 13 - i * 2, i % 2 ? 'red' : 'gold', 0.48), 42 + i * 18, Math.round(Math.sin(time / 9 - i) * 8));
      }
      put(t, pic(gfx, 'dragonwing', 60, 46, p => {
        p.poly([[4, 44], [40, 2], [56, 40], [34, 32]], 'gold', 0.46);
        p.line(8, 42, 40, 5, R.rust[2]);
        p.line(40, 5, 38, 32, R.rust[2]);
      }), 10, -24);
      put(t, pic(gfx, 'dragonbody', 112, 52, p => {
        p.poly([[2, 24], [26, 8], [44, 16], [96, 20], [108, 30], [90, 42], [42, 40], [24, 34], [6, 36], [18, 28]], 'red', 0.44);
        p.poly([[24, 8], [36, 0], [36, 14]], 'gold', 0.6);
        for (let k = 50; k < 96; k += 12) p.poly([[k, 22], [k + 7, 12], [k + 11, 22]], 'gold', 0.5);
        p.lamp(25, 18, 'gold', true);
        p.line(4, 30, 20, 30, OUT);
      }));
    },
    propdrone(t) {
      const { gfx, ctx, x, y, e, time } = t;
      put(t, pic(gfx, 'propdrone', 52, 44, p => {
        p.sphere(26, 22, 19, 'violet', 0.44);
        p.rect(2, 17, 14, 10, 'gun', 0.4);
        p.sphere(30, 20, 7, 'gold', 0.55);
        p.lamp(30, 20, 'gold', true);
      }));
      propeller(gfx, ctx, x - 30, y, 24, e.gale && e.gale.phase === 'blow' ? time * 2 : time);
      rope(gfx, ctx, x, y - 18, x, y - 30);
      const w = [20, 12, 5, 12][Math.floor(time / 2) % 4];
      gfx.rect(ctx, x - w - 1, y - 33, w * 2 + 2, 7, OUT);
      gfx.rect(ctx, x - w, y - 32, w * 2, 5, R.gold[5]);
    },
    airtap(t) {
      const { gfx, time } = t;
      put(t, plate(gfx, 22, 56, 'gun', 0.5), 6, 6);
      put(t, plate(gfx, 30, 12, 'gold', 0.5), -14, -6);
      put(t, pic(gfx, 'tapwheel', 40, 40, p => {
        p.sphere(20, 20, 17, 'red', 0.5);
        p.sphere(20, 20, 10, 'gun', 0.24);
        p.rect(3, 18, 34, 4, 'red', 0.55);
        p.rect(18, 3, 4, 34, 'red', 0.55);
      }), 6, -24);
      put(t, plate(gfx, 14, 16, 'gold', 0.55), -24, 8);
      if (Math.floor(time / 20) % 2) gfx.glow(t.ctx, t.x - 24, t.y + 8, 14, R.gold[5]);
    },
    familyballoon(t) {
      const { gfx, ctx, x, y, time } = t;
      const bob = Math.round(Math.sin(time / 25) * 3);
      // All of it lies within what a shot can hit, the rope box at the foot too.
      rope(gfx, ctx, x - 16, y - 40 + bob, x - 10, y - 12 + bob);
      rope(gfx, ctx, x + 16, y - 40 + bob, x + 10, y - 12 + bob);
      put(t, balloon(gfx, 28, 24, 'gold'), 0, -54 + bob);
      // Three heads over the rim of the basket.
      for (const [dx, r] of [[-11, 6], [2, 7], [13, 4]]) put(t, ball(gfx, r, 'rust', 0.76), dx, -14 + bob);
      put(t, plate(gfx, 40, 18, 'rust', 0.46), 0, -2 + bob);
      rope(gfx, ctx, x, y + 8 + bob, x, y + 18);
      put(t, plate(gfx, 30, 16, 'gun', 0.4), 0, 20);
    },
    airmeter(t) {
      const { gfx, ctx, x, y, e, time } = t;
      for (const [dx, ramp] of [[-52, 'red'], [4, 'gold'], [62, 'teal']]) {
        rope(gfx, ctx, x + dx, y - 120, x + dx * 0.4, y - 70);
        put(t, balloon(gfx, 30, 36, ramp), dx, -150);
      }
      put(t, pic(gfx, 'meterframe', 176, 186, p => {
        p.rect(16, 8, 144, 170, 'rust', 0.4);
        p.rect(4, 2, 168, 14, 'gold', 0.5);
        p.rect(4, 170, 168, 14, 'gold', 0.5);
        p.rect(104, 30, 44, 60, 'gun', 0.24, { bevel: -0.2 });
        for (let k = 36; k < 86; k += 12) p.rect(110, k, 32, 7, 'hull', 0.7);
        for (let k = 30; k < 170; k += 30) p.sphere(24, k, 3, 'gold', 0.62);
        wear(p, 176, 186, 'rust', 23);
      }));
      put(t, ball(gfx, e.bare ? 44 : 40, 'gold', 0.46), -60, -16);
      put(t, ball(gfx, e.bare ? 34 : 30, 'hull', 0.74), -60, -16);
      const a = -2.4 + (1 - e.hp / e.maxHp) * 3.4 + Math.sin(time / 7) * 0.12;
      for (let d = 2; d < 27; d += 3) gfx.rect(ctx, x - 60 + Math.cos(a) * d - 2, y - 16 + Math.sin(a) * d - 2, 5, 5, R.red[3]);
      if (e.mode === 'work') gfx.glow(ctx, x - 60, y - 16, 56, R.red[4]);
    },
    winch(t) {
      const { gfx, ctx, x, y, e, time } = t;
      for (const dx of [-40, 50]) {
        rope(gfx, ctx, x + dx, y - 140, x + dx, y - 96);
        put(t, balloon(gfx, 40, 44, dx < 0 ? 'red' : 'teal'), dx, -176);
      }
      put(t, pic(gfx, 'winchframe', 176, 206, p => {
        p.poly([[20, 4], [156, 4], [170, 200], [120, 202], [108, 60], [68, 60], [56, 202], [6, 200]], 'rust', 0.4);
        p.rect(2, 2, 172, 18, 'gun', 0.44);
        p.rect(30, 176, 116, 16, 'gun', 0.4);
        for (let k = 14; k < 172; k += 28) p.sphere(k, 11, 3.5, 'gold', 0.62);
        wear(p, 176, 206, 'rust', 41);
      }));
      // The drum and the rope wound on it, turning.
      put(t, ball(gfx, e.bare ? 44 : 40, 'gun', 0.34), -62, 20);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU + time / 30;
        gfx.rect(ctx, x - 62 + Math.cos(a) * 30 - 3, y + 20 + Math.sin(a) * 30 - 3, 7, 7, R.gold[4]);
      }
      put(t, ball(gfx, 18, 'gold', 0.58), -62, 20);
      if (e.mode === 'work') gfx.glow(ctx, x - 62, y + 20, 56, R.red[4]);
    },
    valve(t) {
      const { gfx, ctx, x, y, world, time } = t;
      const b = world.boss;
      // It is held by a rope from the machine it belongs to.
      if (b) rope(gfx, ctx, x + 20, y - 10, b.x - 100, b.y + 150);
      put(t, plate(gfx, 18, 60, 'gun', 0.46), 20, 16);
      put(t, pic(gfx, 'valve', 56, 56, p => {
        p.sphere(28, 28, 24, 'gold', 0.46);
        p.sphere(28, 28, 15, 'gun', 0.22);
        p.rect(6, 25, 44, 6, 'gold', 0.6);
        p.rect(25, 6, 6, 44, 'gold', 0.6);
      }));
      if (b && b.turned > 0) countdown(gfx, ctx, x, y, b.turned / SL.windbosses.VALVE.turned);
      else if (Math.floor(time / 20) % 2) gfx.glow(ctx, x, y, 34, R.gold[5]);
    }
  };

  SL.actorPainters = Object.assign(SL.actorPainters || {}, painters);

  // ---- the bosses --------------------------------------------------------------------------

  const artist = (link, body, part) => gfx => ({
    draw(ctx, world, time) {
      const b = world.boss;
      body(gfx, ctx, Math.round(b.x), Math.round(b.y), time, b, world);
      SL.rig.parts(gfx, ctx, b, time, {
        link, hatch: 'rust',
        draw: (p, flash) => {
          if (flash) ctx.globalAlpha = 0.6;
          part(gfx, ctx, p, time, b);
          ctx.globalAlpha = 1;
        }
      });
      // A part behind its shutter of striped cloth.
      for (const p of b.parts) {
        if (p.hp > 0 && p.closed && p.phase === b.phase && !b.entering && !b.pause && !b.dying) {
          gfx.blit(ctx, cloth(gfx, p.w, p.h - 4, 'violet', 'gun', 14), p.x, p.y);
        }
      }
    },
    smoke: (world, effects, clock) => SL.rig.smoke(world.boss, effects, clock)
  });

  SL.bossArtists = SL.bossArtists || {};
  SL.bossArtists.collector = artist('brass', (gfx, ctx, x, y, time) => {
    // A tax office of wood and brass under two great balloons.
    for (const [dx, ramp] of [[-50, 'red'], [90, 'gold']]) {
      rope(gfx, ctx, x + dx - 30, y - 200, x + dx - 10, y - 150);
      rope(gfx, ctx, x + dx + 30, y - 200, x + dx + 10, y - 150);
      gfx.blit(ctx, balloon(gfx, 66, 56, ramp), x + dx, y - 250);
    }
    gfx.blit(ctx, pic(gfx, 'collectorbody', 250, 380, p => {
      p.poly([[40, 40], [210, 30], [244, 110], [244, 300], [200, 360], [60, 370], [20, 280], [24, 110]], 'rust', 0.42);
      p.poly([[30, 44], [125, 4], [220, 36]], 'violet', 0.42);
      for (const py of [90, 200, 308]) {
        p.rect(30, py, 210, 14, 'gold', 0.46);
        for (let k = 42; k < 232; k += 24) p.sphere(k, py + 7, 3.5, 'gold', 0.66);
      }
      for (const [wx, wy] of [[74, 122], [150, 122], [74, 232], [150, 232]]) {
        p.rect(wx, wy, 52, 52, 'gun', 0.24, { bevel: -0.2 });
        p.rect(wx + 6, wy + 8, 40, 36, 'gold', 0.66);
        p.rect(wx + 24, wy + 4, 4, 44, 'rust', 0.34);
      }
      wear(p, 250, 380, 'rust', 51);
    }), x + 30, y - 10);
    // The belly: a pipe mouth that puffs.
    gfx.blit(ctx, ball(gfx, 30 + Math.round(Math.sin(time / 30) * 4), 'teal', 0.42), x + 10, y + 192);
  }, (gfx, ctx, p, time) => {
    if (p.id.startsWith('horn')) {
      gfx.blit(ctx, pic(gfx, 'horn', 88, 74, q => {
        q.poly([[4, 4], [40, 24], [84, 22], [84, 52], [40, 50], [4, 70]], 'gold', 0.5);
        q.ellipse(12, 37, 9, 30, 'gun', 0.18);
      }), p.x, p.y);
    } else if (p.id.startsWith('tank')) {
      gfx.blit(ctx, ball(gfx, 29, 'teal', 0.5), p.x, p.y);
      gfx.blit(ctx, plate(gfx, 60, 10, 'gold', 0.5), p.x, p.y);
    } else {
      gfx.blit(ctx, ball(gfx, 46, 'gold', 0.42), p.x, p.y);
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + time / 40;
        gfx.blit(ctx, ball(gfx, 6, 'gun', 0.4), p.x + Math.cos(a) * 28, p.y + Math.sin(a) * 28);
      }
      gfx.blit(ctx, plate(gfx, 22, 30, 'red', 0.5), p.x, p.y);
    }
  });

  SL.bossArtists.landlord = artist('chain', (gfx, ctx, x, y, time, b) => {
    // The airship: a long striped envelope, the great bellows in its side and a gondola.
    gfx.blit(ctx, pic(gfx, 'envelope', 440, 190, p => {
      p.ellipse(220, 95, 214, 88, 'violet', 0.46, { bevel: 0.16, grad: 0.36 });
      for (const k of [-0.72, -0.36, 0, 0.36, 0.72]) {
        for (let a = -1; a <= 1; a += 0.008) {
          const yy = 95 + 88 * k * Math.sqrt(1 - a * a);
          p.set(220 + 214 * a, yy, R.gold[4]);
          p.set(220 + 214 * a, yy + 1, R.gold[5]);
        }
      }
      p.ellipse(120, 52, 46, 16, 'violet', 0.8, { bevel: 0, grad: 0 });
    }), x + 60, y - 235);
    for (const dx of [-90, 20, 130]) rope(gfx, ctx, x + dx, y - 150, x + dx * 0.6 + 20, y - 90);
    gfx.blit(ctx, pic(gfx, 'gondola', 260, 330, p => {
      p.poly([[34, 20], [238, 8], [256, 150], [230, 300], [90, 322], [20, 250], [14, 90]], 'rust', 0.42);
      p.rect(20, 20, 228, 16, 'gold', 0.5);
      p.rect(28, 270, 210, 16, 'gold', 0.46);
      for (let k = 40; k < 238; k += 24) p.sphere(k, 28, 3.5, 'gold', 0.68);
      for (const wx of [60, 120, 180]) {
        p.sphere(wx, 66, 17, 'gold', 0.5);
        p.sphere(wx, 66, 10, 'cyan', 0.55);
      }
      wear(p, 260, 330, 'rust', 63);
    }), x + 40, y + 70);
    // The bellows breathes: it swells as it fills and sinks as it blows.
    const full = b.coming ? 1 : b.breath ? (b.breath.x > 0 ? 0.75 : 0.15) : 0.45;
    const wide = Math.round(60 + full * 44);
    // Folds of leather between two boards with brass studs.
    for (let k = 0; k < 10; k++) {
      const w = wide - (k % 2 ? 22 : 0), top = y + 18 + k * 12;
      gfx.rect(ctx, x + 56 - w - 2, top - 1, w * 2 + 4, 14, OUT);
      gfx.rect(ctx, x + 56 - w, top, w * 2, 12, k % 2 ? R.red[2] : R.red[4]);
      gfx.rect(ctx, x + 56 - w, top, w * 2, 3, k % 2 ? R.red[3] : R.red[5]);
    }
    for (const top of [y + 4, y + 136]) {
      gfx.blit(ctx, plate(gfx, 220, 20, 'rust', 0.44), x + 56, top + 6);
      for (let dx = -96; dx <= 96; dx += 32) gfx.blit(ctx, ball(gfx, 4, 'gold', 0.66), x + 56 + dx, top + 6);
    }
    propeller(gfx, ctx, x + 200, y + 40, 60, time);
  }, (gfx, ctx, p, time) => {
    if (p.id.startsWith('gun')) {
      gfx.blit(ctx, plate(gfx, 70, 40, 'gun', 0.46), p.x + 4, p.y);
      gfx.blit(ctx, plate(gfx, 30, 14, 'gold', 0.5), p.x - 36, p.y);
      propeller(gfx, ctx, p.x + 40, p.y, 28, time);
    } else if (p.id.startsWith('air')) {
      gfx.blit(ctx, balloon(gfx, 31, 38, 'teal'), p.x, p.y);
    } else {
      gfx.blit(ctx, pic(gfx, 'office', 94, 88, q => {
        q.rect(4, 14, 86, 70, 'rust', 0.48);
        q.poly([[2, 16], [47, 2], [92, 16]], 'violet', 0.5);
        q.rect(16, 28, 62, 44, 'gold', 0.68);
        // The Chairman at his desk, under a tall hat.
        q.rect(36, 32, 22, 10, 'gun', 0.34);
        q.sphere(47, 50, 10, 'rust', 0.86);
        q.rect(32, 60, 30, 12, 'violet', 0.44);
        q.rect(16, 68, 62, 6, 'rust', 0.34);
      }), p.x, p.y);
    }
  });

  // The family that is caught once its rope is shot loose.
  function family(gfx, ctx, x, y) {
    gfx.blit(ctx, balloon(gfx, 13, 12, 'gold'), x, y - 8);
    gfx.rect(ctx, x - 10, y + 7, 20, 10, OUT);
    gfx.rect(ctx, x - 9, y + 8, 18, 8, R.rust[4]);
    for (const dx of [-5, 0, 5]) gfx.disc(ctx, x + dx, y + 6, 2, R.rust[7]);
  }

  // ---- the victory scene -----------------------------------------------------------

  // A town on its deck: houses with lit windows and roofs, a hull of boards under it.
  const town = (gfx, n) => pic(gfx, 'town' + n, 136, 70, p => {
    for (let h = 0; h < 4; h++) {
      const x = 10 + h * 30, tall = 20 + (h * 11 + n * 7) % 18, top = 46 - tall;
      p.rect(x, top, 24, tall, h % 2 ? 'hull' : 'rust', h % 2 ? 0.55 : 0.68);
      p.poly([[x - 3, top + 1], [x + 12, top - 11], [x + 27, top + 1]], (h + n) % 2 ? 'red' : 'teal', 0.46);
      for (const dx of [4, 14]) p.rect(x + dx, top + 6, 6, 8, 'gold', 0.78, { bevel: -0.15 });
    }
    p.rect(1, 45, 134, 7, 'rust', 0.5);
    p.poly([[4, 52], [132, 52], [108, 68], [28, 68]], 'rust', 0.34);
    for (let x = 14; x < 124; x += 12) p.line(x, 53, x + 4, 66, R.rust[1]);
    p.line(4, 59, 132, 59, R.gold[3]);
  });

  let heaven = null;
  function victory(gfx, ctx, t, width, height) {
    // The sky is painted once.
    if (!heaven) {
      heaven = gfx.canvas(width, height);
      const c = heaven.getContext('2d');
      const bands = [R.blue[3], R.blue[4], R.blue[4], R.blue[5], R.blue[5], R.cyan[4], R.hull[3], R.hull[4]];
      const each = 400 / bands.length;
      bands.forEach((color, i) => {
        block(c, 0, i * each, width, i === bands.length - 1 ? height : each + 1, color);
        if (i) [4, 9, 15].forEach((d, k) => {
          block(c, 0, i * each - d, width, 3 - k, color);
          block(c, 0, i * each + d, width, 3 - k, bands[i - 1]);
        });
      });
      for (const [x, y, s] of [[120, 250, 26], [430, 120, 20], [640, 290, 30], [900, 220, 22]]) cloud(c, x, y, s, MIDDLE());
    }
    ctx.drawImage(heaven, 0, 0);
    gfx.glow(ctx, 800, 90, 90, R.gold[6]);
    gfx.blit(ctx, ball(gfx, 28, 'gold', 0.86), 800, 90);
    const colours = ['red', 'gold', 'violet', 'teal', 'orange'];
    for (let i = 0; i < 6; i++) {
      // Each town comes up in its turn on full balloons.
      const up = Math.max(0, Math.min(1, (t - i * 40) / 360));
      const x = 90 + i * 155, y = Math.round(430 - up * (195 - (i % 3) * 35) + Math.sin(t / 40 + i) * 3);
      for (const side of [-1, 1]) {
        for (const foot of [-14, 14]) rope(gfx, ctx, x + side * 30 + foot, y - 66, x + side * 44 + foot * 0.4, y - 4);
        gfx.blit(ctx, balloon(gfx, 30, 34, colours[(i + (side > 0 ? 2 : 0)) % 5]), x + side * 32, y - 98 - (side > 0 ? 8 : 0));
      }
      gfx.blit(ctx, town(gfx, i % 3), x, y);
    }
    // The clouds they have risen out of, drifting.
    for (let i = 0; i < 9; i++) cloud(ctx, (i * 130 + Math.floor(t / 6)) % (width + 240) - 120, 392 - (i * 23) % 30, 38, i % 2 ? MIDDLE() : FAR());
  }

  SL.windArt = { wind, turnedShot, family, backing, victory };
})(globalThis.SL || (globalThis.SL = {}));

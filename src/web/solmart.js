// How Solm looks: a bright sky and white dunes, the shade and what casts it, the sunbeams,
// the heat on the ship, and the figures of missions 7 and 8. Everything that can matter
// has a dark edge, so that it shows as well here as in the dark worlds.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const art = SL.art;
  const R = art.RAMPS;
  const TILE = 1920, H = C.height;
  const wrap = (x, draw) => { draw(x - TILE); draw(x); draw(x + TILE); };

  // ---- the sky and the land ---------------------------------------------------

  // The sky from the top down: each colour turns into the next through an ordered pattern
  // of dots, so that no bands show.
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const daySky = colors => function (ctx) {
    const span = H / (colors.length - 1);
    for (let y = 0; y < H; y += 4) {
      const at = Math.min(colors.length - 1.001, y / span), i = Math.floor(at), mix = Math.floor((at - i) * 16);
      ctx.fillStyle = colors[i];
      ctx.fillRect(0, y, TILE, 4);
      ctx.fillStyle = colors[i + 1];
      for (let k = 0; k < 4; k++) if (BAYER[(y / 4 & 3) * 4 + k] < mix) {
        for (let x = k * 4; x < TILE; x += 16) ctx.fillRect(x, y, 4, 4);
      }
    }
  };

  // A row of rounded dunes: a bright crest, a lit face that pales into haze, a shaded
  // side and the ripples the wind leaves. tones: [crest, face, haze, shaded].
  const dunes = (base, height, width, tones) => function (ctx, rng) {
    const [crest, face, haze, dark] = tones;
    for (let x = 0; x < TILE; x += width) {
      const w = width * (1.2 + rng() * 0.8), h = height * (0.45 + rng() * 0.55);
      wrap(x + rng() * 40, px => {
        for (let k = 0; k < w; k += 4) {
          const top = Math.round(base - Math.sin(Math.PI * k / w) * h), at = Math.round(px + k);
          const shaded = k > w * 0.58;
          ctx.fillStyle = shaded ? dark : face;
          ctx.fillRect(at, top, 4, H - top);
          ctx.fillStyle = crest;
          ctx.fillRect(at, top, 4, shaded ? 3 : 7);
          ctx.fillStyle = shaded ? face : haze;
          for (let r = 1; r < 4; r++) ctx.fillRect(at, Math.round(top + r * 15 + Math.sin((k + r * 31) / 23) * 5), 4, 2);
          ctx.fillStyle = haze;
          if (k % 8) ctx.fillRect(at, top + 64, 4, 4);
          ctx.fillRect(at, top + 72, 4, Math.max(0, H - top - 72));
        }
      });
    }
  };

  // Tents far off: folds in the cloth, a hem that sags, ropes to the sand.
  const tents = (base, count, cloth) => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = rng() * TILE, w = 60 + rng() * 90, h = 36 + rng() * 60, tone = cloth[i % cloth.length];
      wrap(x, px => {
        for (let k = 0; k < h; k += 4) {
          const half = Math.round(w / 2 * Math.pow(k / h, 1.35));
          const at = Math.round(px), y = Math.round(base - h + k);
          ctx.fillStyle = tone[0];
          ctx.fillRect(at - half, y, half, 4);
          ctx.fillStyle = tone[1];
          ctx.fillRect(at, y, half, 4);
          ctx.fillStyle = R.hull[5];
          for (const f of [-0.55, 0.3, 0.68]) ctx.fillRect(at + Math.round(half * f), y, 2, 4);
          ctx.fillStyle = R.hull[6];
          ctx.fillRect(at - half, y, 2, 4);
        }
        ctx.fillStyle = R.rust[4];
        ctx.fillRect(Math.round(px - 1), Math.round(base - h - 12), 3, 14);
        ctx.fillStyle = tone[0];
        ctx.fillRect(Math.round(px + 2), Math.round(base - h - 12), 11, 6);
        ctx.fillStyle = R.rust[5];
        for (let k = 0; k < 24; k += 4) {
          ctx.fillRect(Math.round(px - w / 2 - k), Math.round(base - 24 + k), 2, 4);
          ctx.fillRect(Math.round(px + w / 2 + k), Math.round(base - 24 + k), 2, 4);
        }
        // A dark doorway and the sand it stands on.
        ctx.fillStyle = R.rust[3];
        ctx.fillRect(Math.round(px - 6), Math.round(base - 16), 12, 16);
        ctx.fillStyle = R.hull[5];
        ctx.fillRect(Math.round(px - w / 2 - 20), Math.round(base), Math.round(w + 40), H - Math.round(base));
      });
    }
  };

  // Mirrors stuck aslant in the sand.
  const glints = (base, count) => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      // Broad dull panes, nothing like the small bright shapes of shots.
      const x = rng() * TILE, y = base + 30 + rng() * 80, h = 40 + rng() * 40;
      wrap(x, px => {
        // A frame, glass that pales upwards, a slanting sheen and a foot in the sand.
        for (let k = 0; k < h; k += 4) {
          const at = Math.round(px + k / 4), top = Math.round(y - k);
          ctx.fillStyle = R.rust[4];
          ctx.fillRect(at, top, 34, 4);
          ctx.fillStyle = k > h * 0.65 ? R.hull[5] : k > h * 0.3 ? R.hull[4] : R.hull[3];
          ctx.fillRect(at + 3, top, 28, k > h - 5 ? 2 : 4);
          ctx.fillStyle = R.hull[6];
          ctx.fillRect(at + 5 + k % 22, top, 5, 4);
        }
        ctx.fillStyle = R.rust[3];
        ctx.fillRect(Math.round(px + 14), Math.round(y), 6, 14);
        ctx.fillStyle = R.hull[5];
        ctx.fillRect(Math.round(px), Math.round(y + 12), 34, 5);
      });
    }
  };

  // Dial posts and counting frames of the meter yard, and the towers beyond.
  const posts = (base, step, tone) => function (ctx, rng) {
    for (let x = 0; x < TILE; x += step) {
      const h = 90 + rng() * 170, px = x + rng() * (step / 3);
      const left = Math.round(px), top = Math.round(base - h);
      const fill = (dx, dy, w, high, level) => {
        ctx.fillStyle = R[tone][level];
        ctx.fillRect(left + dx, top + dy, w, high);
      };
      // A round post with bands, and a round meter with a pale face on it.
      fill(0, 0, 14, H, 2);
      fill(2, 0, 4, H, 3);
      fill(11, 0, 3, H, 1);
      for (let k = 30; k < h; k += 46) fill(-2, k, 18, 5, 4);
      const disc = (r, level) => {
        for (let dy = -r; dy <= r; dy += 3) {
          const half = Math.round(Math.sqrt(r * r - dy * dy));
          fill(7 - half, dy - 18, half * 2, 3, level);
        }
      };
      disc(21, 2);
      disc(18, 4);
      disc(13, 6);
      fill(6, -28, 3, 11, 1);
      fill(6, -19, 9, 3, 1);
      fill(-6, -42, 26, 4, 3);
    }
  };

  const NOON = () => [R.blue[3], R.blue[4], R.blue[4], R.blue[5], R.hull[4], R.hull[5]];
  const LATE = () => [R.violet[3], R.violet[4], R.blue[5], R.hull[5], R.gold[6], R.gold[6]];
  const WELL = () => [R.rust[3], R.rust[4], R.gold[4], R.gold[5], R.gold[6], R.hull[7]];
  // Pale and hazy, so that the dark ground in front of them is not mistaken for them.
  const far = () => dunes(H - 170, 110, 300, [R.hull[6], R.hull[5], R.hull[5], R.hull[4]]);
  const near = () => dunes(H - 90, 100, 360, [R.hull[7], R.hull[6], R.hull[5], R.hull[5]]);
  const CLOTHS = () => [[R.red[6], R.red[5]], [R.teal[6], R.teal[5]], [R.orange[6], R.orange[5]], [R.violet[6], R.violet[5]]];

  SL.scenery = SL.scenery || [];
  // A scene of Solm paints its whole sky itself (`day`): no stars and no beacons under it.
  const look = (n, sky, mids) => {
    SL.scenery[n] = {
      day: daySky(sky()), tint: ['gold', 'cyan', 'rust'], sky: ['deep', 'deep', 100 + n],
      mids: mids.map(([fn, speed], i) => ['s' + n + 'abc'[i], fn, speed])
    };
  };
  look(29, NOON, [[far(), 0.15], [near(), 0.4]]);
  look(30, NOON, [[far(), 0.15], [tents(H - 90, 26, CLOTHS()), 0.45]]);
  look(31, NOON, [[far(), 0.12], [glints(H - 150, 34), 0.45]]);
  look(32, LATE, [[far(), 0.15], [posts(H - 80, 170, 'rust'), 0.4]]);
  look(33, LATE, [[posts(H - 130, 300, 'violet'), 0.15], [near(), 0.3]]);
  look(34, NOON, [[far(), 0.15], [tents(H - 100, 12, CLOTHS()), 0.4]]);
  look(35, NOON, [[far(), 0.12], [glints(H - 170, 18), 0.4]]);
  look(36, LATE, [[far(), 0.15], [glints(H - 140, 46), 0.45]]);
  look(37, WELL, [[posts(H - 120, 240, 'gold'), 0.2], [near(), 0.4]]);
  look(38, WELL, [[posts(H - 100, 320, 'gold'), 0.15], [tents(H - 80, 6, CLOTHS()), 0.3]]);

  SL.ground = SL.ground || [];
  // What can be flown into is dark red-brown sandstone, much darker than the dunes behind.
  for (let n = 29; n <= 38; n++) SL.ground[n] = { plate: 'rust', trim: 'gold', level: n % 10 === 2 ? 0.36 : 0.42, sand: true };

  // ---- shade and light --------------------------------------------------------

  // A disc is painted once and then laid down as a picture: a beam is made of many.
  const spots = new Map();
  function spot(gfx, ctx, x, y, r, color) {
    r = Math.round(r);
    const key = color + r;
    let img = spots.get(key);
    if (!img) {
      img = gfx.canvas(r * 2 + 1, r * 2 + 1);
      gfx.disc(img.getContext('2d'), r, r, r, color);
      spots.set(key, img);
    }
    ctx.drawImage(img, Math.round(x) - r, Math.round(y) - r);
  }

  function edged(gfx, ctx, x, y, w, h, color, rim) {
    gfx.rect(ctx, x - 2, y - 2, w + 4, h + 4, rim || art.BASE.outline);
    gfx.rect(ctx, x, y, w, h, color);
  }

  // Where the ground is under a place on the screen.
  function groundAt(world, x) {
    const data = world.level && world.level.data;
    return C.play.bottom - (data ? SL.level.floorAt(world.scrollX + x, data) : 0);
  }

  // Poles that carry a cloth, down to where they stand on the ground.
  function poles(gfx, ctx, world, left, w, y) {
    for (const px of [left + 6, left + w - 11]) {
      const foot = groundAt(world, px + 2);
      if (foot <= y) continue;
      gfx.rect(ctx, px - 1, y, 7, foot - y, art.BASE.outline);
      gfx.rect(ctx, px, y, 3, foot - y, R.rust[4]);
      gfx.rect(ctx, px + 3, y, 2, foot - y, R.rust[2]);
      for (let k = y + 34; k < foot - 8; k += 52) gfx.rect(ctx, px - 1, k, 7, 3, R.gold[3]);
      gfx.rect(ctx, px - 6, foot - 5, 17, 5, art.BASE.outline);
      gfx.rect(ctx, px - 4, foot - 4, 13, 3, R.rust[5]);
    }
  }

  // What casts each kind of shade, drawn along its top edge.
  function caster(gfx, ctx, world, s, time) {
    const left = Math.round(s.x - s.w / 2), w = Math.round(s.w), y = Math.round(s.y);
    // The high cloth of a boss arena hangs on ropes from above; its shade does not reach
    // the ground.
    if (s.key === 'arena0') {
      for (const px of [left + 6, left + w - 9]) gfx.rect(ctx, px, C.play.top, 3, Math.max(0, y - 12 - C.play.top), R.rust[3]);
    } else if (s.kind === 'tent' || s.kind === 'awning' || s.kind === 'sail' || s.kind === 'cart') poles(gfx, ctx, world, left, w, y);
    if (s.kind === 'barge') {
      edged(gfx, ctx, left, y - 40, w, 30, R.rust[3]);
      gfx.rect(ctx, left, y - 40, w, 6, R.rust[5]);
      for (let k = 24; k < w - 12; k += 46) edged(gfx, ctx, left + k, y - 28, 14, 8, R.gold[5]);
      return;
    }
    if (s.kind === 'parasol') {
      for (let k = 0; k < w; k += 8) {
        const rise = Math.round(Math.sin(Math.PI * (k + 4) / w) * 22);
        edged(gfx, ctx, left + k, y - 6 - rise, 8, 6, (k / 16 | 0) % 2 ? R.red[4] : R.gold[5]);
      }
      return;
    }
    if (s.kind === 'dune') {
      // A tall dune behind the field: pale and hazy, for it can be flown past.
      for (let k = 0; k < w; k += 8) {
        const rise = Math.round(Math.sin(Math.PI * (k + 4) / w) * 30);
        const foot = groundAt(world, left + k + 4);
        ctx.globalAlpha = 0.55;
        gfx.rect(ctx, left + k, y - rise, 8, Math.max(4, foot - y + rise), k < w / 2 ? R.hull[6] : R.hull[4]);
        ctx.globalAlpha = 1;
        gfx.rect(ctx, left + k, y - rise - 3, 8, 3, R.hull[7]);
      }
      return;
    }
    // Cloth of a tent, an awning, a sail or a cart: broad stripes with a scalloped hem.
    const two = s.kind === 'sail' ? ['teal', 'hull'] : s.kind === 'cart' ? ['violet', 'hull'] : ['red', 'orange'];
    // It hangs in folds, and the wind lifts it a little.
    const img = SL.kit.cloth(gfx, Math.max(8, w), 14, two[0], two[1], 22);
    ctx.drawImage(img, left - 1, y - 16 + Math.round(Math.sin(time / 23 + s.w) * 1.5));
    for (let k = 11; k < w; k += 22) {
      gfx.rect(ctx, left + k + Math.round(Math.sin(time / 14 + k) * 2), y + 2, 3, 6, R.gold[4]);
    }
    if (s.kind === 'crawler') {
      for (const px of [left + 4, left + w - 8]) gfx.rect(ctx, px, y, 4, Math.min(s.h, C.play.bottom - y), R.rust[2]);
    }
  }

  // The shade itself: a blue-violet field with a clear edge all round.
  function shades(gfx, ctx, world, time) {
    for (const s of world.shades) {
      const left = Math.round(s.x - s.w / 2), w = Math.round(s.w), y = Math.round(s.y);
      const h = Math.round(Math.min(s.h, C.play.bottom - s.y));
      if (left > C.width || left + w < 0 || h <= 0) continue;
      ctx.globalAlpha = 0.42;
      gfx.rect(ctx, left, y, w, h, R.violet[1]);
      ctx.globalAlpha = 0.9;
      gfx.rect(ctx, left, y, 3, h, R.violet[3]);
      gfx.rect(ctx, left + w - 3, y, 3, h, R.violet[3]);
      for (let k = 0; k < w; k += 16) gfx.rect(ctx, left + k, y + h - 3, 9, 3, R.violet[3]);
      ctx.globalAlpha = 1;
      caster(gfx, ctx, world, s, time);
    }
  }

  // A beam: first a dotted line that shows where, then the light itself.
  function beams(gfx, ctx, world, time) {
    for (const b of world.beams) {
      const c = Math.cos(b.angle), s = Math.sin(b.angle);
      const on = SL.sun.lit(b);
      const locked = !b.track || b.t >= b.warn - SL.sun.BEAM.lock;
      const stride = on ? 10 : locked ? 26 : 40;
      for (let d = on ? 0 : (time % 6) * 4; d < SL.sun.BEAM.reach; d += stride) {
        const x = b.x + c * d, y = b.y + s * d;
        if (x < -20 || x > C.width + 20 || y < C.play.top || y > C.play.bottom) break;
        // Shade stops a beam that would burn the ship.
        if (!b.friendly && SL.sun.inShade(world, x, y)) continue;
        if (on) {
          spot(gfx, ctx, x, y, b.half + 3, b.friendly ? R.cyan[4] : R.orange[4]);
          spot(gfx, ctx, x, y, b.half - 1, b.friendly ? R.cyan[7] : R.gold[7]);
        } else {
          gfx.rect(ctx, x - 5, y - 5, 10, 10, art.BASE.outline);
          gfx.rect(ctx, x - 3, y - 3, 6, 6, b.friendly ? R.cyan[6] : locked ? R.red[5] : R.gold[6]);
        }
      }
    }
  }

  // The heat of the ship shows round it: warm, hotter, and red while the guns are slow.
  function heat(gfx, ctx, world, time) {
    const s = world.ship;
    if (!s.alive || !(world.heat > 0.4 || world.overheated)) return;
    const hot = world.overheated;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = hot ? 0.8 : Math.min(1, world.heat);
    gfx.glow(ctx, s.x - 4, s.y, 34, hot ? R.red[4] : R.orange[4]);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const count = hot ? 5 : world.heat > 0.75 ? 3 : 0;
    for (let i = 0; i < count; i++) {
      const k = (time + i * 11) % 30;
      edged(gfx, ctx, s.x - 24 + i * 11, s.y - 14 - k, 3, 5, k < 15 ? R.gold[6] : R.red[5]);
    }
  }

  // Dark backing behind what would get lost against the light.
  function backing(gfx, ctx, world) {
    ctx.globalAlpha = 0.5;
    for (const it of world.items) spot(gfx, ctx, it.x, it.y, 24, R.night[1]);
    ctx.globalAlpha = 0.3;
    for (const s of world.shots) spot(gfx, ctx, s.x, s.y, Math.round(Math.min(s.w, s.h) / 2) + 5, R.night[1]);
    ctx.globalAlpha = 1;
  }

  // ---- the figures ------------------------------------------------------------

  SL.actorPainters = SL.actorPainters || {};
  const { pic, rivets, wear, plate, ball, cloth } = SL.kit;
  const flashing = t => t.e.flash > 2 && Math.floor(t.time / 3) % 2;
  // Lays down a painted piece at a place on the figure; a hit one blinks.
  const put = (t, img, dx, dy) => {
    if (flashing(t)) t.ctx.globalAlpha = 0.55;
    t.gfx.blit(t.ctx, img, t.x + dx, t.y + dy);
    t.ctx.globalAlpha = 1;
  };
  const box = (t, dx, dy, w, h, ramp, level) => put(t, plate(t.gfx, w, h, ramp, level), dx + w / 2, dy + h / 2);
  const orb = (t, dx, dy, r, ramp, level) => put(t, ball(t.gfx, r, ramp, level), dx, dy);
  const ground = t => Math.max(0, C.play.bottom - t.y);
  // A wooden pole with brass bands, from dy down (or up) over a length.
  const post = (t, dy, h, dx) => {
    const x = Math.round(t.x + (dx || 0)), y = Math.round(t.y + dy);
    t.gfx.rect(t.ctx, x - 5, y, 11, h, art.BASE.outline);
    t.gfx.rect(t.ctx, x - 4, y, 3, h, R.rust[5]);
    t.gfx.rect(t.ctx, x - 1, y, 3, h, R.rust[4]);
    t.gfx.rect(t.ctx, x + 2, y, 3, h, R.rust[2]);
    for (let k = 18; k < h - 6; k += 34) t.gfx.rect(t.ctx, x - 5, y + k, 11, 3, R.gold[3]);
  };
  // A round mirror or glass in a brass frame, with a sheen across it.
  const glass = (gfx, r, ramp) => pic(gfx, 'glass' + r + ramp, r * 2 + 11, r * 2 + 11, p => {
    const m = r + 5.5;
    p.sphere(m, m, r + 4, 'gold', 0.5);
    p.ellipse(m, m, r, r, ramp, 0.58, { bevel: -0.2, grad: 0.55 });
    p.line(m - r * 0.6, m + r * 0.1, m + r * 0.1, m - r * 0.6, R.hull[7]);
    p.line(m - r * 0.45, m + r * 0.3, m + r * 0.3, m - r * 0.45, R[ramp][6]);
    for (let i = 0; i < 8; i++) p.sphere(m + Math.cos(i * 0.785) * (r + 2), m + Math.sin(i * 0.785) * (r + 2), 1.5, 'gold', 0.8);
  });

  Object.assign(SL.actorPainters, {
    sandray(t) {
      const e = t.e;
      if (e.t < SL.enemies.RAY.boil) {
        // Only the sand boiling shows where it is.
        for (let i = 0; i < 7; i++) {
          const k = (t.time * 2 + i * 13) % 24;
          orb(t, -30 + i * 10, 4 - k, 3 + i % 3, i % 2 ? 'rust' : 'gold');
        }
        return;
      }
      const flap = Math.round(Math.sin(t.time / 7 + e.id) * 3) * 3;
      for (const up of [-1, 1]) {
        put(t, pic(t.gfx, 'wing' + up + flap, 44, 30, p => {
          const y = v => (up < 0 ? v : 30 - v);
          p.poly([[2, y(28)], [20, y(6 - flap * up * -0.6)], [30, y(4 - flap * up * -0.6)], [42, y(28)]], 'rust', 0.52);
          p.line(14, y(24), 25, y(9), R.rust[2]);
          p.line(24, y(25), 29, y(10), R.rust[2]);
        }), 4, up * 14);
      }
      put(t, pic(t.gfx, 'raybody', 68, 20, p => {
        p.ellipse(27, 10, 24, 8, 'rust', 0.55);
        p.poly([[46, 8], [66, 10], [46, 12]], 'rust', 0.4);
        for (let k = 18; k < 44; k += 6) p.sphere(k, 8, 2, 'gold', 0.5);
        p.sphere(9, 8, 3, 'gold', 0.8);
      }), 6, 0);
    },
    parasolguard(t) {
      post(t, -26, 50, -6);
      put(t, pic(t.gfx, 'guard', 40, 46, p => {
        p.poly([[11, 16], [29, 16], [36, 42], [5, 42]], 'violet', 0.5);
        p.line(20, 20, 18, 42, R.violet[2]);
        p.line(26, 22, 29, 42, R.violet[2]);
        p.rect(9, 27, 23, 4, 'gold', 0.55);
        p.sphere(20, 11, 9, 'rust', 0.55);
        p.poly([[9, 8], [20, 1], [32, 8], [30, 12], [11, 12]], 'hull', 0.7);
        p.sphere(15, 12, 2, 'gold', 0.9);
        rivets(p, [[20, 3]], 'red');
      }), 0, -2);
      box(t, -30, -3, 20, 7, 'gun');
      box(t, -12, 20, 10, 8, 'rust', 0.3);
      box(t, 5, 20, 10, 8, 'rust', 0.3);
    },
    mirrortower(t) {
      const up = t.e.side || 1;
      post(t, up > 0 ? -12 : -ground(t), up > 0 ? 50 : ground(t));
      box(t, -20, 24, 40, 13, 'rust');
      box(t, -12, 14, 24, 11, 'gold');
      put(t, glass(t.gfx, 17, 'cyan'), 0, -30);
    },
    awning(t) {
      post(t, 8, ground(t));
      // The beam of the cloth: it frays as it is shot.
      const left = t.e.hp / t.e.maxHp, wide = Math.round(14 * (0.4 + 0.6 * left)) * 10;
      box(t, -70, -6, wide, 9, 'rust');
      orb(t, -70, -2, 6, 'gold');
      orb(t, -70 + wide, -2, 6, 'gold');
    },
    sail(t) {
      const up = Math.max(0, t.y - C.play.top);
      post(t, -up, up);
      if (!t.e.open) {
        put(t, cloth(t.gfx, 56, 18, 'teal', 'hull', 9), 0, 0);
        for (const k of [-18, 18]) box(t, k - 3, -12, 6, 27, 'gold');
      } else box(t, -9, -7, 18, 12, 'gold');
    },
    shadecart(t) {
      post(t, 8, Math.max(0, ground(t) - 24));
      for (const x of [-22, 22]) {
        put(t, pic(t.gfx, 'wheel', 30, 30, p => {
          p.sphere(15, 15, 13, 'rust', 0.45);
          p.ellipse(15, 15, 8, 8, 'gun', 0.25, { bevel: -0.2 });
          for (let i = 0; i < 6; i++) p.line(15, 15, 15 + Math.cos(i * 1.047) * 9, 15 + Math.sin(i * 1.047) * 9, R.rust[5]);
          p.sphere(15, 15, 3, 'gold', 0.6);
        }), x, ground(t) - 14);
      }
      box(t, -36, -9, 72, 17, 'violet');
      box(t, -30, ground(t) - 34, 60, 9, 'rust');
      box(t, 10, -5, 18, 8, 'gold', 0.6);
    },
    shademeter(t) {
      t.gfx.glow(t.ctx, t.x, t.y, 46, R.gold[4]);
      post(t, 20, Math.max(0, ground(t) - 20));
      box(t, -24, -28, 48, 52, 'gold', 0.36);
      put(t, plate(t.gfx, 56, 9, 'rust'), 0, -30);
      orb(t, 0, -10, 15, 'hull', 0.6);
      const a = t.time / 14;
      for (let k = 3; k < 13; k += 3) t.gfx.rect(t.ctx, t.x + Math.cos(a) * k - 1, t.y - 10 + Math.sin(a) * k - 1, 3, 3, R.red[3]);
      box(t, -14, 11, 28, 8, 'night', 0.5);
    },
    lensfly(t) {
      const flap = Math.floor(t.time / 4) % 2 * 7;
      for (const s of [-1, 1]) {
        put(t, pic(t.gfx, 'lenswing' + s, 26, 14, p => {
          p.ellipse(13, 7, 11, 5, 'hull', 0.72);
          p.line(s < 0 ? 22 : 3, 9, s < 0 ? 6 : 19, 5, R.cyan[4]);
        }), s * 18, -9 - flap);
      }
      orb(t, 0, -2, 14, 'gold');
      put(t, glass(t.gfx, 6, 'cyan'), 0, 5);
      for (const s of [-1, 1]) orb(t, s * 7, -9, 3, 'red', 0.6);
    },
    roller(t) {
      box(t, -18, -14, 38, 28, 'olive');
      box(t, -28, -5, 12, 10, 'gun');
      orb(t, -10, -5, 4, 'gold', 0.8);
      orb(t, -6, 16, 6, 'gun');
      orb(t, 14, 16, 6, 'gun');
      // The roll of cloth it has on its back, turning.
      const turn = (t.time / 6 | 0) % 2;
      orb(t, 10, -18, 11, turn ? 'red' : 'orange');
      orb(t, 10 + (turn ? 3 : -3), -18, 3, 'hull', 0.6);
    },
    turnmirror(t) {
      const up = t.e.side || 1;
      const serving = t.e.turned > 0;
      post(t, up > 0 ? 0 : -44, 44);
      box(t, -22, up > 0 ? 28 : -40, 44, 13, serving ? 'cyan' : t.e.rest ? 'gun' : 'orange');
      const my = -24 * up, x = t.x, y = t.y + my, gfx = t.gfx, ctx = t.ctx;
      // Hit, it is seen to swing round, with a flash.
      const face = glass(gfx, 19, serving ? 'cyan' : t.e.rest ? 'gun' : 'gold');
      const wide = t.e.spin > 0 ? Math.max(0.12, Math.abs(Math.cos(t.e.spin / 24 * Math.PI * 2))) : 1;
      if (t.e.flash > 2) gfx.glow(ctx, x, y, 44, R.hull[7]);
      ctx.drawImage(face, Math.round(x - face.width * wide / 2), Math.round(y - face.height / 2), Math.max(1, Math.round(face.width * wide)), face.height);
      const mark = (px, py, color, size) => {
        gfx.rect(ctx, px - size / 2 - 2, py - size / 2 - 2, size + 4, size + 4, art.BASE.outline);
        gfx.rect(ctx, px - size / 2, py - size / 2, size, size, color);
      };
      const ring = (share, color) => {
        for (let i = 0; i < Math.ceil(share * 20); i++) {
          const a = -Math.PI / 2 + i / 20 * Math.PI * 2;
          mark(x + Math.cos(a) * 33, y + Math.sin(a) * 33, color, 4);
        }
      };
      if (serving) {
        // Helps you: a ring that runs out, and a mark on what it burns.
        const warn = t.e.warning && Math.floor(t.time / 6) % 2;
        ring(t.e.turned / 360, warn ? R.red[6] : R.cyan[6]);
        if (t.e.aim) {
          for (const [dx, dy] of [[-22, 0], [22, 0], [0, -22], [0, 22]]) mark(t.e.aim.x + dx, t.e.aim.y + dy, R.cyan[6], 6);
        }
        // Vesk is about to turn it back.
        if (warn && t.world.boss) {
          const boss = t.world.boss;
          for (let k = 0.05; k < 0.95; k += 0.07) mark(x + (boss.x - x) * k, y + (boss.y - y) * k, R.red[6], 5);
        }
      } else if (t.e.rest > 0) {
        // Rests: under a cloth, with a grey ring filling up.
        put(t, cloth(gfx, 44, 14, 'violet', 'gun', 11), 0, my - 8);
        ring(1 - t.e.rest / (t.world.boss ? 360 : 120), R.smoke[5]);
      } else {
        // Shoot me: arrows that close in from both sides.
        const pull = Math.floor(t.time / 10) % 3 * 3;
        for (const s of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            mark(x + s * (42 - pull + i * 5), y - i * 5, R.cyan[7], 5);
            mark(x + s * (42 - pull + i * 5), y + i * 5, R.cyan[7], 5);
          }
        }
      }
    },
    debtbook(t) {
      t.gfx.glow(t.ctx, t.x, t.y, 46, R.red[4]);
      put(t, pic(t.gfx, 'debt', 56, 60, p => {
        p.rect(2, 3, 52, 54, 'gun', 0.32);
        p.rect(12, 10, 33, 40, 'red', 0.46);
        p.rect(41, 12, 6, 36, 'hull', 0.66);
        for (const y of [18, 26]) p.rect(17, y, 19, 4, 'gold', 0.7);
        for (const x of [8, 20, 33, 47]) p.rect(x, 2, 3, 56, 'steel', 0.6);
        rivets(p, [[5, 6], [51, 6], [5, 54], [51, 54]]);
      }), 0, 0);
    },
    crawler(t) {
      const e = t.e, step = Math.floor(t.time / 10) % 2 * 6;
      // Jointed legs down to the ground, the tent on its back and the lantern before it.
      for (let i = 0; i < 4; i++) {
        const x = -25 + i * 34, long = Math.max(14, ground(t) - 58 - (i % 2 ? step : 6 - step));
        post(t, 56, long, x);
        orb(t, x, 56 + long / 2, 8, 'gun');
        box(t, x - 11, 50 + long, 22, 8, 'gun');
      }
      box(t, -48, -34, 150, 92, 'rust', 0.4);
      put(t, cloth(t.gfx, 160, 46, 'teal', 'hull', 20), 28, -16);
      box(t, -50, -48, 156, 10, 'gold');
      box(t, 30, 16, 52, 36, 'rust', 0.34);
      post(t, -66, 70, -89);
      box(t, -90, 14, 46, 8, 'gun');
      t.gfx.glow(t.ctx, t.x - 70, t.y + SL.enemies.CRAWLER.lantern, 36, R.red[4]);
      put(t, glass(t.gfx, 19, 'gold'), -70, SL.enemies.CRAWLER.lantern);
      if (e.folded) put(t, cloth(t.gfx, 60, 14, 'red', 'orange', 10), -66, -70);
    },
    lensbarge(t) {
      put(t, pic(t.gfx, 'barge', 206, 96, p => {
        p.rect(44, 4, 130, 20, 'rust', 0.36);
        p.rect(60, 70, 110, 18, 'rust', 0.3);
        p.poly([[2, 40], [30, 22], [190, 22], [204, 34], [196, 62], [170, 74], [34, 74]], 'rust', 0.52);
        for (const y of [34, 48, 62]) p.seam(24, y, 196, y, 'rust');
        p.rect(30, 20, 164, 6, 'gold', 0.5);
        for (let k = 66; k < 190; k += 30) p.sphere(k, 48, 8, 'gold', 0.5);
        for (let k = 56; k < 170; k += 18) p.rect(k, 9, 8, 9, 'gold', 0.72);
        wear(p, 206, 96, 'rust', 9);
      }), 2, 0);
      for (let i = 0; i < 3; i++) orb(t, 108 + i * 9 + t.time % 3 * 3, 0, 11 - i * 3, i ? 'orange' : 'red', 0.6);
      t.gfx.glow(t.ctx, t.x - 80, t.y, 46, R.red[4]);
      put(t, glass(t.gfx, 26, 'cyan'), -80, 0);
    }
  });

  // ---- the bosses -------------------------------------------------------------

  // body(gfx, ctx, x, y, time) and part(gfx, ctx, p, time, flash).
  const artist = (body, part, rig) => function (gfx) {
    return {
      draw(ctx, world, time) {
        const b = world.boss;
        const shake = b.dying ? Math.round(Math.sin(time * 1.9) * 6) : 0;
        body(gfx, ctx, Math.round(b.x) + shake, Math.round(b.y), time, b);
        // What is about to be thrown, and which way.
        if (Math.floor(time / 5) % 2) {
          for (const m of b.marks) {
            gfx.glow(ctx, m.x, m.y, 30, R.red[4]);
            for (const [sx, sy, vx, vy] of m.shots) {
              for (let k = 30; k <= 120; k += 30) {
                const px = sx + vx * k / 2, py = sy + vy * k / 2;
                if (px > 0 && py > C.play.top && py < C.play.bottom) edged(gfx, ctx, px - 2, py - 2, 4, 4, R.gold[6]);
              }
            }
          }
        }
        SL.rig.parts(gfx, ctx, b, time, Object.assign({
          draw: (p, flash) => part(gfx, ctx, p, time, flash)
        }, rig));
      },
      smoke: (world, effects, clock) => SL.rig.smoke(world.boss, effects, clock)
    };
  };

  const lay = (gfx, ctx, img, x, y, flash) => {
    if (flash) ctx.globalAlpha = 0.55;
    gfx.blit(ctx, img, x, y);
    ctx.globalAlpha = 1;
  };
  const pointer = (gfx, ctx, x, y, angle, length, color) => {
    for (let d = 0; d < length; d += 3) gfx.rect(ctx, x + Math.cos(angle) * d - 2, y + Math.sin(angle) * d - 2, d > length - 9 ? 3 : 5, d > length - 9 ? 3 : 5, color);
  };

  SL.bossArtists = SL.bossArtists || {};
  SL.bossArtists.tally = artist((gfx, ctx, x, y, time) => {
    // A tower of counting houses in red clay, with drums of figures and a turning dial.
    const tower = pic(gfx, 'tower', 176, 540, p => {
      p.rect(24, 26, 130, 488, 'rust', 0.5, { bevel: 0.12 });
      for (let row = 42; row < 500; row += 14) {
        p.line(26, row, 151, row, R.rust[3]);
        for (let k = 30 + (row / 14 & 1) * 12; k < 150; k += 24) p.line(k, row - 13, k, row - 1, R.rust[3]);
      }
      for (let k = 40; k < 500; k += 54) {
        p.rect(10, k, 156, 13, 'gold', 0.34);
        rivets(p, [[20, k + 6], [88, k + 6], [156, k + 6]]);
        for (const wx of [48, 104]) {
          p.ellipse(wx + 12, k + 28, 12, 9, 'night', 0.5, { bevel: -0.2 });
          p.rect(wx, k + 28, 24, 16, 'night', 0.5, { bevel: -0.2 });
          p.rect(wx - 2, k + 44, 28, 4, 'hull', 0.55);
        }
      }
      p.poly([[30, 28], [88, 2], [148, 28]], 'teal', 0.5);
      p.sphere(88, 8, 7, 'gold', 0.6);
      p.rect(14, 512, 150, 22, 'rust', 0.3);
      wear(p, 176, 540, 'rust', 21);
    });
    gfx.blit(ctx, tower, x + 15, y);
    // Drums of figures that roll over.
    for (const dy of [-150, 150]) {
      for (let i = 0; i < 4; i++) {
        const roll = (Math.floor(time / 12 + i * 2.3) % 4) * 3;
        gfx.blit(ctx, plate(gfx, 18, 30, 'hull', 0.62), x - 8 + i * 21, y + dy);
        gfx.rect(ctx, x - 12 + i * 21, y + dy - 8 + roll, 8, 3, R.night[1]);
        gfx.rect(ctx, x - 12 + i * 21, y + dy + 2 + roll % 6, 8, 3, R.night[2]);
      }
    }
    const dial = pic(gfx, 'towerdial', 147, 147, p => {
      p.sphere(73.5, 73.5, 72, 'gold', 0.48);
      p.ellipse(73.5, 73.5, 58, 58, 'hull', 0.68, { bevel: -0.14, grad: 0.3 });
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        p.sphere(73.5 + Math.cos(a) * 48, 73.5 + Math.sin(a) * 48, 3.5, 'rust', 0.4);
        p.sphere(73.5 + Math.cos(a + 0.26) * 65, 73.5 + Math.sin(a + 0.26) * 65, 3, 'gold', 0.75);
      }
    });
    gfx.blit(ctx, dial, x - 40, y);
    pointer(gfx, ctx, x - 40, y, time / 45, 48, R.rust[2]);
    pointer(gfx, ctx, x - 40, y, time / 540, 32, R.rust[2]);
    gfx.blit(ctx, ball(gfx, 8, 'gold'), x - 40, y);
  }, (gfx, ctx, p, time, flash) => {
    const kind = p.id.replace(/\d+$/, '');
    if (kind === 'mirror') lay(gfx, ctx, glass(gfx, 20, 'cyan'), p.x, p.y, flash);
    else if (kind === 'chute') {
      lay(gfx, ctx, pic(gfx, 'chute', 68, 60, q => {
        q.poly([[20, 4], [64, 4], [64, 56], [20, 56], [4, 38], [4, 22]], 'gold', 0.46);
        q.rect(6, 24, 38, 13, 'night', 0.45, { bevel: -0.2 });
        for (const k of [30, 44]) q.seam(k, 6, k, 20, 'gold');
        rivets(q, [[58, 10], [58, 50], [24, 10], [24, 50]]);
      }), p.x, p.y, flash);
      gfx.blit(ctx, ball(gfx, 7, 'gold', 0.65), p.x + 14, p.y - 14 + (time / 8 | 0) % 2 * 3);
    } else if (p.closed) {
      lay(gfx, ctx, pic(gfx, 'lid', 87, 87, q => {
        q.sphere(43.5, 43.5, 42, 'gun', 0.45);
        for (let k = 18; k < 66; k += 14) q.rect(12, k, 63, 8, 'rust', 0.46);
        rivets(q, [[43, 7], [43, 80], [7, 43], [80, 43]]);
      }), p.x, p.y, flash);
    } else {
      lay(gfx, ctx, glass(gfx, 34, 'red'), p.x, p.y, flash);
      const a = time / 30;
      pointer(gfx, ctx, p.x, p.y, a, 32, R.gold[7]);
      pointer(gfx, ctx, p.x, p.y, a * 5, 22, R.gold[6]);
      gfx.blit(ctx, ball(gfx, 7, 'gold'), p.x, p.y);
    }
  });

  SL.bossArtists.parasol = artist((gfx, ctx, x, y, time) => {
    // The great parasol: gores of red and gilded silk in folds, ribs, tassels that sway.
    const canopy = pic(gfx, 'canopy', 190, 540, p => {
      const m = 270, edge = dy => Math.cos(dy / 262 * Math.PI / 2) * 138;
      for (let dy = -258; dy <= 258; dy++) {
        const gore = (dy + 258) / 64.5, ramp = Math.floor(gore) % 2 ? 'gold' : 'red';
        const deep = Math.round(edge(dy) + Math.abs(Math.sin(gore * Math.PI)) * 12);
        const fold = Math.sin(gore * Math.PI * 2) * 0.17 + Math.sin(gore * Math.PI * 6) * 0.06;
        p.rect(168 - deep, m + dy, deep, 1, ramp, 0.5 + fold, { bevel: 0.14, grad: 0 });
      }
      for (let i = 0; i <= 8; i++) {
        const dy = -258 + i * 64.5;
        p.line(168, m, 168 - edge(dy), m + dy, R.gold[6]);
        p.sphere(Math.max(5, 168 - edge(dy)), m + dy, 5, 'gold', 0.6);
      }
    });
    gfx.blit(ctx, canopy, x - 35, y);
    for (let i = 0; i <= 8; i++) {
      const dy = -258 + i * 64.5, sway = Math.sin(time / 17 + i) * 4;
      const tx = x + 38 - Math.cos(dy / 262 * Math.PI / 2) * 138;
      for (let k = 6; k < 24; k += 5) gfx.blit(ctx, ball(gfx, 3, 'gold', 0.55), tx + sway * k / 22, y + dy + k);
    }
    for (let k = -230; k <= 230; k += 40) gfx.blit(ctx, plate(gfx, 18, 40, 'rust', 0.44), x + 48, y + k);
    gfx.blit(ctx, ball(gfx, 38, 'gold'), x + 48, y);
    for (let i = 0; i < 8; i++) {
      const a = time / 45 + i / 8 * Math.PI * 2;
      gfx.blit(ctx, ball(gfx, 6, i % 2 ? 'red' : 'teal', 0.6), x + 48 + Math.cos(a) * 26, y + Math.sin(a) * 26);
    }
  }, (gfx, ctx, p, time, flash) => {
    const kind = p.id.replace(/\d+$/, '');
    if (kind === 'spoke') {
      lay(gfx, ctx, pic(gfx, 'spoke', 46, 46, q => {
        q.sphere(23, 23, 20, 'gold', 0.5);
        q.ellipse(23, 23, 12, 12, 'red', 0.45, { bevel: -0.2 });
        for (let i = 0; i < 6; i++) q.line(23, 23, 23 + Math.cos(i * 1.047) * 18, 23 + Math.sin(i * 1.047) * 18, R.gold[2]);
        q.sphere(23, 23, 7, 'red', 0.6);
      }), p.x, p.y, flash);
    } else if (kind === 'glass') {
      lay(gfx, ctx, glass(gfx, 25, (time / 10 | 0) % 2 ? 'gold' : 'orange'), p.x, p.y, flash);
      for (const s of [-1, 1]) gfx.blit(ctx, plate(gfx, 12, 8, 'gold'), p.x + s * 32, p.y);
    } else {
      // Vesk in his chair: turban, moustache and a teal coat.
      lay(gfx, ctx, pic(gfx, 'chair', 70, 80, q => {
        q.rect(8, 6, 54, 60, 'gold', 0.42);
        q.rect(15, 13, 40, 46, 'red', 0.36, { bevel: -0.16 });
        for (const k of [8, 62]) q.sphere(k, 8, 6, 'gold', 0.6);
        q.poly([[24, 36], [46, 36], [54, 68], [16, 68]], 'teal', 0.5);
        q.line(35, 40, 35, 66, R.gold[5]);
        q.sphere(35, 28, 11, 'rust', 0.66);
        q.ellipse(35, 17, 14, 8, 'hull', 0.68);
        q.sphere(35, 14, 3, 'violet', 0.7);
        q.poly([[26, 33], [35, 30], [44, 33], [35, 36]], 'rust', 0.2);
        q.rect(4, 48, 14, 9, 'gold', 0.55);
        q.rect(52, 48, 14, 9, 'gold', 0.55);
        q.rect(10, 68, 50, 9, 'rust', 0.4);
      }), p.x, p.y, flash);
    }
  });

  SL.solmArt = { shades, beams, heat, backing };
})(globalThis.SL || (globalThis.SL = {}));

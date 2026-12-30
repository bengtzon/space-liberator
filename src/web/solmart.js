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

  // Bands of sky from the top down, with a soft step between each.
  const daySky = bands => function (ctx) {
    const h = Math.ceil(H / bands.length);
    bands.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, i * h, TILE, h);
      if (!i) return;
      ctx.fillStyle = bands[i - 1];
      for (let x = 0; x < TILE; x += 8) {
        ctx.fillRect(x, i * h, 4, 4);
        ctx.fillRect(x + 4, i * h + 4, 4, 4);
      }
    });
  };

  // A row of rounded dunes: lit on the sunny side, blue on the other.
  const dunes = (base, height, width, lit, dark) => function (ctx, rng) {
    for (let x = 0; x < TILE; x += width) {
      const w = width * (1.2 + rng() * 0.8), h = height * (0.45 + rng() * 0.55);
      wrap(x + rng() * 40, px => {
        for (let k = 0; k < w; k += 8) {
          const top = base - Math.sin(Math.PI * k / w) * h;
          ctx.fillStyle = k < w * 0.55 ? lit : dark;
          ctx.fillRect(Math.round(px + k), Math.round(top), 8, H - Math.round(top));
        }
      });
    }
  };

  const tents = (base, count, cloth) => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = rng() * TILE, w = 60 + rng() * 90, h = 36 + rng() * 60, tone = cloth[i % cloth.length];
      wrap(x, px => {
        for (let k = 0; k < h; k += 4) {
          const half = Math.round(w / 2 * (k / h));
          ctx.fillStyle = tone[0];
          ctx.fillRect(Math.round(px - half), Math.round(base - h + k), half, 4);
          ctx.fillStyle = tone[1];
          ctx.fillRect(Math.round(px), Math.round(base - h + k), half, 4);
        }
        ctx.fillStyle = R.rust[2];
        ctx.fillRect(Math.round(px - 1), Math.round(base - h - 12), 3, 14);
        ctx.fillRect(Math.round(px - w / 2), Math.round(base), Math.round(w), H - Math.round(base));
      });
    }
  };

  // Mirrors stuck aslant in the sand.
  const glints = (base, count) => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      // Broad dull panes, nothing like the small bright shapes of shots.
      const x = rng() * TILE, y = base + 30 + rng() * 80, h = 40 + rng() * 40;
      wrap(x, px => {
        for (let k = 0; k < h; k += 4) {
          ctx.fillStyle = k > h - 12 ? R.hull[5] : R.hull[3];
          ctx.fillRect(Math.round(px + k / 4), Math.round(y - k), 30, 4);
        }
        ctx.fillStyle = R.rust[2];
        ctx.fillRect(Math.round(px + 12), Math.round(y), 6, 14);
      });
    }
  };

  // Dial posts and counting frames of the meter yard, and the towers beyond.
  const posts = (base, step, tone) => function (ctx, rng) {
    for (let x = 0; x < TILE; x += step) {
      const h = 90 + rng() * 170, px = x + rng() * (step / 3);
      ctx.fillStyle = R[tone][2];
      ctx.fillRect(Math.round(px), Math.round(base - h), 14, H);
      ctx.fillStyle = R[tone][4];
      ctx.fillRect(Math.round(px - 10), Math.round(base - h - 26), 34, 26);
      ctx.fillStyle = R[tone][1];
      ctx.fillRect(Math.round(px + 5), Math.round(base - h - 22), 3, 12);
      ctx.fillRect(Math.round(px + 5), Math.round(base - h - 13), 10, 3);
    }
  };

  const NOON = () => [R.blue[3], R.blue[4], R.blue[4], R.blue[5], R.hull[4], R.hull[5]];
  const LATE = () => [R.violet[3], R.violet[4], R.blue[5], R.hull[5], R.gold[6], R.gold[6]];
  const WELL = () => [R.rust[3], R.rust[4], R.gold[4], R.gold[5], R.gold[6], R.hull[7]];
  const far = () => dunes(H - 170, 110, 300, R.hull[5], R.hull[4]);
  const near = () => dunes(H - 90, 100, 360, R.hull[6], R.hull[4]);
  const CLOTHS = () => [[R.red[4], R.red[3]], [R.teal[4], R.teal[3]], [R.orange[5], R.orange[4]], [R.violet[5], R.violet[4]]];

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
  for (let n = 29; n <= 38; n++) SL.ground[n] = { plate: 'hull', trim: 'gold', level: n % 10 === 2 ? 0.66 : 0.76, sand: true };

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

  // What casts each kind of shade, drawn along its top edge.
  function caster(gfx, ctx, s, time) {
    const left = Math.round(s.x - s.w / 2), w = Math.round(s.w), y = Math.round(s.y);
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
      for (let k = 0; k < w; k += 8) {
        const rise = Math.round(Math.sin(Math.PI * (k + 4) / w) * 30);
        gfx.rect(ctx, left + k, y - rise - 3, 8, 3, art.BASE.outline);
        gfx.rect(ctx, left + k, y - rise, 8, rise + 4, k < w / 2 ? R.hull[7] : R.hull[5]);
      }
      return;
    }
    // Cloth of a tent, an awning, a sail or a cart: broad stripes with a scalloped hem.
    const two = s.kind === 'sail' ? [R.teal[4], R.hull[6]] : s.kind === 'cart' ? [R.violet[5], R.hull[6]] : [R.red[4], R.orange[5]];
    gfx.rect(ctx, left - 2, y - 16, w + 4, 18, art.BASE.outline);
    for (let k = 0; k < w; k += 22) {
      const width = Math.min(22, w - k);
      gfx.rect(ctx, left + k, y - 14, width, 14, two[(k / 22) % 2]);
      gfx.rect(ctx, left + k + 6, y, Math.max(0, width - 12), 6 + Math.round(Math.sin(time / 14 + k) * 2), two[(k / 22) % 2]);
    }
    if (s.kind === 'tent' || s.kind === 'crawler') {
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
      caster(gfx, ctx, s, time);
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
  const flashed = (t, color) => (t.e.flash > 2 && Math.floor(t.time / 3) % 2 ? R.hull[7] : color);
  const box = (t, dx, dy, w, h, color) => edged(t.gfx, t.ctx, t.x + dx, t.y + dy, w, h, flashed(t, color));
  const orb = (t, dx, dy, r, color) => {
    spot(t.gfx, t.ctx, t.x + dx, t.y + dy, r + 2, art.BASE.outline);
    spot(t.gfx, t.ctx, t.x + dx, t.y + dy, r, flashed(t, color));
  };
  const post = (t, dy, h) => t.gfx.rect(t.ctx, t.x - 4, t.y + dy, 8, h, R.rust[2]);
  const ground = t => Math.max(0, C.play.bottom - t.y);

  Object.assign(SL.actorPainters, {
    sandray(t) {
      const e = t.e;
      if (e.t < SL.enemies.RAY.boil) {
        // Only the sand boiling shows where it is.
        for (let i = 0; i < 5; i++) {
          const k = (t.time * 2 + i * 13) % 24;
          box(t, -28 + i * 13, 2 - k, 7, 7, i % 2 ? R.rust[5] : R.gold[4]);
        }
        return;
      }
      const flap = Math.round(Math.sin(t.time / 7 + e.id) * 8);
      box(t, -18, -7, 38, 14, R.rust[4]);
      box(t, -4, -15 - flap, 18, 9, R.rust[5]);
      box(t, -4, 7 + flap, 18, 9, R.rust[3]);
      box(t, 20, -2, 20, 3, R.rust[3]);
      box(t, -26, -4, 8, 8, R.rust[5]);
      t.gfx.rect(t.ctx, t.x - 22, t.y - 3, 4, 4, R.gold[7]);
    },
    parasolguard(t) {
      box(t, -12, -8, 26, 28, R.violet[4]);
      orb(t, 0, -16, 9, R.rust[5]);
      t.gfx.rect(t.ctx, t.x - 7, t.y - 18, 4, 4, R.gold[7]);
      box(t, -28, -2, 18, 5, R.gun[4]);
      box(t, -10, 22, 8, 6, R.gun[3]);
      box(t, 6, 22, 8, 6, R.gun[3]);
      // The pole of the parasol, whose cloth is drawn with its shade.
      t.gfx.rect(t.ctx, t.x - 8, t.y + 4, 4, 24, art.BASE.outline);
    },
    mirrortower(t) {
      const up = t.e.side || 1;
      post(t, up > 0 ? -12 : -ground(t), up > 0 ? 50 : 50);
      box(t, -18, 24, 36, 12, R.rust[3]);
      orb(t, 0, -30, 18, R.cyan[5]);
      orb(t, -4, -34, 7, R.hull[7]);
    },
    awning(t) {
      post(t, 8, ground(t));
      // The bar of the cloth: it frays as it is shot.
      const left = t.e.hp / t.e.maxHp;
      box(t, -70, -6, Math.round(140 * (0.4 + 0.6 * left)), 8, R.rust[4]);
    },
    sail(t) {
      t.gfx.rect(t.ctx, t.x - 2, C.play.top, 4, Math.max(0, t.y - C.play.top), R.rust[2]);
      if (!t.e.open) {
        box(t, -28, -12, 56, 24, R.teal[4]);
        for (let k = -18; k <= 18; k += 18) box(t, k - 2, -12, 4, 24, R.gold[5]);
      } else box(t, -8, -6, 16, 10, R.gold[5]);
    },
    shadecart(t) {
      post(t, 8, Math.max(0, ground(t) - 24));
      orb(t, -20, ground(t) - 14, 12, R.rust[4]);
      orb(t, 20, ground(t) - 14, 12, R.rust[4]);
      box(t, -34, -8, 68, 14, R.violet[4]);
      t.gfx.rect(t.ctx, t.x + 10, t.y - 4, 18, 4, R.gold[6]);
    },
    shademeter(t) {
      t.gfx.glow(t.ctx, t.x, t.y, 46, R.gold[4]);
      post(t, 20, Math.max(0, ground(t) - 20));
      box(t, -24, -28, 48, 52, R.gold[3]);
      orb(t, 0, -10, 15, R.hull[6]);
      const a = t.time / 14;
      for (let k = 3; k < 13; k += 3) t.gfx.rect(t.ctx, t.x + Math.cos(a) * k - 1, t.y - 10 + Math.sin(a) * k - 1, 3, 3, R.red[3]);
      box(t, -14, 12, 28, 6, R.night[1]);
    },
    lensfly(t) {
      const flap = Math.floor(t.time / 4) % 2 * 7;
      box(t, -28, -12 - flap, 20, 7, R.hull[5]);
      box(t, 8, -12 - flap, 20, 7, R.hull[5]);
      orb(t, 0, 0, 14, R.gold[4]);
      orb(t, 0, 4, 8, R.cyan[6]);
    },
    roller(t) {
      box(t, -18, -14, 38, 28, R.olive[4]);
      box(t, -26, -4, 10, 8, R.gun[5]);
      t.gfx.rect(t.ctx, t.x - 12, t.y - 8, 6, 6, R.gold[7]);
      // The roll of cloth it has on its back.
      orb(t, 10, -18, 9, (t.time / 6 | 0) % 2 ? R.red[4] : R.orange[5]);
    },
    turnmirror(t) {
      const up = t.e.side || 1;
      const serving = t.e.turned > 0;
      post(t, up > 0 ? 0 : -44, 44);
      box(t, -22, up > 0 ? 28 : -40, 44, 12, serving ? R.cyan[4] : R.orange[4]);
      orb(t, 0, -24 * up, 20, serving ? R.cyan[6] : t.e.rest ? R.gun[5] : R.gold[5]);
      orb(t, -5, -24 * up - 5, 7, R.hull[7]);
      // Arrows round a mirror that can be turned now.
      if (!serving && !t.e.rest && Math.floor(t.time / 16) % 2) {
        box(t, -34, -24 * up - 3, 8, 6, R.cyan[7]);
        box(t, 26, -24 * up - 3, 8, 6, R.cyan[7]);
      }
    },
    debtbook(t) {
      t.gfx.glow(t.ctx, t.x, t.y, 46, R.red[4]);
      box(t, -26, -28, 52, 56, R.gun[3]);
      box(t, -16, -18, 32, 36, R.red[3]);
      t.gfx.rect(t.ctx, t.x - 10, t.y - 10, 20, 4, R.gold[6]);
      t.gfx.rect(t.ctx, t.x - 10, t.y, 20, 3, R.gold[6]);
      for (let k = -18; k <= 18; k += 12) t.gfx.rect(t.ctx, t.x + k - 2, t.y - 28, 4, 56, R.gun[6]);
    },
    crawler(t) {
      const e = t.e, step = Math.floor(t.time / 10) % 2 * 6;
      // Legs down to the ground, the body to the right and the lantern before it.
      for (let i = 0; i < 4; i++) box(t, -30 + i * 34, 56, 10, Math.max(10, ground(t) - 58 - (i % 2 ? step : 6 - step)), R.rust[3]);
      box(t, -48, -40, 150, 100, R.rust[4]);
      box(t, -38, -30, 130, 20, R.teal[4]);
      box(t, 30, 0, 50, 40, R.rust[3]);
      t.gfx.rect(t.ctx, t.x - 92, t.y - 66, 6, 70, R.rust[2]);
      box(t, -90, 14, 46, 6, R.gun[4]);
      t.gfx.glow(t.ctx, t.x - 70, t.y + SL.enemies.CRAWLER.lantern, 36, R.red[4]);
      orb(t, -70, SL.enemies.CRAWLER.lantern, 22, R.gold[5]);
      orb(t, -74, SL.enemies.CRAWLER.lantern - 4, 8, R.hull[7]);
      if (e.folded) box(t, -96, -76, 60, 14, R.red[4]);
    },
    lensbarge(t) {
      box(t, -100, -26, 200, 52, R.rust[4]);
      box(t, -80, -44, 150, 18, R.rust[3]);
      box(t, -40, 26, 120, 18, R.rust[3]);
      for (let k = -40; k <= 70; k += 36) orb(t, k, 0, 9, R.gold[4]);
      box(t, 100, -14, 24 + t.time % 3 * 5, 28, R.orange[5]);
      t.gfx.glow(t.ctx, t.x - 80, t.y, 46, R.red[4]);
      orb(t, -80, 0, 28, R.cyan[5]);
      orb(t, -88, -8, 10, R.hull[7]);
    }
  });

  // ---- the bosses -------------------------------------------------------------

  // body(gfx, ctx, x, y, time) and part(gfx, ctx, p, time, flash).
  const artist = (body, part) => function (gfx) {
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
        for (const p of b.parts) {
          if (p.phase !== b.phase || p.hp <= 0) continue;
          if (!p.closed) gfx.glow(ctx, p.x, p.y, Math.round(p.w * 0.8), R.red[4]);
          part(gfx, ctx, p, time, p.flash > 2 && Math.floor(time / 3) % 2);
        }
      },
      smoke(world, effects, clock) {
        const b = world.boss;
        if (clock % 9) return;
        for (const p of b.parts) if (p.phase === b.phase && p.hp < p.maxHp / 2) effects.smoke(p.x + 8, p.y - 10, 1, p.w * 0.6);
      }
    };
  };

  function disc(gfx, ctx, x, y, r, color) {
    spot(gfx, ctx, x, y, r + 3, art.BASE.outline);
    spot(gfx, ctx, x, y, r, color);
  }

  SL.bossArtists = SL.bossArtists || {};
  SL.bossArtists.tally = artist((gfx, ctx, x, y) => {
    // A tower of counting houses with a dial on its face.
    edged(gfx, ctx, x - 50, y - 250, 130, 500, R.rust[4]);
    for (let k = -230; k < 240; k += 54) {
      edged(gfx, ctx, x - 62, y + k, 154, 12, R.rust[3]);
      edged(gfx, ctx, x - 26, y + k + 20, 24, 18, R.night[2]);
      edged(gfx, ctx, x + 30, y + k + 20, 24, 18, R.night[2]);
    }
    disc(gfx, ctx, x - 40, y, 70, R.gold[3]);
    disc(gfx, ctx, x - 40, y, 56, R.hull[5]);
  }, (gfx, ctx, p, time, flash) => {
    const kind = p.id.replace(/\d+$/, '');
    if (kind === 'mirror') {
      disc(gfx, ctx, p.x, p.y, 22, flash ? R.hull[7] : R.cyan[5]);
      disc(gfx, ctx, p.x - 6, p.y - 6, 7, R.hull[7]);
    } else if (kind === 'chute') {
      edged(gfx, ctx, p.x - 30, p.y - 26, 60, 52, flash ? R.hull[7] : R.gold[4]);
      edged(gfx, ctx, p.x - 30, p.y - 6, 40, 12, R.night[1]);
      disc(gfx, ctx, p.x + 16, p.y - 14 + (time / 8 | 0) % 2 * 3, 7, R.gold[6]);
    } else {
      disc(gfx, ctx, p.x, p.y, 40, flash ? R.hull[7] : p.closed ? R.gun[4] : R.red[4]);
      if (p.closed) {
        for (let k = -24; k <= 24; k += 16) edged(gfx, ctx, p.x - 30, p.y + k - 4, 60, 8, R.gun[5]);
        return;
      }
      const a = time / 30;
      for (let k = 6; k < 34; k += 5) edged(gfx, ctx, p.x + Math.cos(a) * k - 3, p.y + Math.sin(a) * k - 3, 6, 6, R.gold[7]);
    }
  });

  SL.bossArtists.parasol = artist((gfx, ctx, x, y, time) => {
    // The great parasol, gilded, over Vesk's seat.
    edged(gfx, ctx, x - 8, y - 230, 18, 460, R.gold[3]);
    for (let k = -250; k <= 250; k += 20) {
      const deep = Math.round(Math.cos(k / 260 * Math.PI / 2) * 130);
      edged(gfx, ctx, x - deep + 40, y + k - 8, deep, 16, (k / 20 & 1) ? R.gold[5] : R.red[4]);
    }
    disc(gfx, ctx, x + 40, y, 36 + Math.round(Math.sin(time / 30) * 3), R.gold[4]);
  }, (gfx, ctx, p, time, flash) => {
    const kind = p.id.replace(/\d+$/, '');
    if (kind === 'spoke') {
      disc(gfx, ctx, p.x, p.y, 20, flash ? R.hull[7] : R.gold[5]);
      disc(gfx, ctx, p.x, p.y, 8, R.red[4]);
    } else if (kind === 'glass') {
      disc(gfx, ctx, p.x, p.y, 28, flash ? R.hull[7] : R.cyan[5]);
      disc(gfx, ctx, p.x, p.y, 14, (time / 10 | 0) % 2 ? R.gold[7] : R.gold[5]);
    } else {
      edged(gfx, ctx, p.x - 32, p.y - 36, 64, 72, flash ? R.hull[7] : R.gold[4]);
      // Vesk sits in it.
      edged(gfx, ctx, p.x - 16, p.y - 6, 34, 34, R.teal[4]);
      disc(gfx, ctx, p.x, p.y - 16, 11, R.rust[6]);
      edged(gfx, ctx, p.x - 16, p.y - 30, 32, 8, R.violet[4]);
    }
  });

  SL.solmArt = { shades, beams, heat, backing };
})(globalThis.SL || (globalThis.SL = {}));

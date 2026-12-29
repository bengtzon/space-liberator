// How mission 4 looks: the sea under the ice, what swims in it, the Dredger and the
// Hush Bell. Everything registers itself with the sprites, scenery, actors and boss art.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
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

  // ---- sprites -------------------------------------------------------------

  const jelly = frames(4, 32, 40, (p, i) => {
    const squeeze = [0, 2, 3, 1][i];
    p.ellipse(16, 14, 15 - squeeze, 12 + squeeze / 2, 'violet', 0.65);
    p.ellipse(16, 12, 8 - squeeze / 2, 6, 'violet', 0.85);
    p.sphere(16, 16, 4, 'gold', 0.75);
    for (let k = 0; k < 4; k++) {
      const x = 7 + k * 6;
      for (let y = 24 + squeeze; y < 39; y++) p.set(x + Math.round(Math.sin(y / 3 + i * 1.6 + k) * 2), y, R.violet[y % 4 < 2 ? 6 : 4]);
    }
  });

  const angler = frames(3, 58, 46, (p, i) => {
    const gape = i === 2 ? 7 : i;
    p.ellipse(31, 25, 20, 17, 'teal', 0.35);
    p.poly([[46, 20], [57, 12], [57, 38], [46, 30]], 'teal', 0.3);
    p.poly([[5, 24 - gape], [22, 23], [22, 29], [5, 30 + gape]], 'night', 0.3);
    for (let x = 7; x < 21; x += 4) {
      p.poly([[x, 23 - gape * (1 - (x - 5) / 18)], [x + 3, 23 - gape * (1 - (x - 8) / 18)], [x + 1, 27 - gape * (1 - (x - 5) / 18)]], 'hull', 0.85);
      p.poly([[x, 30 + gape * (1 - (x - 5) / 18)], [x + 3, 30 + gape * (1 - (x - 8) / 18)], [x + 1, 26 + gape * (1 - (x - 5) / 18)]], 'hull', 0.75);
    }
    p.sphere(24, 16, 4.5, 'gold', 0.8);
    p.set(23, 16, R.red[2]);
    // The lantern on its stalk.
    p.line(26, 9, 14, 3, R.teal[5]);
    p.line(14, 3, 9, 8, R.teal[5]);
    p.sphere(9, 10, 4, i === 2 ? 'red' : 'cyan', 0.85);
  });

  const eel = frames(4, 134, 30, (p, i) => {
    for (let x = 130; x > 18; x -= 7) {
      const y = 15 + Math.sin(x / 16 + i * Math.PI / 2) * 5 * Math.min(1, (x - 18) / 40);
      p.sphere(x, y, 4 + 6 * (1 - (x - 18) / 130), 'olive', 0.55);
    }
    p.poly([[2, 14], [14, 5], [30, 8], [30, 22], [14, 24], [2, 19]], 'olive', 0.65);
    p.line(3, 17, 20, 17, R.red[2]);
    for (let x = 5; x < 18; x += 4) p.set(x, 16, R.hull[7]);
    p.sphere(18, 11, 3, 'gold', 0.85);
  });

  function urchinFrame(swollen, i) {
    const p = P(44, 44);
    const r = swollen ? 13 : 10;
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2 + i * 0.1;
      p.line(22 + Math.cos(a) * r, 22 + Math.sin(a) * r, 22 + Math.cos(a) * (r + 8), 22 + Math.sin(a) * (r + 8), swollen ? R.red[5] : R.violet[5]);
    }
    p.sphere(22, 22, r + 1, swollen ? 'red' : 'violet', swollen ? 0.6 : 0.4);
    p.sphere(22, 22, 4, 'gold', 0.6 + i * 0.15);
    return p.outline();
  }
  const urchin = [urchinFrame(false, 0), urchinFrame(false, 1), urchinFrame(true, 0), urchinFrame(true, 1)];

  const diver = frames(2, 46, 30, (p, i) => {
    p.ellipse(24, 15, 14, 8, 'rust', 0.6);
    p.sphere(12, 12, 8, 'gold', 0.55);
    p.ellipse(9, 12, 4, 4, 'cyan', 0.55, { bevel: -0.2 });
    p.rect(22, 4, 16, 6, 'steel', 0.55);
    p.poly([[36, 13], [45, 7 + i * 4], [45, 17 + i * 4], [36, 18]], 'teal', 0.55);
    p.rect(2, 19, 20, 5, 'gun', 0.7);
    p.lamp(2, 20, 'red', true);
  });

  const torpedo = frames(2, 32, 14, (p, i) => {
    p.poly([[1, 7], [6, 2], [26, 3], [31, 7], [26, 11], [6, 12]], 'steel', 0.65);
    p.rect(3, 4, 5, 6, 'red', 0.6);
    p.poly([[24, 3], [31, 0], [31, 14], [24, 11]], 'gun', 0.6);
    p.set(31, 7, i ? R.gold[7] : R.orange[5]);
  });

  function clamFrame(open) {
    const p = P(80, 66);
    const lift = open ? 22 : 2;
    // Lower shell, then the upper one raised on its hinge at the right.
    p.ellipse(40, 52, 37, 13, 'rust', 0.55);
    if (open) {
      p.ellipse(40, 44, 30, 8, 'violet', 0.65);
      p.sphere(36, 40, 8, 'hull', 0.85);
    }
    p.poly([[3, 46 - lift], [14, 30 - lift], [32, 22 - lift], [56, 25 - lift], [74, 40 - lift / 2], [77, 48], [50, 46 - lift / 2], [20, 49 - lift]], 'rust', 0.65);
    for (let k = 0; k < 5; k++) p.seam(14 + k * 13, 31 - lift, 22 + k * 11, 45 - lift, 'rust');
    return p.outline();
  }
  const clam = [clamFrame(false), clamFrame(true)];

  const vent = frames(2, 48, 20, (p, i) => {
    p.poly([[2, 20], [12, 6], [18, 8], [20, 3], [28, 3], [30, 9], [37, 5], [46, 20]], 'gun', 0.6);
    p.rect(20, 3, 8, 4, 'ember', 0.9);
    p.lamp(23, 3, i ? 'gold' : 'orange', true);
  });
  const ventTop = vent.map(art.flipV);

  function dredgerBody() {
    const p = P(190, 240);
    p.poly([[30, 90], [70, 54], [176, 54], [186, 90], [186, 196], [20, 196], [20, 120]], 'gold', 0.4, { bevel: 0.3 });
    p.rect(44, 120, 128, 64, 'rust', 0.5);
    for (let y = 130; y < 178; y += 14) p.seam(54, y, 160, y, 'rust');
    // The lit cab on top: the soft spot.
    p.rect(22, 4, 72, 52, 'steel', 0.55, { bevel: 0.35 });
    p.rect(30, 12, 56, 34, 'cyan', 0.6, { bevel: -0.2 });
    p.sphere(58, 32, 8, 'violet', 0.55);
    // Tracks.
    p.rect(6, 196, 180, 40, 'gun', 0.45);
    for (let x = 26; x < 180; x += 34) p.sphere(x, 216, 15, 'steel', 0.45);
    p.sphere(28, 82, 16, 'gun', 0.6);
    p.lamp(166, 66, 'red', true);
    p.lamp(130, 66, 'orange', true);
    return p.outline();
  }

  const linkFrame = frames(1, 34, 34, p => {
    p.sphere(17, 17, 15, 'gun', 0.6);
    p.sphere(17, 17, 6, 'gold', 0.55);
  });
  const bucket = frames(1, 60, 52, p => {
    p.poly([[4, 10], [56, 4], [52, 30], [30, 46], [8, 34]], 'gold', 0.45, { bevel: 0.35 });
    for (let x = 8; x < 40; x += 10) p.poly([[x, 34 + (x - 8) * 0.3], [x + 7, 37 + (x - 8) * 0.3], [x, 50]], 'hull', 0.6);
    p.seam(10, 18, 48, 14, 'gold');
  });

  // ---- the Hush Bell ---------------------------------------------------------

  function bellBody(cracked) {
    const p = P(250, 260);
    p.poly([[125, 6], [178, 26], [200, 80], [212, 160], [244, 214], [244, 232], [6, 232], [6, 214], [38, 160], [50, 80], [72, 26]], 'olive', 0.4, { bevel: 0.35, grad: 0.4 });
    p.rect(14, 214, 222, 20, 'gold', 0.5);
    p.ellipse(125, 16, 22, 14, 'gold', 0.55);
    for (const y of [66, 176]) p.rect(50, y, 150, 8, 'gold', 0.45);
    for (let x = 62; x < 200; x += 30) p.sphere(x, 191, 5, 'gold', 0.6);
    if (cracked) {
      p.poly([[50, 92], [96, 80], [132, 110], [122, 170], [66, 172], [42, 140]], 'night', 0.25, { bevel: -0.3 });
      for (const [x, y] of [[132, 110], [96, 80], [122, 170]]) p.line(x, y, x + 26, y - 14, R.gun[0]);
    } else {
      // A round window with the Matron behind it.
      p.ellipse(100, 122, 36, 36, 'gold', 0.55);
      p.ellipse(100, 122, 28, 28, 'deep', 0.6, { bevel: -0.2 });
      p.ellipse(100, 124, 11, 15, 'hull', 0.7);
      p.ellipse(100, 108, 14, 9, 'gun', 0.5);
      p.sphere(100, 100, 5, 'gun', 0.6);
      p.line(95, 122, 98, 122, R.gun[0]);
      p.line(103, 122, 106, 122, R.gun[0]);
      p.line(96, 131, 105, 131, R.red[2]);
    }
    p.lamp(125, 46, 'cyan', true);
    return p.outline();
  }

  function valve(broken, i) {
    const p = P(58, 58);
    if (broken) {
      p.ellipse(32, 29, 18, 18, 'gun', 0.3);
      p.lamp(30, 28, 'orange', true);
    } else {
      p.sphere(29, 29, 26, 'rust', 0.55);
      p.sphere(29, 29, 15, 'red', 0.55 + i * 0.12);
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + i * 0.6;
        p.line(29, 29, 29 + Math.cos(a) * 24, 29 + Math.sin(a) * 24, R.gold[5]);
      }
      p.sphere(29, 29, 6, 'gold', 0.8);
    }
    return p.outline();
  }

  const lamp = frames(2, 52, 52, (p, i) => {
    p.sphere(26, 26, 24, 'gun', 0.55);
    p.sphere(26, 26, 16, 'gold', 0.7 + i * 0.15);
    p.sphere(21, 21, 5, 'hull', 0.9);
    p.rect(22, 0, 8, 6, 'steel', 0.6);
  });

  const jar = frames(2, 76, 86, (p, i) => {
    p.rect(14, 2, 48, 12, 'gold', 0.55);
    p.ellipse(38, 50, 34, 34, 'cyan', 0.3 + i * 0.08);
    // The voices inside.
    for (let k = 0; k < 9; k++) p.sphere(20 + (k * 17 + i * 5) % 38, 34 + (k * 23 + i * 7) % 34, 4, k % 2 ? 'gold' : 'violet', 0.85);
    p.line(16, 34, 16, 62, R.hull[7]);
    p.rect(22, 80, 32, 6, 'gold', 0.5);
  });

  Object.assign(SL.sprites, {
    jelly, angler, eel, urchin, diver, torpedo, clam, vent, ventTop,
    dredgerBody: dredgerBody(), dredgerLink: linkFrame[0], bucket: bucket[0]
  });

  // ---- actors --------------------------------------------------------------

  SL.actorPainters = SL.actorPainters || {};
  Object.assign(SL.actorPainters, {
    jelly(t) {
      t.gfx.glow(t.ctx, t.x, t.y - 4, 24, R.violet[4]);
      t.put(t.sprites.jelly[Math.floor((t.e.t + t.e.id * 11) / 10) % 4]);
    },
    angler(t) {
      const { e, time } = t;
      t.gfx.glow(t.ctx, t.x - 20, t.y - 13, e.mode === 'warn' ? 30 : 20, e.mode === 'warn' ? R.red[5] : R.cyan[5]);
      t.put(t.sprites.angler[e.mode === 'warn' || e.mode === 'lunge' ? 2 : Math.floor(time / 16) % 2]);
    },
    eel(t) {
      const { ctx, gfx, e, y, time } = t;
      if (e.t < SL.enemies.EEL_WARN) {
        // The marked line it will rush along.
        if (Math.floor(time / 5) % 2) for (let px = 20; px < C.width - 20; px += 34) gfx.rect(ctx, px, y - 1, 16, 3, R.gold[5]);
        gfx.glow(ctx, C.width - 8, y, 26, R.gold[5]);
        SL.font.draw(ctx, '!', C.width - 34, y - 10, R.gold[7], 3, art.BASE.outline);
        return;
      }
      t.put(t.sprites.eel[Math.floor(time / 4) % 4]);
    },
    urchin(t) {
      const swelling = t.e.swell !== undefined;
      if (swelling) t.gfx.glow(t.ctx, t.x, t.y, 40, art.BULLET.glow);
      t.put(t.sprites.urchin[(swelling ? 2 : 0) + Math.floor(t.time / (swelling ? 4 : 20)) % 2]);
    },
    diver(t) {
      const { e, time } = t;
      if (!e.fired && e.aim > 20 && Math.floor(time / 4) % 2) {
        for (let px = t.x - 40; px > 20; px -= 30) t.gfx.rect(t.ctx, px, t.y, 12, 2, R.red[5]);
      }
      t.put(t.sprites.diver[Math.floor(time / 10) % 2]);
    },
    torpedo(t) {
      for (let i = 1; i < 5; i++) t.gfx.disc(t.ctx, t.x + 14 + i * 9, t.y + Math.sin(t.time / 2 + i) * 3, 4 - i / 2, R.teal[5]);
      t.put(t.sprites.torpedo[Math.floor(t.time / 3) % 2]);
    },
    clam(t) {
      const { ctx, gfx, e, x, y, time } = t;
      if (e.open) gfx.glow(ctx, x, y - 6, 44, R.violet[5]);
      t.put(t.sprites.clam[e.open ? 1 : 0], 0, -6);
      SL.font.draw(ctx, e.open ? 'OPEN!' : 'PEARL', x - SL.font.width('PEARL', 2) / 2, y - 62,
        e.open && Math.floor(time / 8) % 2 ? R.green[7] : R.hull[6], 2, art.BASE.outline);
    },
    vent(t) {
      const { ctx, gfx, e, x, y, time } = t;
      const top = e.side < 0, dir = top ? 1 : -1, V = SL.enemies.VENT;
      if (e.warning) {
        for (let i = 0; i < 9; i++) {
          const k = (time * 2 + i * 23) % 90;
          gfx.disc(ctx, x - 14 + (i * 11) % 28, y + dir * k, 2 + i % 3, R.teal[5]);
        }
        for (let k = 20; k < V.height; k += 36) {
          gfx.rect(ctx, x - V.half, y + dir * k, 2, 14, R.gold[4]);
          gfx.rect(ctx, x + V.half - 2, y + dir * k, 2, 14, R.gold[4]);
        }
      } else if (e.erupting) {
        for (let k = 6; k < V.height; k += 14) {
          const wob = Math.round(Math.sin(k / 22 - time / 2) * 5);
          gfx.disc(ctx, x + wob, y + dir * k, V.half - (k % 28 ? 4 : 1), R.orange[4]);
          gfx.disc(ctx, x - wob, y + dir * k, V.half - 10, R.gold[6]);
          gfx.disc(ctx, x, y + dir * k, 4, R.hull[7]);
        }
        gfx.glow(ctx, x, y, 44, R.orange[5]);
      }
      t.put((top ? t.sprites.ventTop : t.sprites.vent)[Math.floor(time / 20) % 2], 0, top ? 2 : -2);
    },
    dredger(t) {
      const { ctx, gfx, e, x, y, time } = t;
      const links = SL.enemies.armLinks(e);
      t.put(t.sprites.dredgerBody, 6, -6);
      // The sweep is shown before it comes.
      if (e.warning && Math.floor(time / 5) % 2) {
        for (let a = Math.PI * 0.9; a < Math.PI * 1.36; a += 0.07) {
          gfx.rect(ctx, x - 70 + Math.cos(a) * SL.enemies.DREDGER.arm, y - 40 + Math.sin(a) * SL.enemies.DREDGER.arm, 6, 6, R.gold[5]);
        }
      }
      links.forEach((p, i) => gfx.blit(ctx, i === links.length - 1 ? t.sprites.bucket : t.sprites.dredgerLink, p.x, p.y));
      t.mark(ctx, x - 50, y + SL.enemies.DREDGER.cabY, 34, time, R.cyan[4]);
      t.wear(ctx, e, time, [[-30, -60], [30, 0], [50, -40], [-10, 30], [60, 40], [0, -20]]);
    }
  });

  // ---- the bell --------------------------------------------------------------

  SL.bossArtists = SL.bossArtists || {};
  SL.bossArtists.hushbell = function (gfx) {
    const bodies = [gfx.sprite(bellBody(false)), gfx.sprite(bellBody(true))];
    const valves = [gfx.sprite(valve(false, 0)), gfx.sprite(valve(false, 1)), gfx.sprite(valve(true, 0))];
    const lamps = lamp.map(img => gfx.sprite(img));
    const jars = jar.map(img => gfx.sprite(img));
    const B = () => SL.hushbell;

    // A ring as dots, leaving its gaps open.
    function ring(ctx, x, y, r, gaps, half, color, size, time) {
      const n = Math.max(40, Math.round(r * Math.PI * 2 / 14));
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 - Math.PI;
        if (gaps.some(g => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < half)) continue;
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (px < -8 || px > C.width || py < 0 || py > C.height) continue;
        gfx.rect(ctx, px - size / 2, py - size / 2, size, size, color[(i + Math.floor(time / 4)) % 3 ? 0 : 1]);
      }
    }

    function draw(ctx, world, time) {
      const b = world.boss;
      const shake = b.dying ? Math.round(Math.sin(time * 1.9) * 6) : 0;
      const x = Math.round(b.x) + shake, y = Math.round(b.y);
      // The chain it hangs from.
      for (let cy = y - 138; cy > C.play.top; cy -= 22) {
        gfx.disc(ctx, x, cy, 9, R.gun[4]);
        gfx.disc(ctx, x, cy, 4, R.night[1]);
      }
      if (b.next) {
        // Where the next ring will let you through.
        const k = b.next.t / B().RING.warn;
        gfx.glow(ctx, x, y, 90 + Math.round(k * 4) * 15, R.cyan[4]);
        for (const g of b.next.gaps) {
          for (let d = 150; d < C.width; d += 34) {
            const px = b.x + Math.cos(g) * d, py = b.y + Math.sin(g) * d;
            if (px > 0 && py > C.play.top && py < C.play.bottom && Math.floor(time / 6) % 2) gfx.rect(ctx, px - 3, py - 3, 6, 6, R.green[5]);
          }
        }
      }
      for (const wave of b.rings) ring(ctx, wave.x, wave.y, wave.r, wave.gaps, wave.half, [art.BULLET.glow, art.BULLET.core], 8, time);
      gfx.blit(ctx, bodies[b.phase === 3 ? 1 : 0], x, y - 6);
      for (const p of b.parts) {
        if (p.phase !== b.phase && !(p.phase === 1 && b.phase < 3)) continue;
        if (p.flash > 2) ctx.globalAlpha = 0.6;
        if (p.phase === 1) gfx.blit(ctx, valves[p.hp > 0 ? Math.floor(time / 10) % 2 : 2], p.x, p.y);
        else if (p.phase === 2 && p.hp > 0) {
          gfx.glow(ctx, p.x, p.y, 50, R.gold[4]);
          gfx.blit(ctx, lamps[Math.floor(time / 8) % 2], p.x, p.y);
        } else if (p.phase === 3 && p.hp > 0) {
          gfx.glow(ctx, p.x, p.y, 70, R.cyan[5]);
          gfx.blit(ctx, jars[Math.floor(time / 12) % 2], p.x, p.y);
        }
        ctx.globalAlpha = 1;
      }
    }

    function smoke(world, effects, clock) {
      const b = world.boss;
      if (clock % 9) return;
      for (const p of b.parts) if (p.phase === b.phase && p.hp < p.maxHp / 2) effects.smoke(p.x + 8, p.y - 10, 1, p.w * 0.6);
    }

    return { draw, smoke };
  };

  // ---- scenery: looks 14 to 18 -----------------------------------------------

  const TILE = 1920;
  const H = C.height;
  const wrap = (x, draw) => { draw(x - TILE); draw(x); draw(x + TILE); };

  // Pale light from the ice far above.
  function shafts(ctx, rng) {
    for (let i = 0; i < 9; i++) {
      const x = i * TILE / 9 + rng() * 120, w = 30 + rng() * 70;
      wrap(x, px => {
        ctx.globalAlpha = 0.05;
        ctx.fillStyle = R.cyan[3];
        for (let y = 0; y < H * 0.8; y += 6) ctx.fillRect(Math.round(px - y * 0.3), y, Math.round(w + y * 0.12), 6);
        ctx.globalAlpha = 1;
      });
    }
    // The underside of the ice.
    for (let x = 0; x < TILE; x += 24) {
      ctx.fillStyle = R.deep[3];
      ctx.fillRect(x, 0, 24, 40 + Math.floor(rng() * 22));
    }
  }

  const kelp = (tone, count, base) => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = rng() * TILE, h = 180 + rng() * 360, phase = rng() * 6;
      wrap(x, px => {
        for (let y = 0; y < h; y += 5) {
          const sway = Math.sin(y / 40 + phase) * 14 * (y / h + 0.2);
          ctx.fillStyle = R[tone][2];
          ctx.fillRect(Math.round(px + sway), base - y, 5, 6);
          if (y % 30 === 0) {
            ctx.fillStyle = R[tone][3];
            const side = y % 60 ? 1 : -1;
            for (let k = 0; k < 18; k += 3) ctx.fillRect(Math.round(px + sway + side * k), Math.round(base - y - k * 0.4), 4, 5);
          }
        }
      });
    }
  };

  // Walls of the trench, far off.
  function cliffs(ctx, rng) {
    let top = 120, low = 560;
    for (let x = 0; x < TILE; x += 32) {
      top = Math.max(40, Math.min(230, top + (rng() - 0.5) * 70));
      low = Math.max(470, Math.min(660, low + (rng() - 0.5) * 70));
      ctx.fillStyle = R.deep[1];
      ctx.fillRect(x, 0, 32, Math.round(top));
      ctx.fillRect(x, Math.round(low), 32, H);
      ctx.fillStyle = R.deep[2];
      ctx.fillRect(x, Math.round(top) - 4, 32, 4);
      ctx.fillRect(x, Math.round(low), 32, 4);
    }
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = rng() < 0.5 ? R.teal[2] : R.violet[2];
      ctx.fillRect(Math.floor(rng() * TILE), rng() < 0.5 ? 20 + Math.floor(rng() * 110) : 580 + Math.floor(rng() * 120), 4, 4);
    }
  }

  function pipes(ctx, rng) {
    for (let y = 120; y < H - 80; y += 180) {
      const h = 24 + Math.floor(rng() * 24);
      ctx.fillStyle = R.deep[2];
      ctx.fillRect(0, y, TILE, h);
      ctx.fillStyle = R.deep[3];
      ctx.fillRect(0, y, TILE, 4);
      for (let x = 60; x < TILE; x += 240) ctx.fillRect(x, y - 6, 18, h + 12);
    }
    for (let x = 100; x < TILE; x += 320) {
      wrap(x, px => {
        ctx.fillStyle = R.night[2];
        ctx.fillRect(px, 60, 70, H - 120);
        ctx.fillStyle = R.night[3];
        ctx.fillRect(px, 60, 5, H - 120);
        for (let y = 110; y < H - 140; y += 90) {
          ctx.fillStyle = rng() < 0.5 ? R.orange[1] : R.teal[2];
          ctx.fillRect(px + 30, y, 12, 12);
        }
      });
    }
  }

  // The towers and domes of a city where nobody may make a sound.
  function city(ctx, rng) {
    for (let x = 0; x < TILE; x += 110) {
      const w = 60 + Math.floor(rng() * 50), h = 140 + Math.floor(rng() * 300), top = H - h;
      ctx.fillStyle = R.night[2];
      ctx.fillRect(x, top, w, h);
      for (let k = 0; k < w / 2; k += 3) ctx.fillRect(x + k, Math.round(top - Math.sqrt(k / (w / 2)) * w * 0.45), w - k * 2, 4);
      ctx.fillStyle = R.night[3];
      ctx.fillRect(x, top, 3, h);
      for (let y = top + 20; y < H - 30; y += 34) {
        for (let k = 12; k < w - 12; k += 22) {
          if (rng() < 0.12) {
            ctx.fillStyle = R.gold[1];
            ctx.fillRect(x + k, y, 6, 10);
          }
        }
      }
    }
  }

  // Great silent bells hanging in the dark.
  function bells(ctx, rng) {
    for (let x = 180; x < TILE; x += 384) {
      wrap(x, px => {
        const y = 60 + rng() * 120, s = 0.7 + rng() * 0.8;
        ctx.fillStyle = R.dusk[2];
        ctx.fillRect(Math.round(px - 3), 0, 6, Math.round(y));
        for (let k = 0; k < 110 * s; k += 4) {
          const w = (24 + k * 0.6 + (k > 90 * s ? 26 : 0)) * s;
          ctx.fillRect(Math.round(px - w / 2), Math.round(y + k), Math.round(w), 4);
        }
        ctx.fillStyle = R.dusk[3];
        ctx.fillRect(Math.round(px - 48 * s), Math.round(y + 108 * s), Math.round(96 * s), 4);
      });
    }
  }

  SL.scenery = SL.scenery || [];
  SL.scenery[14] = { sky: ['deep', 'deep', 101], tint: ['teal', 'green', 'deep'], mids: [['s14a', shafts, 0.1], ['s14b', kelp('deep', 26, H), 0.35], ['s14c', kelp('deep', 12, H + 40), 0.7]] };
  SL.scenery[15] = { sky: ['deep', 'night', 102], tint: ['blue', 'violet', 'night'], mids: [['s15a', cliffs, 0.4]] };
  SL.scenery[16] = { sky: ['night', 'deep', 103], tint: ['teal', 'orange', 'deep'], mids: [['s16a', pipes, 0.45]] };
  SL.scenery[17] = { sky: ['night', 'night', 104], tint: ['violet', 'gold', 'night'], mids: [['s17a', city, 0.3]] };
  SL.scenery[18] = { sky: ['dusk', 'deep', 105], tint: ['cyan', 'gold', 'dusk'], mids: [['s18a', bells, 0.2]] };

  SL.ground = SL.ground || [];
  SL.ground[14] = { plate: 'olive', trim: 'gold', level: 0.45, rock: true };
  SL.ground[15] = { plate: 'gun', trim: 'gold', level: 0.45, rock: true };
  SL.ground[16] = { plate: 'steel', trim: 'orange', level: 0.38 };
  SL.ground[17] = { plate: 'violet', trim: 'gold', level: 0.36, city: true };
  SL.ground[18] = { plate: 'steel', trim: 'gold', level: 0.4 };
})(globalThis.SL || (globalThis.SL = {}));

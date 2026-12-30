// How missions 5 and 6 look: the pressure gardens and the choir vault, what lives in
// them, their mid bosses and bosses. Everything registers itself, like deepart.js.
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
  const one = (w, h, paint) => frames(1, w, h, paint)[0];

  // ---- the gardens ----------------------------------------------------------

  const seedpod = frames(2, 44, 52, (p, i) => {
    p.ellipse(22, 28, 17 + i, 21 - i, 'olive', 0.55);
    p.line(22, 8, 22, 48, R.olive[1]);
    p.line(12, 14, 9, 40, R.olive[2]);
    p.line(32, 14, 35, 40, R.olive[2]);
    for (let k = 0; k < 4; k++) p.sphere(15 + (k % 2) * 14, 18 + k * 7, 3, i ? 'gold' : 'orange', 0.8);
    p.poly([[22, 8], [14, 1], [20, 3], [22, 0], [25, 4], [31, 2]], 'green', 0.55);
  });
  const creeperTip = one(58, 40, p => {
    p.ellipse(29, 20, 26, 16, 'green', 0.45);
    p.poly([[6, 18], [29, 8], [52, 18], [29, 30]], 'red', 0.45);
    for (let x = 12; x < 50; x += 7) p.poly([[x, 17], [x + 3, 24], [x + 6, 17]], 'hull', 0.8);
    p.sphere(29, 10, 4, 'gold', 0.85);
  });
  const creeperLink = one(30, 24, p => {
    p.ellipse(15, 12, 11, 11, 'green', 0.4);
    p.poly([[1, 6], [8, 10], [3, 15]], 'olive', 0.7);
    p.poly([[29, 8], [22, 12], [27, 17]], 'olive', 0.7);
  });
  const puffer = frames(2, 50, 50, (p, i) => {
    p.sphere(25, 25, 18 + i * 2, 'violet', 0.55);
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + 0.3;
      p.sphere(25 + Math.cos(a) * 17, 25 + Math.sin(a) * 17, 5, 'green', 0.6);
    }
    p.sphere(25, 25, 6, 'gold', 0.6 + i * 0.3);
  });
  const shears = frames(2, 52, 34, (p, i) => {
    const gape = i ? 3 : 9;
    p.poly([[1, 16 - gape], [26, 13], [26, 17]], 'hull', 0.75);
    p.poly([[1, 18 + gape], [26, 17], [26, 21]], 'hull', 0.6);
    p.ellipse(35, 17, 14, 12, 'olive', 0.5);
    p.sphere(31, 14, 4, 'red', 0.75);
    p.rect(44, 8, 6, 18, 'gun', 0.55);
  });
  const fishcage = frames(2, 60, 64, (p, i) => {
    p.ellipse(30, 30, 26, 28, 'teal', 0.3);
    p.ellipse(30, 32 + i, 12, 8, 'gold', 0.75);
    p.poly([[40, 32 + i], [50, 24 + i], [50, 40 + i]], 'gold', 0.65);
    p.set(24, 30 + i, R.night[0]);
    for (let x = 8; x < 56; x += 11) p.line(x, 8, x, 54, R.gun[6]);
    p.rect(6, 54, 48, 8, 'rust', 0.55);
    p.rect(18, 1, 24, 6, 'rust', 0.5);
  });
  const prunerBody = one(164, 144, p => {
    p.ellipse(92, 72, 66, 60, 'olive', 0.45);
    p.rect(60, 108, 80, 30, 'gun', 0.5);
    for (let x = 68; x < 136; x += 18) p.sphere(x, 134, 8, 'steel', 0.45);
    p.poly([[40, 22], [92, 30], [70, 50]], 'green', 0.55);
    p.poly([[40, 122], [92, 114], [70, 94]], 'green', 0.5);
    p.ellipse(34, 72, 30, 28, 'gun', 0.55);
    p.sphere(30, 72, 18, 'gold', 0.55);
    p.sphere(26, 70, 8, 'red', 0.8);
    p.seam(96, 20, 148, 62, 'olive');
    p.seam(96, 124, 148, 82, 'olive');
  });
  const blade = one(60, 26, p => {
    p.poly([[0, 13], [30, 2], [60, 6], [60, 20], [30, 24]], 'hull', 0.7);
    p.line(4, 13, 58, 13, R.steel[2]);
    for (let x = 16; x < 56; x += 10) p.set(x, 8, R.hull[7]);
  });

  // ---- the vault ------------------------------------------------------------

  const tuner = frames(2, 34, 58, (p, i) => {
    p.rect(5 - i, 2, 7, 30, 'hull', 0.65);
    p.rect(22 + i, 2, 7, 30, 'hull', 0.65);
    p.ellipse(17, 33, 13, 8, 'steel', 0.6);
    p.rect(14, 38, 6, 16, 'steel', 0.5);
    p.sphere(17, 33, 5, i ? 'cyan' : 'violet', 0.8);
  });
  const metWeight = one(40, 40, p => {
    p.poly([[10, 4], [30, 4], [37, 36], [3, 36]], 'gold', 0.55);
    p.sphere(20, 22, 8, 'red', 0.6);
  });
  const metBase = one(48, 40, p => {
    p.poly([[14, 2], [34, 2], [46, 38], [2, 38]], 'rust', 0.5);
    p.sphere(24, 18, 6, 'gold', 0.75);
  });
  const usher = frames(2, 44, 46, (p, i) => {
    p.ellipse(22, 16, 11, 12, 'violet', 0.55);
    p.poly([[10, 24], [34, 24], [40, 40 - i * 3], [4, 40 - i * 3]], 'night', 0.7);
    p.sphere(17, 15, 3, 'gold', 0.9);
    p.sphere(27, 15, 3, 'gold', 0.9);
    p.rect(12, 40 - i * 3, 7, 5, 'steel', 0.5);
    p.rect(25, 40 - i * 3, 7, 5, 'steel', 0.5);
  });
  const note = frames(2, 28, 36, (p, i) => {
    p.ellipse(10, 27, 9, 7, i ? 'violet' : 'cyan', 0.7);
    p.rect(17, 4, 3, 24, 'hull', 0.7);
    p.poly([[19, 3], [27, 10], [25, 19], [23, 12], [19, 11]], i ? 'violet' : 'cyan', 0.65);
  });
  const voicejar = frames(2, 58, 66, (p, i) => {
    p.ellipse(29, 38, 24, 26, 'cyan', 0.3);
    p.rect(18, 4, 22, 12, 'gold', 0.55);
    for (let k = 0; k < 5; k++) p.sphere(17 + (k * 13 + i * 4) % 26, 24 + (k * 17 + i * 6) % 30, 4, k % 2 ? 'gold' : 'violet', 0.85);
    p.line(13, 24, 13, 52, R.hull[7]);
  });
  const cantorBody = one(144, 236, p => {
    p.poly([[46, 80], [110, 80], [140, 230], [20, 230]], 'night', 0.75);
    p.poly([[60, 90], [96, 90], [78, 160]], 'hull', 0.6);
    p.sphere(68, 46, 34, 'gold', 0.5);
    p.rect(44, 34, 16, 7, 'night', 0.3);
    p.sphere(50, 46, 6, 'red', 0.85);
    p.ellipse(52, 66, 14, 8, 'night', 0.3);
    p.line(56, 108, 4, 70, R.gold[6]);
    p.line(56, 110, 4, 72, R.gold[4]);
    for (let y = 120; y < 220; y += 24) p.sphere(78, y, 5, 'gold', 0.7);
  });

  // ---- the bosses -----------------------------------------------------------

  const rootBody = one(240, 420, p => {
    for (let k = 0; k < 9; k++) {
      const y = 20 + k * 47;
      p.poly([[120, 190 + (k - 4) * 18], [240, y], [240, y + 26], [130, 225 + (k - 4) * 18]], 'rust', 0.4);
    }
    p.ellipse(130, 210, 92, 104, 'rust', 0.45);
    p.ellipse(108, 210, 58, 66, 'olive', 0.4);
    for (let k = 0; k < 14; k++) p.sphere(120 + (k * 53) % 90, 130 + (k * 37) % 160, 7, k % 3 ? 'green' : 'olive', 0.55);
    p.ellipse(66, 210, 34, 46, 'night', 0.5);
  });
  const bud = frames(2, 52, 52, (p, i) => {
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 + i * 0.4;
      p.ellipse(26 + Math.cos(a) * 14, 26 + Math.sin(a) * 14, 10, 10, 'red', 0.5);
    }
    p.sphere(26, 26, 11, 'gold', 0.7);
  });
  const sac = frames(2, 62, 62, (p, i) => {
    p.sphere(31, 31, 26 + i * 2, 'green', 0.5);
    for (let k = 0; k < 7; k++) p.sphere(14 + (k * 19) % 36, 16 + (k * 29) % 32, 4, 'gold', 0.75);
  });
  const heart = frames(3, 86, 90, (p, i) => {
    p.ellipse(43, 45, 38, 42, 'violet', 0.4);
    if (i < 2) {
      p.sphere(43, 46, 24 + i * 3, 'red', 0.6);
      p.sphere(38, 40, 8, 'gold', 0.85);
    } else {
      // Closed: leaves folded over it.
      p.poly([[8, 45], [43, 4], [56, 45], [43, 86]], 'green', 0.45);
      p.poly([[78, 45], [43, 4], [30, 45], [43, 86]], 'olive', 0.45);
    }
  });
  const organBody = one(250, 460, p => {
    p.rect(60, 120, 190, 320, 'rust', 0.4);
    for (let k = 0; k < 9; k++) {
      const h = 90 + Math.abs(4 - k) * -16 + 80;
      p.rect(70 + k * 20, 190 - h, 14, h, k % 2 ? 'steel' : 'gold', 0.55);
      p.rect(72 + k * 20, 182 - h + 30, 10, 6, 'night', 0.3);
    }
    p.rect(36, 130, 40, 300, 'gun', 0.5);
    for (let y = 150; y < 420; y += 34) p.seam(80, y, 240, y, 'rust');
    for (let y = 330; y < 372; y += 12) {
      for (let x = 90; x < 230; x += 14) p.rect(x, y, 10, 8, 'hull', 0.75);
    }
    p.sphere(150, 260, 34, 'violet', 0.35);
    p.sphere(150, 260, 16, 'cyan', 0.6);
  });
  const mouth = frames(2, 62, 46, (p, i) => {
    p.poly([[2, 6], [30, 12], [60, 14], [60, 32], [30, 34], [2, 40]], 'gold', 0.55);
    p.ellipse(8, 23, 7, 15, 'night', 0.25);
    p.sphere(36, 23, 6, i ? 'red' : 'orange', 0.75);
  });
  const lung = frames(2, 76, 66, (p, i) => {
    p.rect(4, 4, 68, 10, 'gold', 0.55);
    p.rect(4, 52, 68, 10, 'gold', 0.5);
    for (let k = 0; k < 4; k++) p.poly([[10 + i * 6, 16 + k * 9], [70, 14 + k * 9], [70, 22 + k * 9]], 'red', 0.45);
  });
  // Matron Sill herself, small and straight-backed.
  const pulpit = frames(2, 72, 80, (p, i) => {
    p.poly([[22, 30], [46, 30], [58, 62], [10, 62]], 'violet', 0.45);
    p.sphere(34, 20, 12, 'hull', 0.6);
    p.ellipse(36, 11, 15, 8, 'violet', 0.5);
    p.rect(27, 19, 5, 2, 'night', 0.2);
    p.rect(37, 19, 5, 2, 'night', 0.2);
    p.line(22, 40, 6, 24 + i * 6, R.hull[6]);
    p.rect(8, 58, 56, 18, 'gold', 0.5);
    p.seam(10, 66, 62, 66, 'gold');
  });

  Object.assign(SL.sprites, {
    seedpod, creeperTip, creeperLink, puffer, shears, fishcage, prunerBody, blade,
    tuner, metWeight, metBase, usher, note, voicejar, cantorBody
  });

  // ---- actors ----------------------------------------------------------------

  SL.actorPainters = SL.actorPainters || {};
  const animated = (name, rate) => t => t.put(t.sprites[name][Math.floor((t.time + t.e.id * 7) / rate) % t.sprites[name].length]);
  Object.assign(SL.actorPainters, {
    pod(t) {
      const ripe = t.e.ripe !== undefined;
      if (ripe) t.gfx.glow(t.ctx, t.x, t.y, 40, art.BULLET.glow);
      t.put(t.sprites.seedpod[ripe ? Math.floor(t.time / 4) % 2 : 0]);
    },
    puffer(t) {
      // Swells with light before it lets its ring go.
      const k = (t.e.t + t.e.id * 29) % 170;
      if (k >= 110 && k < 150) t.gfx.glow(t.ctx, t.x, t.y, 34 + (k - 110) / 2, art.BULLET.glow);
      animated('puffer', 24)(t);
    },
    shears(t) {
      if (t.e.dash) t.gfx.rect(t.ctx, t.x + 22, t.y - 2, 12 + t.time % 3 * 4, 4, R.orange[5]);
      t.put(t.sprites.shears[t.e.aim > 40 && !t.e.dash ? Math.floor(t.time / 6) % 2 : 0]);
    },
    creeper(t) {
      const { ctx, gfx, e, x, y, time } = t;
      const way = -(e.side || 1);
      for (let d = 16; d < (e.length || 0); d += 22) gfx.blit(ctx, t.sprites.creeperLink, x + Math.sin(d / 30) * 4, y + way * d);
      const shake = e.warning && e.x < C.width ? Math.round(Math.sin(time * 1.4) * 3) : 0;
      // It shows how far it will reach before it grows.
      if (e.warning && Math.floor(time / 6) % 2) {
        for (let d = 30; d <= SL.enemies.CREEPER.length; d += 24) gfx.rect(ctx, x - 2, y + way * d, 4, 10, R.gold[5]);
      }
      t.put(t.sprites.creeperTip, shake, way * (e.length || 0));
    },
    fishcage(t) {
      t.gfx.glow(t.ctx, t.x, t.y, 46, R.gold[4]);
      t.put(t.sprites.fishcage[Math.floor(t.time / 20) % 2]);
    },
    pruner(t) {
      const { ctx, gfx, e, x, y, time } = t;
      const P2 = SL.enemies.PRUNER;
      const k = e.t % P2.cycle;
      // The blades show where they will close before they come.
      if (e.mode === 'work' && k >= P2.warn - 55 && k < P2.warn && Math.floor(time / 5) % 2) {
        for (let px = x - 70 - P2.reach; px < x - 70; px += 30) {
          for (const d of [-P2.high, -P2.low, P2.low, P2.high]) gfx.rect(ctx, px, y + d, 14, 3, R.gold[5]);
        }
      }
      const b = SL.enemies.blades(e);
      if (b) {
        for (const by of b.ys) {
          for (let d = 40; d < b.reach; d += 50) gfx.blit(ctx, t.sprites.blade, x - 60 - d, by);
          gfx.rect(ctx, x - 60, Math.min(by, y), 12, Math.abs(by - y), R.gun[4]);
        }
      }
      t.put(t.sprites.prunerBody);
      // Before each fan.
      if (e.mode === 'work' && (k < 30 || k >= 250 && k < 290)) gfx.glow(ctx, x - 62, y, 52, art.BULLET.glow);
      t.mark(ctx, x - 52, y, 30, time, R.red[4]);
      t.wear(ctx, e, time, [[0, -40], [30, 20], [50, -20], [-10, 40], [40, 50], [10, 0]]);
    },
    fork(t) {
      if (t.e.ringing) t.gfx.glow(t.ctx, t.x, t.y - 14, 30, R.cyan[4]);
      t.put(t.sprites.tuner[t.e.ringing ? Math.floor(t.time / 3) % 2 : 0]);
    },
    metronome(t) {
      const { ctx, gfx, e, x, y } = t;
      const p = SL.enemies.weight(e, e.time || 0);
      for (let k = 0; k <= 1; k += 0.08) gfx.rect(ctx, x + (p.x - x) * k - 2, y + (p.y - y) * k - 2, 4, 4, R.gun[6]);
      t.put(t.sprites.metBase);
      gfx.glow(ctx, p.x, p.y, 28, R.gold[4]);
      gfx.blit(ctx, t.sprites.metWeight, p.x, p.y);
    },
    usher(t) {
      // Its eyes flare through the beat before it fires.
      if (t.world.playTime % (SL.enemies.BEAT * 4) >= SL.enemies.BEAT * 3) t.gfx.glow(t.ctx, t.x, t.y - 8, 32, art.BULLET.glow);
      t.put(t.sprites.usher[t.e.way !== undefined && t.world.playTime % SL.enemies.BEAT < 16 ? 1 : 0]);
    },
    note: animated('note', 12),
    voicejar(t) {
      t.gfx.glow(t.ctx, t.x, t.y, 46, R.cyan[4]);
      t.put(t.sprites.voicejar[Math.floor(t.time / 16) % 2]);
    },
    cantor(t) {
      const { ctx, gfx, e, x, y, time } = t;
      const Q = SL.enemies.CANTOR;
      // Where the next row will let you through.
      if (e.gap !== undefined && Math.floor(time / 5) % 2) {
        const top = C.play.top + 40 + e.gap * Q.spacing - Q.spacing / 2;
        for (let px = 30; px < x - 90; px += 44) {
          gfx.rect(ctx, px, top + 6, 20, 3, R.green[5]);
          gfx.rect(ctx, px, top + Q.spacing * 2 - 8, 20, 3, R.green[5]);
        }
      }
      t.put(t.sprites.cantorBody);
      t.mark(ctx, x - 40, y + Q.headY, 36, time, R.red[4]);
      // Before its three aimed shots.
      const beat = SL.enemies.BEAT;
      if (e.mode === 'work' && e.t % (beat * 4) < beat && e.t % (beat * 8) > beat * 4) {
        gfx.glow(ctx, x - 40, y + Q.headY, 58, art.BULLET.glow);
      }
      t.wear(ctx, e, time, [[0, 0], [30, 50], [-20, 70], [20, -20], [40, 90], [-30, 100]]);
    }
  });

  // ---- the bosses ------------------------------------------------------------

  // images: part id without its number -> animation frames. body: the large figure.
  const artist = (body, images, offset, extra) => function (gfx) {
    const big = gfx.sprite(body);
    const parts = {};
    for (const [key, list] of Object.entries(images)) parts[key] = list.map(img => gfx.sprite(img));
    return {
      draw(ctx, world, time) {
        const b = world.boss;
        const shake = b.dying ? Math.round(Math.sin(time * 1.9) * 6) : 0;
        const x = Math.round(b.x) + shake, y = Math.round(b.y);
        if (extra) extra(gfx, ctx, b, time);
        gfx.blit(ctx, big, x + offset, y);
        // What is about to be thrown, and which way.
        if (Math.floor(time / 5) % 2) {
          for (const m of b.marks) {
            gfx.glow(ctx, m.x, m.y, 30, R.gold[5]);
            for (const [sx, sy, vx, vy] of m.shots) {
              for (let k = 30; k <= 120; k += 30) {
                const px = sx + vx * k / 2, py = sy + vy * k / 2;
                if (px > 0 && py > C.play.top && py < C.play.bottom) gfx.rect(ctx, px - 2, py - 2, 4, 4, R.gold[6]);
              }
            }
          }
        }
        for (const p of b.parts) {
          if (p.phase !== b.phase || p.hp <= 0) continue;
          const list = parts[p.id.replace(/\d+$/, '')];
          if (p.flash > 2) ctx.globalAlpha = 0.6;
          if (!p.closed) gfx.glow(ctx, p.x, p.y, Math.round(p.w * 0.8), R.red[4]);
          gfx.blit(ctx, list[p.closed ? list.length - 1 : Math.floor(time / 10) % 2], p.x, p.y);
          ctx.globalAlpha = 1;
        }
      },
      smoke(world, effects, clock) {
        const b = world.boss;
        if (clock % 9) return;
        for (const p of b.parts) if (p.phase === b.phase && p.hp < p.maxHp / 2) effects.smoke(p.x + 8, p.y - 10, 1, p.w * 0.6);
      }
    };
  };

  SL.bossArtists = SL.bossArtists || {};
  SL.bossArtists.rootheart = artist(rootBody, { bud, sac, heart }, 30, (gfx, ctx, b) => {
    // The long roots the buds sit on.
    for (const p of b.parts) {
      if (p.phase !== 1 || b.phase !== 1) continue;
      for (let k = 0.05; k < 1; k += 0.07) gfx.disc(ctx, p.x + (b.x - p.x) * k, p.y + (b.y - p.y) * k, 7, R.rust[3]);
    }
  });
  SL.bossArtists.organ = artist(organBody, { pipe: mouth, lung, pulpit }, 30);

  // ---- scenery: looks 19 to 28 ----------------------------------------------

  const TILE = 1920;
  const H = C.height;
  const wrap = (x, draw) => { draw(x - TILE); draw(x); draw(x + TILE); };

  // Tall stalks with heads, from the garden floor.
  const stalks = (tone, head, count) => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = rng() * TILE, h = 120 + rng() * 380, phase = rng() * 6, r = 6 + rng() * 12;
      wrap(x, px => {
        ctx.fillStyle = R[tone][2];
        for (let y = 0; y < h; y += 5) ctx.fillRect(Math.round(px + Math.sin(y / 60 + phase) * 10), H - y, 4, 6);
        ctx.fillStyle = R[head][2];
        const top = Math.round(px + Math.sin(h / 60 + phase) * 10);
        for (let k = -r; k <= r; k += 3) {
          const w = Math.round(Math.sqrt(r * r - k * k));
          ctx.fillRect(top - w, Math.round(H - h + k), w * 2, 3);
        }
      });
    }
  };

  // Domes of glass over the beds.
  function domes(ctx, rng) {
    for (let x = 100; x < TILE; x += 320) {
      const r = 90 + rng() * 70;
      wrap(x, px => {
        ctx.fillStyle = R.teal[2];
        for (let a = 0; a <= Math.PI; a += 0.03) ctx.fillRect(Math.round(px + Math.cos(a) * r), Math.round(H - 90 - Math.sin(a) * r * 1.4), 4, 4);
        for (let k = -2; k <= 2; k++) ctx.fillRect(Math.round(px + k * r / 3), Math.round(H - 90 - r * 1.2 + Math.abs(k) * 22), 2, Math.round(r * 1.2 - Math.abs(k) * 22));
        ctx.fillStyle = R.deep[3];
        ctx.fillRect(Math.round(px - r), H - 90, Math.round(r * 2), 90);
      });
    }
  }

  // Roots that reach across the dark.
  function roots(ctx, rng) {
    for (let i = 0; i < 16; i++) {
      let x = rng() * TILE, y = rng() < 0.5 ? 0 : H;
      const way = y ? -1 : 1, lean = (rng() - 0.5) * 2;
      for (let k = 0; k < 70; k++) {
        const w = Math.max(3, 20 - k / 4);
        ctx.fillStyle = R.rust[1];
        ctx.fillRect(Math.round((x % TILE + TILE) % TILE), Math.round(y), Math.round(w), 8);
        x += lean * 3 + Math.sin(k / 7 + i) * 4;
        y += way * 5;
      }
    }
  }

  // Arches that go up out of sight.
  const arches = (tone, step, lamp) => function (ctx, rng) {
    for (let x = 0; x < TILE; x += step) {
      const r = step / 2 - 20;
      ctx.fillStyle = R[tone][2];
      ctx.fillRect(x, 170, 18, H - 170);
      for (let a = 0; a <= Math.PI; a += 0.04) ctx.fillRect(Math.round(x + step / 2 - Math.cos(a) * (r + 12)), Math.round(170 - Math.sin(a) * r), 10, 10);
      if (rng() < 0.7) {
        ctx.fillStyle = R[lamp][2];
        ctx.fillRect(x + 6, 240 + Math.floor(rng() * 200), 6, 12);
      }
    }
  };

  // Shelf upon shelf of jars.
  function shelves(ctx, rng) {
    for (let y = 130; y < H - 40; y += 110) {
      ctx.fillStyle = R.rust[2];
      ctx.fillRect(0, y, TILE, 6);
      for (let x = 10; x < TILE; x += 48) {
        if (rng() < 0.25) continue;
        ctx.fillStyle = R.deep[3];
        ctx.fillRect(x, y - 44, 30, 44);
        ctx.fillRect(x + 6, y - 52, 18, 8);
        // Some are empty: their voices have been sent away.
        if (rng() < 0.45) {
          ctx.fillStyle = rng() < 0.5 ? R.cyan[2] : R.violet[3];
          ctx.fillRect(x + 8 + Math.floor(rng() * 10), y - 30 + Math.floor(rng() * 18), 6, 6);
        }
      }
    }
  }

  // Cog wheels, large and slow.
  function cogs(ctx, rng) {
    for (let x = 140; x < TILE; x += 320) {
      const y = 120 + rng() * 460, r = 60 + rng() * 80;
      wrap(x, px => {
        ctx.fillStyle = R.dusk[2];
        for (let a = 0; a < Math.PI * 2; a += 0.03) ctx.fillRect(Math.round(px + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 8, 8);
        for (let k = 0; k < 14; k++) {
          const a = k / 14 * Math.PI * 2;
          ctx.fillRect(Math.round(px + Math.cos(a) * (r + 10)), Math.round(y + Math.sin(a) * (r + 10)), 16, 16);
          if (k % 3 === 0) for (let d = 0; d < r; d += 8) ctx.fillRect(Math.round(px + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), 8, 8);
        }
      });
    }
  }

  // The great pipes of the organ.
  function pipesOfOrgan(ctx, rng) {
    for (let x = 0; x < TILE; x += 40) {
      const h = 200 + Math.floor((Math.sin(x / 150) + 1) * 170 + rng() * 40);
      ctx.fillStyle = R.dusk[2];
      ctx.fillRect(x, H - h, 26, h);
      ctx.fillStyle = R.dusk[3];
      ctx.fillRect(x, H - h, 4, h);
      ctx.fillStyle = R.night[1];
      ctx.fillRect(x + 6, H - h + 40, 14, 8);
    }
  }

  SL.scenery = SL.scenery || [];
  const look = (n, sky, tint, mids) => {
    SL.scenery[n] = { sky: [sky[0], sky[1], 100 + n], tint, mids: mids.map(([fn, speed], i) => ['s' + n + 'abc'[i], fn, speed]) };
  };
  look(19, ['deep', 'deep'], ['green', 'gold', 'deep'], [[stalks('olive', 'olive', 22), 0.3], [stalks('deep', 'teal', 10), 0.65]]);
  look(20, ['deep', 'night'], ['teal', 'violet', 'deep'], [[stalks('teal', 'deep', 34), 0.45]]);
  look(21, ['night', 'deep'], ['cyan', 'gold', 'deep'], [[domes, 0.35], [stalks('olive', 'violet', 8), 0.6]]);
  look(22, ['night', 'night'], ['orange', 'violet', 'night'], [[roots, 0.4]]);
  look(23, ['dusk', 'deep'], ['violet', 'gold', 'dusk'], [[roots, 0.2]]);
  look(24, ['night', 'deep'], ['blue', 'gold', 'night'], [[arches('dusk', 240, 'gold'), 0.35]]);
  look(25, ['night', 'night'], ['cyan', 'violet', 'night'], [[shelves, 0.4]]);
  look(26, ['dusk', 'night'], ['orange', 'gold', 'dusk'], [[cogs, 0.35]]);
  look(27, ['night', 'dusk'], ['violet', 'cyan', 'night'], [[arches('dusk', 384, 'violet'), 0.25], [arches('night', 640, 'cyan'), 0.55]]);
  look(28, ['dusk', 'night'], ['gold', 'violet', 'dusk'], [[pipesOfOrgan, 0.2]]);

  SL.ground = SL.ground || [];
  const ground = (n, plate, trim, level, extra) => {
    SL.ground[n] = Object.assign({ plate, trim, level }, extra);
  };
  ground(19, 'olive', 'green', 0.45, { rock: true });
  ground(20, 'teal', 'gold', 0.36, { rock: true });
  ground(21, 'steel', 'green', 0.4);
  ground(22, 'rust', 'gold', 0.42, { rock: true });
  ground(23, 'rust', 'gold', 0.38);
  ground(24, 'violet', 'gold', 0.34);
  ground(25, 'rust', 'cyan', 0.42);
  ground(26, 'gun', 'gold', 0.45);
  ground(27, 'violet', 'cyan', 0.36, { city: true });
  ground(28, 'steel', 'gold', 0.4);
})(globalThis.SL || (globalThis.SL = {}));

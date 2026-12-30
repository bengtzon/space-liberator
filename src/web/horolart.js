// How Horol looks: a dark city of brass dials and conveyors, its machines with their
// lamps, and the figures of missions 9 and 10. The background is kept dim, and all that
// matters has a dark edge, so that shots and gold things stand out from the brass.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const art = SL.art;
  const R = art.RAMPS;
  const TILE = 1920, H = C.height;
  const wrap = (x, draw) => { draw(x - TILE); draw(x); draw(x + TILE); };

  // ---- the city behind ---------------------------------------------------------

  // Great dials, faint, with hands that stand at different hours.
  const dials = (count, radius) => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = (i + rng() * 0.6) * TILE / count, y = 140 + rng() * 300, r = radius * (0.6 + rng() * 0.6);
      const turn = rng() * Math.PI * 2;
      wrap(x, px => {
        for (let a = 0; a < 48; a++) {
          const long = a % 4 === 0 ? 12 : 5;
          for (let d = r - long; d < r; d += 4) {
            ctx.fillStyle = R.rust[2];
            ctx.fillRect(Math.round(px + Math.cos(a / 48 * Math.PI * 2) * d), Math.round(y + Math.sin(a / 48 * Math.PI * 2) * d), 4, 4);
          }
        }
        for (const [angle, length] of [[turn, 0.72], [turn * 7, 0.5]]) {
          for (let d = 0; d < r * length; d += 4) {
            ctx.fillStyle = R.rust[2];
            ctx.fillRect(Math.round(px + Math.cos(angle) * d), Math.round(y + Math.sin(angle) * d), 5, 5);
          }
        }
      });
    }
  };

  // Towers with rows of small lit windows.
  const towers = (base, height, step, tone) => function (ctx, rng) {
    for (let x = 0; x < TILE; x += step) {
      const w = step * (0.5 + rng() * 0.3), h = height * (0.5 + rng() * 0.5);
      ctx.fillStyle = R[tone][1];
      ctx.fillRect(x, Math.round(base - h), Math.round(w), H);
      ctx.fillStyle = R.rust[3];
      for (let y = base - h + 14; y < base - 10; y += 26) {
        for (let k = 8; k < w - 10; k += 18) if (rng() < 0.3) ctx.fillRect(Math.round(x + k), Math.round(y), 5, 8);
      }
    }
  };

  // Conveyors on posts, far off.
  const lines = y => function (ctx, rng) {
    ctx.fillStyle = R.gun[1];
    ctx.fillRect(0, y, TILE, 14);
    for (let x = 0; x < TILE; x += 120) ctx.fillRect(x + 40, y, 8, H - y);
    ctx.fillStyle = R.rust[2];
    for (let x = 0; x < TILE; x += 40) ctx.fillRect(x, y + 4, 12, 4);
    for (let x = 0; x < TILE; x += 96 + Math.floor(rng() * 3) * 24) ctx.fillRect(x, y - 16, 26, 16);
  };

  SL.scenery = SL.scenery || [];
  const look = (n, mids) => {
    SL.scenery[n] = {
      tint: ['rust', 'orange', 'night'], sky: ['night', 'ember', 100 + n],
      mids: mids.map(([fn, speed], i) => ['h' + n + 'abc'[i], fn, speed])
    };
  };
  look(39, [[dials(4, 150), 0.12], [towers(H - 60, 260, 130, 'gun'), 0.35]]);
  look(40, [[dials(3, 120), 0.1], [lines(H - 190), 0.45]]);
  look(41, [[dials(7, 100), 0.18], [towers(H - 30, 200, 190, 'rust'), 0.4]]);
  look(42, [[dials(5, 130), 0.12], [lines(H - 150), 0.3]]);
  look(43, [[dials(2, 280), 0.08], [towers(H - 40, 180, 240, 'gun'), 0.25]]);
  look(44, [[towers(H - 70, 380, 110, 'gun'), 0.2], [lines(H - 130), 0.45]]);
  look(45, [[dials(5, 160), 0.14], [towers(H - 30, 170, 170, 'rust'), 0.4]]);
  look(46, [[dials(9, 90), 0.2], [lines(H - 210), 0.4]]);
  look(47, [[dials(3, 220), 0.1], [dials(6, 80), 0.35]]);
  look(48, [[dials(2, 320), 0.06], [dials(5, 100), 0.2]]);

  SL.ground = SL.ground || [];
  for (let n = 39; n <= 48; n++) SL.ground[n] = { plate: 'gun', trim: 'gold', level: 0.46 };

  // ---- small helpers ------------------------------------------------------------

  const edged = (gfx, ctx, x, y, w, h, color) => {
    gfx.rect(ctx, x - 2, y - 2, w + 4, h + 4, art.BASE.outline);
    gfx.rect(ctx, x, y, w, h, color);
  };
  // A disc is painted once, edge and all, and then laid down as a picture.
  const discs = {};
  const disc = (gfx, ctx, x, y, r, color) => {
    r = Math.round(r);
    const half = r + 3, key = r + color;
    let img = discs[key];
    if (!img) {
      img = discs[key] = SL.gfx.canvas(half * 2, half * 2);
      const c = img.getContext('2d');
      gfx.disc(c, half, half, r + 2, art.BASE.outline);
      gfx.disc(c, half, half, r, color);
    }
    ctx.drawImage(img, Math.round(x) - half, Math.round(y) - half);
  };
  const hand = (gfx, ctx, x, y, angle, length, color) => {
    for (let d = 0; d < length; d += 3) gfx.rect(ctx, x + Math.cos(angle) * d - 2, y + Math.sin(angle) * d - 2, 4, 4, color);
  };
  // A toothed wheel. It turns as far as `turn` says.
  const cogwheel = (gfx, ctx, x, y, r, turn, color, teeth) => {
    for (let i = 0; i < teeth; i++) {
      const a = turn + i / teeth * Math.PI * 2;
      edged(gfx, ctx, x + Math.cos(a) * r - 5, y + Math.sin(a) * r - 5, 10, 10, color);
    }
    disc(gfx, ctx, x, y, r - 3, color);
    disc(gfx, ctx, x, y, Math.max(3, r * 0.35), R.gun[2]);
  };

  // The lamp of a machine: dim while it runs, blue while held, blinking red before it goes.
  function lamp(gfx, ctx, world, time, x, y) {
    const T = SL.clockwork;
    let color = R.gold[3];
    if (T.starting(world)) color = Math.floor(time / 6) % 2 ? R.red[6] : R.night[2];
    else if (T.frozen(world)) color = R.cyan[6];
    disc(gfx, ctx, x, y, 5, color);
    if (T.frozen(world)) gfx.glow(ctx, x, y, 12, T.starting(world) ? R.red[4] : R.cyan[4]);
  }

  // ---- the machines --------------------------------------------------------------

  function machines(ctx, world, time) {
    const gfx = SL.gfx, L = SL.level, T = SL.clockwork;
    const data = world.level.data, clock = T.clock(world), scroll = world.scrollX;
    const off = (x, w) => x - scroll > C.width + 40 || x + w - scroll < -40;

    for (const g of data.gates) {
      if (off(g.x, g.w)) continue;
      const x = Math.round(g.x - scroll), gap = L.gateGap(g, clock, data);
      const closing = L.gateClosing(g, clock);
      for (const [top, h, at] of [[gap.ceiling, gap.top - gap.ceiling, gap.top - 14], [gap.bottom, gap.floor - gap.bottom, gap.bottom + 14]]) {
        if (h > 0) {
          edged(gfx, ctx, x + 2, top, g.w - 4, h, R.rust[3]);
          for (let y = 8; y < h - 4; y += 22) gfx.rect(ctx, x + 4, top + y, g.w - 8, 4, R.gold[3]);
        }
        lamp(gfx, ctx, world, time, x + g.w / 2, at);
      }
      // A door about to close says so.
      if (!world.freeze && closing > 0 && closing < 1 && Math.floor(time / 6) % 2) gfx.glow(ctx, x + g.w / 2, gap.top, 22, R.red[4]);
    }

    for (const k of data.crates) {
      if (off(k.x, k.w)) continue;
      const x = k.x - scroll + k.w / 2, y = L.cratePlace(k, clock);
      // The rail it goes up and down on.
      for (let d = -k.amp; d <= k.amp; d += 18) gfx.rect(ctx, x - 2, k.y + d, 4, 8, R.gun[3]);
      cogwheel(gfx, ctx, x, y, 29, clock / 26, R.gold[4], 10);
      lamp(gfx, ctx, world, time, x, y);
    }

    for (const p of data.presses) {
      if (off(p.x, p.w)) continue;
      const box = T.pressBox(data, p, clock);
      const striking = T.striking(world, p);
      const shake = striking ? Math.round(Math.sin(time * 1.9) * 3) : 0;
      const x = Math.round(p.x - scroll) + shake;
      const h = box.bottom - box.top, head = p.side > 0 ? box.top : box.bottom - 24;
      edged(gfx, ctx, x + 22, box.top, p.w - 44, h, R.gun[4]);
      edged(gfx, ctx, x, head, p.w, 24, R.rust[4]);
      for (let i = 6; i < p.w - 6; i += 16) gfx.rect(ctx, x + i, head + (p.side > 0 ? 3 : 15), 8, 6, R.gold[5]);
      lamp(gfx, ctx, world, time, x + p.w / 2, head + 12);
      // The way it is about to go.
      if (striking && Math.floor(time / 6) % 2) {
        const base = p.side > 0 ? box.bottom : box.top;
        for (let d = h + 14; d < p.reach; d += 28) gfx.rect(ctx, x + p.w / 2 - 3, base - p.side * d - 5, 6, 10, R.red[5]);
      }
    }

    for (const b of data.belts) {
      if (off(b.x - 30, b.w + 60)) continue;
      const x = b.x - scroll, under = b.y + T.PARCEL.h / 2;
      edged(gfx, ctx, x, under + 2, b.w, 10, R.gun[3]);
      for (let i = 0; i < b.w; i += 32) gfx.rect(ctx, x + i + 31 - (clock * b.speed) % 32, under + 4, 8, 6, R.gold[3]);
      lamp(gfx, ctx, world, time, x, under + 7);
      lamp(gfx, ctx, world, time, x + b.w, under + 7);
      for (const p of T.parcels(b, clock)) {
        const px = p.left - scroll;
        edged(gfx, ctx, px, p.top, p.right - p.left, p.bottom - p.top, R.rust[4]);
        gfx.rect(ctx, px + 23, p.top, 6, p.bottom - p.top, R.gold[4]);
        gfx.rect(ctx, px, p.top + 17, p.right - p.left, 6, R.gold[4]);
      }
    }

    for (const p of data.swings) {
      if (off(p.x - p.len, p.len * 2)) continue;
      const w = T.bob(data, p, clock);
      const px = p.x - scroll, bx = w.x - scroll;
      for (let i = 0; i <= 1; i += 0.06) gfx.rect(ctx, px + (bx - px) * i - 2, w.top + (w.y - w.top) * i - 2, 5, 5, R.gun[4]);
      disc(gfx, ctx, px, w.top + 4, 9, R.gun[5]);
      disc(gfx, ctx, bx, w.y, 32, R.gold[4]);
      disc(gfx, ctx, bx - 8, w.y - 8, 9, R.gold[6]);
      lamp(gfx, ctx, world, time, bx, w.y + 14);
    }
  }

  // The seconds that are left, where they are always seen.
  function stopped(ctx, world, time) {
    if (!(world.freeze > 0)) return;
    const gfx = SL.gfx, T = SL.clockwork;
    const w = 420, x = (C.width - w) / 2, y = C.play.bottom - 26;
    const soon = T.starting(world);
    edged(gfx, ctx, x, y, w, 10, R.night[2]);
    gfx.rect(ctx, x, y, w * world.freeze / T.FREEZE, 10, soon && Math.floor(time / 6) % 2 ? R.red[6] : soon ? R.red[4] : R.cyan[5]);
  }

  // A dark ring behind a thing to be picked up, so that gold shows against brass.
  const behind = (gfx, ctx, item) => disc(gfx, ctx, item.x, item.y, 20, R.night[0]);

  // ---- the figures -----------------------------------------------------------------

  SL.actorPainters = SL.actorPainters || {};
  const flashed = (t, color) => (t.e.flash > 2 && Math.floor(t.time / 3) % 2 ? R.hull[7] : color);
  const box = (t, dx, dy, w, h, color) => edged(t.gfx, t.ctx, t.x + dx, t.y + dy, w, h, flashed(t, color));
  const orb = (t, dx, dy, r, color) => disc(t.gfx, t.ctx, t.x + dx, t.y + dy, r, flashed(t, color));
  // A counter or a cabinet: a case on a post with a window.
  const caged = (t, shell, inside) => {
    box(t, -26, -28, 52, 56, shell);
    box(t, -18, -20, 36, 22, inside);
    for (let i = 0; i < 3; i++) t.gfx.rect(t.ctx, t.x - 14 + i * 11, t.y - 16 + (Math.floor(t.time / 20 + i) % 3) * 3, 7, 9, R.night[1]);
    box(t, -16, 8, 32, 14, R.gun[3]);
  };

  Object.assign(SL.actorPainters, {
    clockwork(t) {
      const e = t.e, world = t.world, T = SL.clockwork;
      const ready = !(world.freeze > 0);
      t.gfx.rect(t.ctx, t.x - 4, t.y + 24, 8, Math.max(0, C.play.bottom - t.y - 24), R.gun[3]);
      if (ready) t.gfx.glow(t.ctx, t.x, t.y, 44 + Math.sin(t.time / 9) * 6, R.cyan[3]);
      orb(t, 0, 0, 32, R.gold[4]);
      orb(t, 0, 0, 26, ready ? R.hull[7] : R.gun[3]);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        t.gfx.rect(t.ctx, t.x + Math.cos(a) * 21 - 2, t.y + Math.sin(a) * 21 - 2, 4, 4, R.blue[3]);
      }
      hand(t.gfx, t.ctx, t.x, t.y, ready ? t.time / 12 : -Math.PI / 2, 18, R.blue[3]);
      hand(t.gfx, t.ctx, t.x, t.y, ready ? t.time / 140 : 0, 12, R.blue[2]);
      // While it holds the machines, a ring counts down around it.
      if (e.holding && world.freeze > 0) {
        const soon = T.starting(world);
        const left = Math.ceil(world.freeze / T.FREEZE * 36);
        for (let i = 0; i < left; i++) {
          const a = -Math.PI / 2 + i / 36 * Math.PI * 2;
          t.gfx.rect(t.ctx, t.x + Math.cos(a) * 40 - 3, t.y + Math.sin(a) * 40 - 3, 6, 6,
            soon && Math.floor(t.time / 6) % 2 ? R.red[6] : R.cyan[6]);
        }
      }
    },
    cog(t) {
      cogwheel(t.gfx, t.ctx, t.x, t.y, 20, -t.e.t / 7, flashed(t, R.orange[5]), 8);
      t.gfx.rect(t.ctx, t.x - 8, t.y - 3, 5, 5, R.gold[7]);
    },
    stamper(t) {
      const shake = t.e.shaking ? Math.round(Math.sin(t.time * 2) * 3) : 0;
      box(t, -8 + shake, -52, 16, 30, R.gun[4]);
      box(t, -28 + shake, -24, 56, 30, R.teal[4]);
      box(t, -22 + shake, 8, 44, 22, R.rust[5]);
      t.gfx.rect(t.ctx, t.x - 18 + shake, t.y - 14, 12, 8, t.e.shaking ? R.red[6] : R.gold[6]);
    },
    courier(t) {
      const flap = Math.floor(t.time / 4) % 2 * 4;
      box(t, -20, -10, 36, 20, R.hull[4]);
      box(t, -26, -4, 8, 8, R.red[5]);
      box(t, -6, -18 + flap, 20, 6, R.steel[4]);
      t.gfx.rect(t.ctx, t.x - 16, t.y - 4, 8, 6, R.cyan[6]);
      if (!t.e.dropped) box(t, -8, 12, 18, 14, R.rust[4]);
    },
    parcel(t) {
      box(t, -16, -14, 32, 28, t.e.t > 40 && Math.floor(t.time / 5) % 2 ? R.red[5] : R.rust[5]);
      t.gfx.rect(t.ctx, t.x - 3, t.y - 14, 6, 28, R.hull[6]);
    },
    winder(t) {
      const turn = Math.floor(t.time / (t.e.winding ? 3 : 10)) % 2;
      box(t, -18, -5, 30, 10, R.violet[5]);
      orb(t, 14, 0, 11, R.violet[6]);
      orb(t, 14, 0, 4, R.night[1]);
      box(t, -20, -16 + turn * 8, 8, 22, R.violet[4]);
      if (t.e.winding) t.gfx.glow(t.ctx, t.x, t.y, 26, R.violet[4]);
    },
    auditor(t) {
      box(t, -20, -26, 40, 54, R.olive[4]);
      orb(t, 0, -30, 12, R.hull[5]);
      t.gfx.rect(t.ctx, t.x - 10, t.y - 33, 8, 5, R.night[1]);
      box(t, -26, -4, 24, 18, R.hull[6]);
      for (let i = 0; i < 3; i++) t.gfx.rect(t.ctx, t.x - 22, t.y + i * 5, 16, 2, R.night[2]);
      // The ring that keeps shots off while time runs.
      if (!t.e.ringed) return;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2 + t.time / 30;
        t.gfx.rect(t.ctx, t.x + Math.cos(a) * 40 - 3, t.y + Math.sin(a) * 40 - 3, 6, 6, R.teal[6]);
      }
    },
    counter(t) { caged(t, R.teal[3], R.gold[5]); },
    cabinet(t) { caged(t, R.olive[3], R.hull[6]); },
    timeclock(t) {
      box(t, -74, -104, 148, 208, R.rust[3]);
      box(t, -62, -92, 124, 14, R.gold[3]);
      orb(t, -30, -40, 40, R.gold[4]);
      orb(t, -30, -40, 33, R.hull[6]);
      hand(t.gfx, t.ctx, t.x - 30, t.y - 40, t.time / 25, 26, R.night[1]);
      hand(t.gfx, t.ctx, t.x - 30, t.y - 40, t.time / 300, 18, R.night[1]);
      // The card hatch swings open before it throws.
      const beat = t.e.bare ? 150 : 118;
      const open = t.e.mode === 'work' && (t.e.t % beat >= beat - 44 || t.e.t % beat < 12);
      box(t, -70, open ? 32 : 40, 90, open ? 28 : 12, R.night[1]);
      if (open) for (let i = 0; i < 3; i++) box(t, -60 + i * 24, 40, 16, 12, R.hull[6]);
      for (let i = 0; i < 3; i++) box(t, 20, 6 + i * 30, 40, 20, R.gun[3]);
      t.mark(t.ctx, t.x - 30, t.y - 40, 44, t.time, R.gold[4]);
      t.wear(t.ctx, t.e, t.time, [[20, -60], [-40, 60], [40, 40]]);
    },
    warden(t) {
      box(t, -60, -44, 120, 88, R.gun[4]);
      box(t, -48, -58, 60, 16, R.rust[4]);
      orb(t, -36, 0, 22, R.gold[4]);
      orb(t, -36, 0, 9, R.red[5]);
      for (let i = 0; i < 3; i++) box(t, 6 + i * 18, -30, 10, 60, R.gold[3]);
      t.wear(t.ctx, t.e, t.time, [[20, -30], [40, 20], [-20, 30]]);
    },
    weight(t) {
      const boss = t.world.enemies.find(o => o.id === t.e.carrier);
      if (boss) {
        for (let i = 0; i < 1; i += 0.07) {
          t.gfx.rect(t.ctx, boss.x - 60 + (t.x - boss.x + 60) * i - 3, boss.y + (t.y - boss.y) * i - 3, 6, 6, R.gun[4]);
        }
      }
      orb(t, 0, 0, 35, R.gold[4]);
      orb(t, -9, -9, 10, R.gold[6]);
      lamp(t.gfx, t.ctx, t.world, t.time, t.x, t.y + 14);
    }
  });

  // ---- the bosses ---------------------------------------------------------------------

  const artist = (body, part) => gfx => ({
    draw(ctx, world, time) {
      const b = world.boss;
      body(gfx, ctx, Math.round(b.x), Math.round(b.y), time, b, world);
      for (const p of b.parts) {
        if (p.hp <= 0) continue;
        part(gfx, ctx, p, time, p.flash > 2 && Math.floor(time / 3) % 2, b);
      }
    },
    smoke(world, effects, clock) {
      const b = world.boss;
      if (clock % 9) return;
      for (const p of b.parts) if (p.phase === b.phase && p.hp < p.maxHp / 2) effects.smoke(p.x + 8, p.y - 10, 1, p.w * 0.6);
    }
  });
  const shut = (gfx, ctx, p) => {
    edged(gfx, ctx, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, R.gun[3]);
    for (let y = -p.h / 2 + 6; y < p.h / 2 - 4; y += 14) gfx.rect(ctx, p.x - p.w / 2 + 4, p.y + y, p.w - 8, 5, R.gun[5]);
  };

  SL.bossArtists = SL.bossArtists || {};
  SL.bossArtists.abacus = artist((gfx, ctx, x, y) => {
    // A counting frame with its rods of beads.
    edged(gfx, ctx, x - 80, y - 260, 24, 520, R.rust[4]);
    edged(gfx, ctx, x + 90, y - 260, 24, 520, R.rust[4]);
    for (let k = -240; k <= 240; k += 80) {
      gfx.rect(ctx, x - 56, y + k - 3, 146, 6, R.gun[5]);
      for (let i = 0; i < 4; i++) disc(gfx, ctx, x - 40 + i * 24 + (k / 80 & 1) * 36, y + k, 11, i % 2 ? R.gold[4] : R.teal[4]);
    }
  }, (gfx, ctx, p, time, flash) => {
    const kind = p.id.replace(/\d+$/, '');
    if (kind === 'rail') {
      edged(gfx, ctx, p.x - 48, p.y - 4, 96, 8, R.gun[5]);
      for (let i = 0; i < 4; i++) disc(gfx, ctx, p.x - 36 + i * 24, p.y, 15, flash ? R.hull[7] : R.red[5]);
    } else if (kind === 'arm') {
      edged(gfx, ctx, p.x - 8, p.y - 32, 60, 14, R.gun[4]);
      edged(gfx, ctx, p.x - 30, p.y - 20, 56, 50, flash ? R.hull[7] : R.teal[4]);
      edged(gfx, ctx, p.x - 36, p.y + 14, 68, 16, R.red[4]);
    } else if (p.closed) shut(gfx, ctx, p);
    else {
      edged(gfx, ctx, p.x - 42, p.y - 40, 84, 80, flash ? R.hull[7] : R.red[3]);
      edged(gfx, ctx, p.x - 34, p.y - 32, 68, 64, R.hull[6]);
      for (let k = -22; k < 26; k += 10) gfx.rect(ctx, p.x - 26, p.y + k, 52, 3, R.night[2]);
    }
  });

  SL.bossArtists.greatclock = artist((gfx, ctx, x, y, time, b) => {
    // The great clock with its dial, and the ring of cogs round it.
    disc(gfx, ctx, x + 40, y, 190, R.rust[3]);
    disc(gfx, ctx, x + 40, y, 160, R.gun[3]);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      edged(gfx, ctx, x + 40 + Math.cos(a) * 140 - 5, y + Math.sin(a) * 140 - 5, 10, 10, R.gold[4]);
    }
    const turn = b.frozen ? 0 : time / 40;
    for (let i = 0; i < 6; i++) {
      const a = turn + i / 6 * Math.PI * 2;
      cogwheel(gfx, ctx, x + 40 + Math.cos(a) * 190, y + Math.sin(a) * 190, 24, -turn * 3, b.frozen ? R.cyan[4] : R.gold[3], 9);
    }
  }, (gfx, ctx, p, time, flash) => {
    const kind = p.id.replace(/\d+$/, '');
    if (p.closed) shut(gfx, ctx, p);
    else if (kind === 'hand') {
      edged(gfx, ctx, p.x - 46, p.y - 9, 92, 18, flash ? R.hull[7] : R.gold[5]);
      disc(gfx, ctx, p.x - 40, p.y, 15, flash ? R.hull[7] : R.red[5]);
    } else if (kind === 'spring') {
      disc(gfx, ctx, p.x, p.y, 31, flash ? R.hull[7] : R.teal[4]);
      for (let k = 26; k > 5; k -= 7) disc(gfx, ctx, p.x, p.y, k, k % 2 ? R.gold[5] : R.night[2]);
    } else {
      // Quill at the desk.
      edged(gfx, ctx, p.x - 36, p.y + 4, 72, 34, flash ? R.hull[7] : R.rust[4]);
      edged(gfx, ctx, p.x - 16, p.y - 24, 32, 28, flash ? R.hull[7] : R.gun[4]);
      disc(gfx, ctx, p.x, p.y - 34, 12, R.hull[5]);
      gfx.rect(ctx, p.x - 9, p.y - 36, 7, 5, R.cyan[6]);
      gfx.rect(ctx, p.x + 2, p.y - 36, 7, 5, R.cyan[6]);
    }
  });

  SL.horolArt = { machines, stopped, behind };
})(globalThis.SL || (globalThis.SL = {}));

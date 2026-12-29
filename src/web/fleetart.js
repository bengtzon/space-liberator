// How mission 3 looks: the belt and the fleet, their enemies and the flagship. Everything
// registers itself with the sprites, the scenery, the actors and the boss art.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const art = SL.art;
  const P = art.painter;
  const R = art.RAMPS;
  const CY = (C.play.top + C.play.bottom) / 2;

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

  function stone(size, seed, i) {
    const p = P(size, size);
    const rng = SL.createRng(seed);
    const mid = size / 2, turn = i * Math.PI / 8;
    const points = [];
    for (let k = 0; k < 11; k++) {
      const a = k / 11 * Math.PI * 2 + turn, r = mid * (0.74 + rng() * 0.22);
      points.push([mid + Math.cos(a) * r, mid + Math.sin(a) * r]);
    }
    p.poly(points, 'rust', 0.48, { bevel: 0.3, grad: 0.5 });
    // Craters turn with the stone.
    for (let k = 0; k < (size > 30 ? 5 : 2); k++) {
      const a = rng() * Math.PI * 2 + turn, d = rng() * mid * 0.55, r = size * (0.06 + rng() * 0.07);
      p.ellipse(mid + Math.cos(a) * d, mid + Math.sin(a) * d, r, r, 'rust', 0.28, { bevel: -0.3 });
    }
    return p.outline();
  }

  const rock = [0, 1, 2, 3].map(i => stone(56, 11, i));
  const pebble = [0, 1, 2, 3].map(i => stone(28, 23, i));

  const dart = frames(2, 34, 20, (p, i) => {
    p.poly([[1, 10], [14, 7], [26, 1], [32, 2], [27, 9], [33, 10], [27, 11], [32, 18], [26, 19], [14, 13]], 'violet', 0.6);
    p.seam(8, 10, 26, 10, 'violet');
    p.ellipse(13, 10, 4, 2.2, 'gold', 0.75);
    p.set(33, 10, i ? R.orange[7] : R.orange[4]);
  });

  // A gun port in the hull: a squat mount with a lens that points away from the hull.
  const cannon = frames(3, 44, 30, (p, i) => {
    p.poly([[2, 30], [8, 14], [36, 14], [42, 30]], 'gun', 0.6);
    p.rect(14, 4, 16, 16, 'steel', 0.5);
    p.rect(17, 0, 10, 8, 'gun', 0.7);
    p.sphere(22, 4, 4 + (i === 2 ? 1 : 0), i ? 'gold' : 'red', 0.55 + i * 0.15);
    p.seam(8, 22, 36, 22, 'gun');
    p.lamp(11, 25, 'orange', true);
    p.lamp(32, 25, 'orange');
  });
  const cannonTop = cannon.map(art.flipV);

  const bulwark = frames(3, 48, 48, (p, i) => {
    p.ellipse(24, 24, 22, 22, 'steel', 0.45, { bevel: 0.35 });
    p.ellipse(24, 24, 16, 16, 'gun', 0.3, { bevel: -0.2 });
    p.sphere(24, 24, 9 + (i === 1 ? 1 : 0), 'teal', 0.65);
    p.sphere(22, 22, 3, 'cyan', 0.85);
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + i * Math.PI / 6;
      p.sphere(24 + Math.cos(a) * 18, 24 + Math.sin(a) * 18, 3.5, 'gold', 0.65);
    }
  });

  // A mast with a dish that turns.
  const transmitter = frames(4, 44, 80, (p, i) => {
    p.poly([[10, 80], [16, 58], [28, 58], [34, 80]], 'gun', 0.6);
    p.rect(19, 18, 6, 42, 'steel', 0.55);
    for (let y = 26; y < 56; y += 8) p.seam(16, y, 28, y, 'steel');
    const w = [17, 12, 6, 12][i];
    p.ellipse(22, 16, w, 12, 'hull', 0.55, { bevel: 0.35 });
    p.ellipse(22, 16, w * 0.6, 7, 'gun', 0.35, { bevel: -0.2 });
    p.sphere(22, 16, 3, i % 2 ? 'gold' : 'red', 0.8);
    p.line(22, 4, 22, 0, R.steel[5]);
    p.lamp(22, 1, i % 2 ? 'green' : 'red', true);
  });

  // ---- the Broadside: a tall gunship seen from the side -------------------

  function broadsideHull() {
    const p = P(176, 396);
    p.poly([[40, 0], [176, 24], [176, 372], [40, 396], [14, 340], [24, 300], [8, 250], [24, 198], [8, 146], [24, 96], [14, 56]], 'gun', 0.55, { bevel: 0.3 });
    p.poly([[70, 30], [160, 46], [160, 350], [70, 366]], 'rust', 0.42);
    for (let y = 60; y < 340; y += 46) {
      p.rect(96, y, 56, 36, 'steel', 0.4);
      for (let k = 0; k < 3; k++) p.seam(104, y + 9 + k * 9, 144, y + 9 + k * 9, 'steel');
      p.lamp(100, y + 4, 'gold');
    }
    for (let y = 30; y < 370; y++) for (let x = 60; x < 72; x++) p.set(x, y, ((x + y) % 18) < 9 ? R.gold[5] : R.gun[1]);
    return p.outline();
  }

  // open: 0 shut, 1 about to open, 2 open.
  function port(open) {
    const p = P(72, 60);
    p.rect(8, 6, 60, 48, 'steel', 0.5, { bevel: 0.35 });
    if (open === 2) {
      p.rect(14, 12, 40, 36, 'night', 0.3, { bevel: -0.3 });
      p.sphere(34, 30, 14, 'red', 0.65);
      p.sphere(30, 26, 5, 'gold', 0.85);
      p.rect(0, 22, 16, 16, 'gun', 0.7);
    } else {
      for (let k = 0; k < 5; k++) p.rect(14, 12 + k * 7, 46, 6, 'gun', 0.55);
      p.lamp(62, 28, open ? 'gold' : 'red', !!open);
    }
    return p.outline();
  }

  // ---- the Sovereign -------------------------------------------------------

  function flagshipHull() {
    const h = C.play.bottom - C.play.top;
    const p = P(260, h);
    p.poly([[46, 0], [260, 0], [260, h], [46, h], [80, h - 70], [50, h - 150], [20, CY - C.play.top + 40], [20, CY - C.play.top - 40], [50, 150], [80, 70]], 'violet', 0.34, { bevel: 0.3 });
    p.rect(100, 16, 160, h - 32, 'gun', 0.5);
    for (let y = 30; y < h - 60; y += 64) {
      p.rect(130, y, 120, 54, 'violet', 0.42);
      for (let k = 0; k < 3; k++) p.seam(146, y + 14 + k * 12, 236, y + 14 + k * 12, 'violet');
      p.lamp(136, y + 6, 'gold', true);
    }
    // The launch bay in the middle, trimmed with far too much gold.
    p.rect(22, CY - C.play.top - 34, 86, 68, 'gold', 0.5);
    p.rect(30, CY - C.play.top - 26, 70, 52, 'night', 0.25, { bevel: -0.3 });
    return p.outline();
  }

  function deckGun(broken) {
    const p = P(84, 56);
    if (broken) {
      p.poly([[36, 10], [54, 18], [44, 30], [62, 36], [42, 52], [78, 46], [80, 12]], 'gun', 0.3);
      p.lamp(52, 30, 'orange', true);
    } else {
      p.rect(0, 16, 40, 10, 'steel', 0.55);
      p.rect(0, 32, 40, 10, 'steel', 0.5);
      p.ellipse(55, 29, 27, 26, 'gold', 0.45);
      p.sphere(55, 29, 13, 'red', 0.6);
    }
    return p.outline();
  }

  function generator(broken, i) {
    const p = P(66, 66);
    p.ellipse(33, 33, 31, 31, 'gun', 0.5, { bevel: 0.35 });
    if (broken) p.ellipse(33, 33, 18, 18, 'night', 0.2);
    else {
      p.sphere(33, 33, 21, 'cyan', 0.45 + i * 0.12);
      p.sphere(28, 28, 7, 'hull', 0.8);
    }
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + i * 0.5;
      p.sphere(33 + Math.cos(a) * 26, 33 + Math.sin(a) * 26, 4, 'steel', 0.6);
    }
    return p.outline();
  }

  // Zhurr in his battle throne: a very tall back, far too many ornaments.
  function throne(i) {
    const p = P(92, 100);
    p.poly([[30, 4], [46, 0], [62, 4], [70, 60], [22, 60]], 'violet', 0.5);
    for (const x of [26, 46, 66]) p.sphere(x, 6, 5, 'gold', 0.7);
    p.poly([[8, 58], [84, 58], [74, 80], [18, 80]], 'gold', 0.55, { bevel: 0.35 });
    p.rect(2, 46, 20, 16, 'violet', 0.55);
    p.rect(70, 46, 20, 16, 'violet', 0.55);
    // The tyrant himself.
    p.poly([[32, 58], [36, 38], [56, 38], [60, 58]], 'violet', 0.62);
    p.ellipse(46, 32, 8, 10, 'smoke', 0.82);
    p.poly([[37, 26], [39, 10], [53, 10], [55, 26]], 'violet', 0.35);
    p.rect(37, 22, 19, 4, 'gold', 0.65);
    p.sphere(46, 15, 3, 'red', 0.75);
    p.set(42, 31, R.red[6]);
    p.set(49, 31, R.red[6]);
    p.line(40, 37, 52, 37, R.gun[1]);
    // Thrusters.
    for (const x of [26, 46, 66]) {
      p.rect(x - 6, 80, 12, 8, 'gun', 0.6);
      p.sphere(x, 90 + i, 5, 'orange', 0.7);
    }
    return p.outline();
  }

  Object.assign(SL.sprites, {
    rock, pebble, dart, cannon, cannonTop, bulwark, transmitter,
    broadsideHull: broadsideHull(), ports: [port(0), port(1), port(2)]
  });

  // ---- actors --------------------------------------------------------------

  SL.actorPainters = SL.actorPainters || {};
  Object.assign(SL.actorPainters, {
    rock(t) { t.put(t.sprites.rock[Math.floor(t.e.t / 14 + t.e.id) % 4]); },
    pebble(t) { t.put(t.sprites.pebble[Math.floor(t.e.t / 7 + t.e.id) % 4]); },
    dart(t) {
      t.gfx.rect(t.ctx, t.x + 16, t.y - 1, 5 + t.time % 3 * 4, 3, R.orange[5]);
      t.put(t.sprites.dart[Math.floor(t.time / 5) % 2]);
    },
    cannon(t) {
      const { ctx, gfx, e, x, y, time } = t;
      const top = e.side < 0;
      const from = top ? y + 12 : y - 12, to = top ? C.play.bottom : C.play.top;
      const y0 = Math.min(from, to), length = Math.abs(to - from), half = SL.enemies.CANNON.half;
      if (e.firing) {
        const wob = time % 4 < 2 ? 2 : 0;
        gfx.rect(ctx, x - half - wob, y0, half * 2 + wob * 2, length, R.red[3]);
        gfx.rect(ctx, x - half + 3, y0, half * 2 - 6, length, R.red[5]);
        gfx.rect(ctx, x - 3, y0, 6, length, R.gold[7]);
        gfx.glow(ctx, x, from, 30, R.red[5]);
      } else if (e.charging) {
        // Dashed lines show where the beam will stand.
        for (let k = (time * 2) % 26; k < length; k += 26) {
          gfx.rect(ctx, x - half, y0 + k, 2, 13, R.red[5]);
          gfx.rect(ctx, x + half - 2, y0 + k, 2, 13, R.red[5]);
        }
        gfx.glow(ctx, x, from, 16 + time % 8, R.red[5]);
      }
      t.put((top ? t.sprites.cannonTop : t.sprites.cannon)[e.firing ? 2 : e.charging && time % 10 < 5 ? 1 : 0]);
    },
    bulwark(t) {
      const { ctx, gfx, x, y, time } = t;
      // The reach of its shield, drawn as a slow ring of dots.
      const reach = SL.enemies.FIELD;
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2 + time / 90;
        gfx.rect(ctx, x + Math.cos(a) * reach, y + Math.sin(a) * reach, 3, 3, i % 4 ? R.teal[3] : R.teal[5]);
      }
      gfx.glow(ctx, x, y, 40, R.teal[4]);
      t.put(t.sprites.bulwark[Math.floor(time / 9) % 3]);
    },
    transmitter(t) {
      const { ctx, gfx, x, y, time } = t;
      for (let k = 0; k < 2; k++) {
        const r = 14 + (time + k * 30) % 60;
        for (let i = 0; i < 14; i++) {
          const a = -Math.PI / 2 + (i - 6.5) * 0.12;
          gfx.rect(ctx, x + Math.cos(a) * r, y - 24 + Math.sin(a) * r, 2, 2, R.gold[r < 45 ? 6 : 4]);
        }
      }
      t.put(t.sprites.transmitter[Math.floor(time / 10) % 4]);
      SL.font.draw(ctx, 'TARGET', x - SL.font.width('TARGET', 2) / 2, y - 62, Math.floor(time / 10) % 2 ? R.gold[7] : R.orange[6], 2, art.BASE.outline);
    },
    broadside(t) {
      const { ctx, gfx, e, x, y, time } = t;
      t.put(t.sprites.broadsideHull);
      SL.enemies.PORTS.y.forEach((dy, i) => {
        const state = e.open === i ? 2 : e.opening === i && time % 8 < 4 ? 1 : 0;
        gfx.blit(ctx, t.sprites.ports[state], x - 78, y + dy);
        if (state === 2) t.mark(ctx, x - 82, y + dy, 24, time, R.red[4]);
      });
      t.wear(ctx, e, time, [[20, -120], [40, 30], [-20, 90], [30, -40], [50, 130], [0, -170]]);
    }
  });

  // ---- the flagship --------------------------------------------------------

  SL.bossArtists = SL.bossArtists || {};
  SL.bossArtists.sovereign = function (gfx) {
    const body = gfx.sprite(flagshipHull());
    const guns = [gfx.sprite(deckGun(false)), gfx.sprite(deckGun(true))];
    const gens = [gfx.sprite(generator(false, 0)), gfx.sprite(generator(false, 1)), gfx.sprite(generator(true, 0))];
    const thrones = [throne(0), throne(1)];
    const seats = thrones.map(img => gfx.sprite(img));
    const flash = gfx.sprite(art.silhouette(thrones[0], R.hull[7]));
    const B = () => SL.sovereign;

    function draw(ctx, world, time) {
      const b = world.boss;
      const shake = b.dying ? Math.round(Math.sin(time * 1.9) * 5) : 0;
      const hull = Math.round(b.x - B().HULL_EDGE) + shake;
      if (b.phase === 3) ctx.globalAlpha = 0.5;
      ctx.drawImage(body, hull - 24, C.play.top);
      ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i++) {
        const p = b.parts[i];
        if (b.phase === 3) break;
        if (p.flash > 2) ctx.globalAlpha = 0.6;
        gfx.blit(ctx, guns[p.hp > 0 ? 0 : 1], p.x + 6, p.y);
        ctx.globalAlpha = 1;
        if (p.hp > 0 && b.phase === 1) {
          gfx.glow(ctx, p.x + 6, p.y, 24, R.red[4]);
          if (p.charging) gfx.glow(ctx, p.x - 40, p.y, 14 + time % 8, art.BULLET.glow);
        }
      }
      for (let i = 0; i < 2; i++) {
        const p = b.parts[4 + i];
        if (b.phase !== 2) break;
        if (p.hp > 0) {
          // A tether back to the hull.
          for (let k = 1; k < 8; k++) gfx.disc(ctx, p.x + (hull - p.x) * k / 8, p.y + (CY - p.y) * (k / 8) ** 2, 5, R.gun[4]);
          gfx.glow(ctx, p.x, p.y, 44, R.cyan[4]);
          if (p.charging) gfx.glow(ctx, p.x, p.y, 40 + time % 10, art.BULLET.glow);
        }
        gfx.blit(ctx, gens[p.hp <= 0 ? 2 : p.flash > 2 ? 1 : Math.floor(time / 12) % 2], p.x, p.y);
      }
      if (b.phase === 3) {
        const p = b.parts[6];
        if (b.mode === 'hop') {
          // Where he will come next: a ring that closes in.
          const k = b.modeT / B().WARN.hop;
          const r = 110 - k * 60;
          if (Math.floor(time / 4) % 2) {
            for (let i = 0; i < 24; i++) {
              const a = i / 24 * Math.PI * 2 + time / 20;
              gfx.rect(ctx, b.next.x + Math.cos(a) * r - 2, b.next.y + Math.sin(a) * r - 2, 5, 5, R.gold[6]);
            }
          }
          gfx.glow(ctx, b.next.x, b.next.y, 50, R.violet[5]);
          ctx.globalAlpha = Math.max(0, 0.6 - k);
          gfx.blit(ctx, seats[0], p.x, p.y);
          ctx.globalAlpha = 1;
        } else {
          gfx.glow(ctx, p.x, p.y + 40, 40, R.orange[4]);
          gfx.blit(ctx, p.flash > 2 ? flash : seats[Math.floor(time / 6) % 2], p.x, p.y);
        }
      }
      const beam = b.beam;
      if (beam) {
        const mouth = hull - 4, y = Math.round(beam.y), half = B().BEAM_HALF;
        if (!B().beamActive(b)) {
          const k = beam.t / B().WARN.beam;
          gfx.glow(ctx, mouth, y, 12 + Math.round(k * 4) * 8, R.red[5]);
          gfx.disc(ctx, mouth, y, 3 + k * 11, R.red[6]);
          for (let px = (time * 2) % 30; px < mouth; px += 30) {
            gfx.rect(ctx, px, y - half, 14, 2, R.red[4]);
            gfx.rect(ctx, px, y + half, 14, 2, R.red[4]);
          }
        } else {
          gfx.rect(ctx, 0, y - half, mouth, half * 2, R.red[3]);
          gfx.rect(ctx, 0, y - half + 5, mouth, half * 2 - 10, R.red[5]);
          gfx.rect(ctx, 0, y - 6, mouth, 12, R.gold[6]);
          gfx.rect(ctx, 0, y - 2, mouth, 4, R.hull[7]);
          gfx.glow(ctx, mouth, y, 48, R.red[5]);
        }
      }
    }

    function smoke(world, effects, clock) {
      const b = world.boss;
      if (clock % 7) return;
      for (const p of b.parts) {
        if (p.phase !== b.phase) continue;
        if (p.hp <= 0 || p.hp < p.maxHp / 2 && clock % 21 === 0) effects.smoke(p.x + 8, p.y - 10, 1, p.w * 0.6);
      }
    }

    return { draw, smoke };
  };

  // ---- scenery: looks 9 to 13 ----------------------------------------------

  const TILE = 1920;
  const H = C.height;
  const wrap = (x, draw) => { draw(x - TILE); draw(x); draw(x + TILE); };

  // Dim asteroids far away.
  const farStones = (count, tone, size) => function (ctx, rng, gfx) {
    for (let i = 0; i < count; i++) {
      const x = rng() * TILE, y = rng() * H, r = 3 + rng() * size;
      wrap(x, px => {
        gfx.disc(ctx, px, y, r, R[tone][1]);
        gfx.disc(ctx, px - r * 0.25, y - r * 0.25, r * 0.7, R[tone][2]);
        gfx.disc(ctx, px + r * 0.2, y + r * 0.1, r * 0.25, R[tone][1]);
      });
    }
  };

  // Warships in the distance: long dark hulls with rows of windows.
  const farShips = (count, scale, tone) => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = i * TILE / count + rng() * 200, y = 70 + rng() * (H - 200);
      const w = (180 + rng() * 240) * scale, h = (24 + rng() * 34) * scale;
      wrap(x, px => {
        ctx.fillStyle = R[tone][1];
        ctx.fillRect(Math.round(px), Math.round(y), Math.round(w), Math.round(h));
        ctx.fillRect(Math.round(px + w * 0.55), Math.round(y - h * 0.6), Math.round(w * 0.25), Math.round(h * 0.6));
        for (let k = 0; k < h / 2; k += 2) ctx.fillRect(Math.round(px - k * 2), Math.round(y + h / 4 + k / 2), 4, Math.round(h / 2 - k));
        ctx.fillStyle = R[tone][3];
        ctx.fillRect(Math.round(px), Math.round(y), Math.round(w), 2);
        for (let k = 12; k < w - 12; k += 17) {
          if (rng() < 0.6) {
            ctx.fillStyle = rng() < 0.7 ? R.orange[1] : R.cyan[1];
            ctx.fillRect(Math.round(px + k), Math.round(y + h * 0.45), 4, 3);
          }
        }
      });
    }
  };

  // The side of a great ship right behind the action.
  function shipSide(ctx, rng) {
    for (let x = 0; x < TILE; x += 240) {
      ctx.fillStyle = R.deep[2];
      ctx.fillRect(x, 260, 236, H - 260);
      ctx.fillStyle = R.deep[3];
      ctx.fillRect(x, 260, 236, 4);
      ctx.fillRect(x, 260, 3, H - 260);
      for (let y = 300; y < H; y += 70) {
        ctx.fillStyle = R.night[2];
        ctx.fillRect(x + 30, y, 176, 34);
        for (let k = 44; k < 190; k += 30) {
          ctx.fillStyle = rng() < 0.3 ? R.orange[1] : R.night[3];
          ctx.fillRect(x + k, y + 12, 12, 8);
        }
      }
      if (rng() < 0.5) {
        ctx.fillStyle = R.deep[2];
        ctx.fillRect(x + 80, 150, 70, 110);
        ctx.fillStyle = R.deep[3];
        ctx.fillRect(x + 80, 150, 70, 3);
        ctx.fillRect(x + 110, 90, 5, 60);
      }
    }
  }

  // Inside a warship: ribs, cables and dim screens.
  function inside(ctx, rng) {
    for (let x = 0; x < TILE; x += 192) {
      ctx.fillStyle = R.dusk[1];
      ctx.fillRect(x, 0, 46, H);
      ctx.fillStyle = R.dusk[3];
      ctx.fillRect(x, 0, 4, H);
      ctx.fillStyle = R.dusk[2];
      for (let y = 40; y < H; y += 90) ctx.fillRect(x - 20, y, 86, 10);
      for (let k = 0; k < 2; k++) {
        const y0 = 100 + rng() * 420, sag = 20 + rng() * 50;
        for (let i = 0; i < 146; i += 3) ctx.fillRect(x + 46 + i, Math.round(y0 + Math.sin(i / 146 * Math.PI) * sag), 3, 3);
      }
      if (rng() < 0.6) {
        const y = 120 + Math.floor(rng() * 400);
        ctx.fillStyle = R.night[2];
        ctx.fillRect(x + 80, y, 76, 46);
        ctx.fillStyle = rng() < 0.5 ? R.ember[3] : R.deep[3];
        for (let k = 0; k < 5; k++) ctx.fillRect(x + 86, y + 6 + k * 8, 20 + Math.floor(rng() * 44), 3);
      }
    }
  }

  // The flagship's bow looming behind everything.
  function looming(ctx) {
    wrap(1100, x => {
      ctx.fillStyle = R.dusk[2];
      for (let y = 100; y < H - 100; y += 4) {
        const w = 420 - Math.abs(y - H / 2) * 1.1;
        ctx.fillRect(Math.round(x - w / 2), y, Math.round(w), 4);
      }
      ctx.fillStyle = R.dusk[3];
      ctx.fillRect(x - 210, H / 2 - 3, 420, 6);
      for (let i = -5; i <= 5; i++) {
        ctx.fillStyle = R.orange[1];
        ctx.fillRect(x + i * 34, H / 2 - 40, 8, 5);
        ctx.fillRect(x + i * 34, H / 2 + 36, 8, 5);
      }
    });
  }

  SL.scenery = SL.scenery || [];
  // sky: two ramps and a seed; tint: far light, lamps, dust; mids: [key, painter, speed].
  SL.scenery[9] = { sky: ['night', 'ember', 91], stars: true, tint: ['orange', 'violet', 'ember'], mids: [['s9a', farStones(70, 'ember', 14), 0.3], ['s9b', farStones(26, 'dusk', 34), 0.7]] };
  SL.scenery[10] = { sky: ['night', 'deep', 92], stars: true, tint: ['cyan', 'orange', 'deep'], mids: [['s10a', farShips(7, 0.6, 'night'), 0.2], ['s10b', farShips(4, 1.1, 'deep'), 0.5]] };
  SL.scenery[11] = { sky: ['deep', 'night', 93], stars: true, tint: ['teal', 'gold', 'deep'], mids: [['s11a', farShips(5, 0.9, 'night'), 0.25], ['s11b', shipSide, 0.6]] };
  SL.scenery[12] = { sky: ['dusk', 'ember', 94], tint: ['violet', 'red', 'dusk'], mids: [['s12a', inside, 0.55]] };
  SL.scenery[13] = { sky: ['night', 'dusk', 95], stars: true, tint: ['violet', 'gold', 'night'], mids: [['s13a', looming, 0.12], ['s13b', farShips(6, 0.7, 'night'), 0.3]] };

  SL.ground = SL.ground || [];
  SL.ground[9] = { plate: 'rust', trim: 'orange', level: 0.45, rock: true };
  SL.ground[10] = { plate: 'gun', trim: 'gold', level: 0.45 };
  SL.ground[11] = { plate: 'steel', trim: 'red', level: 0.4 };
  SL.ground[12] = { plate: 'violet', trim: 'gold', level: 0.42 };
  SL.ground[13] = { plate: 'violet', trim: 'gold', level: 0.45 };
})(globalThis.SL || (globalThis.SL = {}));

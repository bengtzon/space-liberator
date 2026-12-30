// Parallax backgrounds, one environment per part of each mission. Everything here is
// dark and low in contrast, so it is never mistaken for shots, walls or obstacles.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const TILE = 1920;   // wider than the field, so layers do not repeat too soon
  const H = C.height;
  const MID = H / 2;
  const gfx = SL.gfx;

  function layer(paint, seed) {
    const c = gfx.canvas(TILE, H);
    paint(c.getContext('2d'), SL.createRng(seed));
    return c;
  }

  // Calls draw three times, so shapes wrap around the edge of the tile.
  function wrap(x, draw) {
    draw(x - TILE);
    draw(x);
    draw(x + TILE);
  }

  // Dithered soft cloud.
  function cloud(ctx, rng, cx, cy, rx, ry, color, density) {
    ctx.fillStyle = color;
    for (let y = Math.floor(cy - ry); y < cy + ry; y += 3) {
      for (let x = Math.floor(cx - rx); x < cx + rx; x += 3) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry) + (rng() - 0.5) * 0.3;
        if (d >= 1) continue;
        const px = (x + TILE) % TILE;
        if (d < 0.5 || rng() < (1 - d) * density) ctx.fillRect(px, y, 3, 3);
        else if (rng() < 0.3) ctx.fillRect(px + 1, y + 1, 2, 2);
      }
    }
  }

  function sky(base, clouds) {
    return function (ctx, rng) {
      ctx.fillStyle = R[base][0];
      ctx.fillRect(0, 0, TILE, H);
      for (let i = 0; i < 14; i++) {
        const x = rng() * TILE, y = rng() * H;
        cloud(ctx, rng, x, y, 130 + rng() * 170, 50 + rng() * 90, R[base][1], 1.2);
        cloud(ctx, rng, x + 40, y + 12, 60 + rng() * 90, 24 + rng() * 40, R[clouds][2], 0.55);
      }
    };
  }

  // Stars are single still points. No streaks: those would look like shots.
  function stars(count, colors) {
    return function (ctx, rng) {
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
        ctx.fillRect(Math.floor(rng() * TILE), Math.floor(rng() * H), 1, 1);
      }
    };
  }

  function ring(ctx, cx, cy, r0, r1, color, squash) {
    ctx.fillStyle = color;
    for (let y = Math.floor(cy - r1 * squash); y <= cy + r1 * squash; y++) {
      const yy = (y - cy) / squash;
      const outer = Math.sqrt(Math.max(0, r1 * r1 - yy * yy));
      const inner = Math.abs(yy) < r0 ? Math.sqrt(r0 * r0 - yy * yy) : 0;
      if (!outer) continue;
      if (inner) {
        ctx.fillRect(Math.round(cx - outer), y, Math.round(outer - inner), 1);
        ctx.fillRect(Math.round(cx + inner), y, Math.round(outer - inner), 1);
      } else ctx.fillRect(Math.round(cx - outer), y, Math.round(outer * 2), 1);
    }
  }

  // Station part 1: the station far away, a ring with a spire, and slow wreckage.
  function farStation(ctx, rng) {
    wrap(760, x => {
      ring(ctx, x, MID, 105, 123, R.night[2], 0.55);
      ring(ctx, x, MID, 123, 126, R.night[3], 0.55);
      ctx.fillStyle = R.night[2];
      ctx.fillRect(x - 14, MID - 126, 28, 252);
      ctx.fillRect(x - 117, MID - 6, 234, 12);
      ctx.fillStyle = R.night[3];
      ctx.fillRect(x - 14, MID - 126, 3, 252);
      ctx.fillRect(x - 4, MID - 164, 4, 40);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = rng() < 0.6 ? R.orange[1] : R.gold[1];
        ctx.fillRect(x - 9 + Math.floor(rng() * 18), MID - 114 + Math.floor(rng() * 226), 3, 2);
      }
    });
  }

  function wreckage(ctx, rng) {
    for (let i = 0; i < 30; i++) {
      const x = rng() * TILE, y = 50 + rng() * 440, size = 8 + rng() * 26;
      wrap(x, px => {
        ctx.fillStyle = R.night[2];
        for (let k = 0; k < size; k += 3) {
          const w = Math.round(size - Math.abs(k - size / 2));
          ctx.fillRect(Math.round(px + k), Math.round(y + k * 0.6), w, 4);
        }
        ctx.fillStyle = R.night[3];
        ctx.fillRect(Math.round(px), Math.round(y), Math.round(size * 0.6), 2);
      });
    }
  }

  // Station part 2: the back wall of a cargo hall.
  function cargoBack(ctx, rng) {
    for (let x = 0; x < TILE; x += 160) {
      ctx.fillStyle = R.deep[2];
      ctx.fillRect(x, 0, 20, H);
      ctx.fillStyle = R.deep[3];
      ctx.fillRect(x, 0, 3, H);
      for (let y = 56; y < H - 60; y += 82) {
        if (rng() < 0.75) {
          ctx.fillStyle = R.deep[2];
          const w = 44 + Math.floor(rng() * 56), ox = x + 34 + Math.floor(rng() * 40);
          ctx.fillRect(ox, y, w, 50);
          ctx.fillStyle = R.deep[3];
          ctx.fillRect(ox, y, w, 2);
          ctx.fillRect(ox + (w >> 1), y, 2, 50);
        }
        ctx.fillStyle = rng() < 0.3 ? R.orange[2] : R.deep[3];
        ctx.fillRect(x + 8, y + 18, 3, 5);
      }
    }
  }

  // Station part 3: machinery, cog wheels and pipes.
  function machineBack(ctx, rng) {
    for (let i = 0; i < 14; i++) {
      const x = i * 92 + rng() * 50, y = 90 + rng() * 360, r = 30 + rng() * 60;
      wrap(x, px => {
        ring(ctx, px, y, r - 12, r, R.dusk[2], 1);
        ring(ctx, px, y, 6, 14, R.dusk[3], 1);
        ctx.fillStyle = R.dusk[2];
        ctx.fillRect(Math.round(px - r), Math.round(y - 3), Math.round(r * 2), 6);
        ctx.fillRect(Math.round(px - 3), Math.round(y - r), 6, Math.round(r * 2));
        for (let a = 0; a < 12; a++) {
          const t = a / 12 * Math.PI * 2;
          ctx.fillRect(Math.round(px + Math.cos(t) * r - 4), Math.round(y + Math.sin(t) * r - 4), 9, 9);
        }
      });
    }
    for (let x = 40; x < TILE; x += 256) {
      ctx.fillStyle = R.dusk[1];
      ctx.fillRect(x, 0, 32, H);
      ctx.fillStyle = R.dusk[3];
      ctx.fillRect(x + 6, 0, 3, H);
      for (let y = 30; y < H; y += 96) ctx.fillRect(x - 4, y, 40, 7);
    }
  }

  // Station part 4: reactor coils.
  function reactorBack(ctx) {
    for (let x = 130; x < TILE; x += 320) {
      wrap(x, px => {
        ctx.fillStyle = R.ember[2];
        ctx.fillRect(px - 38, 0, 76, H);
        ctx.fillStyle = R.ember[1];
        ctx.fillRect(px - 20, 0, 40, H);
        ctx.fillStyle = R.ember[3];
        for (let y = 18; y < H; y += 38) ctx.fillRect(px - 46, y, 92, 8);
        ctx.fillRect(px - 38, 0, 3, H);
      });
    }
    for (let x = 290; x < TILE; x += 320) {
      wrap(x, px => {
        ring(ctx, px, MID, 62, 76, R.ember[2], 1);
        ring(ctx, px, MID, 27, 35, R.ember[3], 1);
      });
    }
  }

  // Station part 5: the chamber of the core.
  function coreBack(ctx, rng) {
    for (let x = 0; x < TILE; x += 256) {
      ctx.fillStyle = R.ember[1];
      for (let y = 0; y < H; y++) {
        const w = 20 + Math.round(Math.abs(y - MID) * 0.22);
        ctx.fillRect(x + 128 - (w >> 1), y, w, 1);
      }
      ctx.fillStyle = R.ember[3];
      for (let i = 0; i < 14; i++) ctx.fillRect(x + 120 + Math.floor(rng() * 16), Math.floor(rng() * H), 4, 3);
    }
    for (let i = 0; i < 3; i++) {
      wrap(200 + i * 426, px => {
        ring(ctx, px, MID, 144, 156, R.ember[2], 1);
        ring(ctx, px, MID, 99, 102, R.ember[2], 1);
      });
    }
  }

  // Storm: banks of cloud, darker underneath.
  function cloudBank(tone, count, low) {
    return function (ctx, rng) {
      for (let i = 0; i < count; i++) {
        const x = rng() * TILE, y = low + rng() * (H - low);
        cloud(ctx, rng, x, y, 60 + rng() * 130, 20 + rng() * 40, R[tone][2], 1);
        cloud(ctx, rng, x - 20, y - 10, 40 + rng() * 70, 12 + rng() * 22, R[tone][3], 0.7);
      }
    };
  }

  // A city far away: broken towers with a few lights.
  function skyline(tone, base, height, step) {
    return function (ctx, rng) {
      for (let x = 0; x < TILE; x += step) {
        const w = step - 6 - Math.floor(rng() * 16), h = height * (0.3 + rng() * 0.7);
        ctx.fillStyle = R[tone][1];
        ctx.fillRect(x, Math.round(base - h), w, H);
        ctx.fillStyle = R[tone][2];
        ctx.fillRect(x, Math.round(base - h), 2, H);
        // Broken tops.
        for (let k = 0; k < w; k += 8) if (rng() < 0.5) ctx.fillRect(x + k, Math.round(base - h - rng() * 18), 4, 20);
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = rng() < 0.7 ? R[tone][3] : R.orange[1];
          ctx.fillRect(x + 6 + Math.floor(rng() * Math.max(1, w - 12)), Math.round(base - h + 10 + rng() * h), 3, 4);
        }
      }
    };
  }

  // Canyon walls far away, in layers of rock.
  function mesas(tone, base, height) {
    return function (ctx, rng) {
      let h = height * 0.6;
      for (let x = 0; x < TILE; x += 40) {
        h = Math.max(height * 0.25, Math.min(height, h + (rng() - 0.5) * 60));
        const top = Math.round(base - h);
        ctx.fillStyle = R[tone][1];
        ctx.fillRect(x, top, 40, H - top);
        ctx.fillStyle = R[tone][2];
        ctx.fillRect(x, top, 40, 3);
        for (let y = top + 26; y < H; y += 34) ctx.fillRect(x, y, 40, 2);
        // The other wall hangs from above.
        const roof = Math.round((height - h) * 0.6 + 20);
        ctx.fillStyle = R[tone][1];
        ctx.fillRect(x, 0, 40, roof);
        ctx.fillStyle = R[tone][2];
        ctx.fillRect(x, roof - 3, 40, 3);
      }
    };
  }

  // Watchtowers, fences and cell blocks of the camp.
  function camp(ctx, rng) {
    for (let x = 100; x < TILE; x += 320) {
      wrap(x, px => {
        ctx.fillStyle = R.dusk[2];
        ctx.fillRect(px, 200, 8, H - 200);
        ctx.fillRect(px + 46, 200, 8, H - 200);
        for (let y = 220; y < H; y += 40) ctx.fillRect(px, y, 54, 3);
        ctx.fillRect(px - 10, 172, 74, 30);
        ctx.fillStyle = R.dusk[3];
        ctx.fillRect(px - 10, 172, 74, 3);
        ctx.fillStyle = R.gold[1];
        ctx.fillRect(px + 18, 184, 18, 8);
      });
    }
    for (let x = 0; x < TILE; x += 26) {
      ctx.fillStyle = R.dusk[2];
      ctx.fillRect(x, 400, 3, H - 400);
    }
    ctx.fillStyle = R.dusk[3];
    ctx.fillRect(0, 404, TILE, 2);
    ctx.fillRect(0, 436, TILE, 2);
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = rng() < 0.5 ? R.orange[1] : R.dusk[3];
      ctx.fillRect(Math.floor(rng() * TILE), 450 + Math.floor(rng() * 70), 4, 3);
    }
  }

  // Soft coloured light far away: each environment has its own colour.
  function glows(tone, second) {
    return function (ctx, rng) {
      for (let i = 0; i < 11; i++) {
        const x = rng() * TILE, y = 60 + rng() * (H - 120), r = 50 + rng() * 120;
        const color = R[i % 3 ? tone : second][i % 3 ? 2 : 1];
        wrap(x, px => {
          ctx.globalAlpha = 0.07;
          for (let k = 5; k >= 1; k--) gfx.disc(ctx, px, y, r * k / 5, color);
          ctx.globalAlpha = 1;
        });
      }
    };
  }

  // Dust and small flecks drifting close by: round and dim, never streaks.
  function motes(tone) {
    return function (ctx, rng) {
      for (let i = 0; i < 150; i++) {
        const x = Math.floor(rng() * TILE), y = Math.floor(rng() * H), big = rng() < 0.15;
        ctx.fillStyle = R[tone][big ? 3 : 2];
        ctx.fillRect(x, y, big ? 3 : 2, big ? 3 : 2);
        if (big) {
          ctx.fillStyle = R[tone][4];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    };
  }

  // Far off structures, small and very dim, that give the field depth.
  function beacons(tone, lamp) {
    return function (ctx, rng) {
      for (let i = 0; i < 16; i++) {
        const x = rng() * TILE, y = 40 + rng() * (H - 80), w = 14 + rng() * 40;
        wrap(x, px => {
          ctx.fillStyle = R[tone][2];
          ctx.fillRect(Math.round(px), Math.round(y), Math.round(w), 4);
          ctx.fillRect(Math.round(px + w * 0.4), Math.round(y - 9), 5, 22);
          ctx.fillRect(Math.round(px - 3), Math.round(y - 3), 4, 10);
          ctx.fillStyle = R[tone][3];
          ctx.fillRect(Math.round(px), Math.round(y), Math.round(w), 1);
          ctx.fillStyle = R[lamp][2];
          ctx.fillRect(Math.round(px + w - 3), Math.round(y + 1), 2, 2);
        });
      }
    };
  }

  // A world seen from space. bright: after the victory.
  function planet(r, bright) {
    const c = gfx.canvas(r * 2 + 8, r * 2 + 8);
    const ctx = c.getContext('2d');
    const rng = SL.createRng(99);
    const mid = r + 4;
    const sea = bright ? [R.blue[3], R.cyan[3], R.cyan[4]] : [R.deep[1], R.deep[2], R.deep[3]];
    const land = bright ? [R.green[3], R.green[4], R.olive[5]] : [R.deep[3], R.teal[1], R.teal[2]];
    gfx.disc(ctx, mid, mid, r + 3, sea[0]);
    gfx.disc(ctx, mid, mid, r + 1, sea[2]);
    gfx.disc(ctx, mid, mid, r, sea[1]);
    for (let i = 0; i < 16; i++) {
      const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * (r - 30);
      let x = mid + Math.cos(a) * d, y = mid + Math.sin(a) * d;
      for (let j = 0; j < 34; j++) {
        x += (rng() - 0.5) * r * 0.09;
        y += (rng() - 0.5) * r * 0.06;
        if (Math.hypot(x - mid, y - mid) < r - 8) gfx.disc(ctx, x, y, 1 + rng() * r / 36, land[j % 3 ? 0 : j % 2 ? 2 : 1]);
      }
    }
    // Night side, dithered towards the lower right.
    for (let y = -r - 3; y <= r + 3; y++) {
      for (let x = -r - 3; x <= r + 3; x++) {
        if (x * x + y * y > (r + 3) * (r + 3)) continue;
        const shade = (x * 0.8 + y * 0.6) / r - (bright ? 0.35 : 0);
        if (shade > 0.45 || (shade > 0 && ((x + y) & 1))) {
          ctx.fillStyle = shade > 0.8 ? R.night[0] : R.night[1];
          ctx.fillRect(mid + x, mid + y, 1, 1);
        }
      }
    }
    return c;
  }

  // Painted when first needed, so that the game starts quickly.
  function create() {
    const cache = {};
    const lazy = (key, make) => cache[key] || (cache[key] = make());
    const far = () => lazy('far', () => layer(stars(520, [R.night[3], R.steel[1], R.steel[2], R.violet[2]]), 12));
    const near = () => lazy('near', () => layer(stars(180, [R.steel[3], R.steel[4], R.violet[3]]), 13));
    const world = () => lazy('planet', () => planet(225, false));
    const mid = (key, paint, seed) => lazy(key, () => layer(paint, seed));

    // Index = look of a level section. Mission 1 uses 0-4, mission 2 5-8.
    const THEMES = [
      { sky: ['night', 'dusk', 21], space: true, mids: () => [[mid('a', farStation, 31), 0.12], [mid('b', wreckage, 32), 0.55]] },
      { sky: ['deep', 'deep', 22], mids: () => [[mid('c', cargoBack, 33), 0.5]] },
      { sky: ['dusk', 'night', 23], mids: () => [[mid('d', machineBack, 34), 0.5]] },
      { sky: ['ember', 'ember', 24], mids: () => [[mid('e', reactorBack, 35), 0.7]] },
      { sky: ['ember', 'dusk', 25], mids: () => [[mid('f', coreBack, 36), 0.3]] },
      { sky: ['night', 'deep', 26], mids: () => [[mid('g', cloudBank('night', 14, 60), 41), 0.25], [mid('h', cloudBank('deep', 9, 330), 42), 0.7]] },
      { sky: ['dusk', 'ember', 27], mids: () => [[mid('i', skyline('night', 380, 220, 80), 43), 0.2], [mid('j', skyline('dusk', 480, 180, 110), 44), 0.45]] },
      { sky: ['ember', 'dusk', 28], mids: () => [[mid('k', mesas('ember', 470, 200), 45), 0.35]] },
      { sky: ['night', 'dusk', 29], mids: () => [[mid('l', skyline('night', 420, 130, 140), 46), 0.2], [mid('m', camp, 47), 0.5]] }
    ];

    // Later missions describe their scenery as data.
    (SL.scenery || []).forEach((own, look) => {
      THEMES[look] = {
        sky: own.sky, stars: own.stars, day: own.day,
        mids: () => own.mids.map(([key, paint, speed]) => [mid(key, (ctx, rng) => paint(ctx, rng, gfx), look * 7), speed])
      };
    });

    function scroll(ctx, img, offset) {
      const x = -Math.floor(offset % TILE);
      ctx.drawImage(img, x, 0);
      if (x + TILE < C.width) ctx.drawImage(img, x + TILE, 0);
    }

    // Each environment's own colour: far light, structures and drifting dust.
    const TINTS = [['blue', 'orange', 'night'], ['teal', 'gold', 'deep'], ['violet', 'orange', 'dusk'],
      ['red', 'orange', 'ember'], ['red', 'violet', 'ember'], ['blue', 'cyan', 'night'],
      ['teal', 'orange', 'dusk'], ['orange', 'red', 'ember'], ['violet', 'gold', 'night']];

    const sky_ = (index, t, tint) => lazy('sky' + index, () => layer((c, rng) => {
      sky(t.sky[0], t.sky[1])(c, rng);
      glows(tint[0], tint[1])(c, SL.createRng(60 + index));
    }, t.sky[2]));

    const tintOf = index => (SL.scenery && SL.scenery[index] ? SL.scenery[index].tint : TINTS[index] || TINTS[0]);

    function base(ctx, index, time) {
      const t = THEMES[index];
      const tint = tintOf(index);
      // By day the sky is one painted layer: nothing that twinkles lies under it.
      if (t.day) {
        scroll(ctx, lazy('sky' + index, () => layer(t.day, 100 + index)), time * 0.06);
        for (const [img, speed] of t.mids()) scroll(ctx, img, time * speed);
        scroll(ctx, lazy('motes' + index, () => layer(motes(tint[2]), 80 + index)), time * 1.5);
        return;
      }
      // The coloured light is painted into the sky itself: one layer less to blend.
      scroll(ctx, sky_(index, t, tint), time * 0.06);
      if (index < 5 || t.stars) scroll(ctx, far(), time * 0.16);
      scroll(ctx, lazy('beacon' + index, () => layer(beacons(tint[2], tint[1]), 70 + index)), time * 0.24);
      if (index === 0 || index === 4) scroll(ctx, near(), time * 0.4);
      // The planet is only seen from open space.
      if (index === 0) ctx.drawImage(world(), C.width - 390 - Math.floor((time * 0.04) % 750), 260);
      for (const [img, speed] of t.mids()) scroll(ctx, img, time * speed);
      scroll(ctx, lazy('motes' + index, () => layer(motes(tint[2]), 80 + index)), time * 1.5);
    }

    return {
      planet,
      // Paints one layer of a theme that is not made yet. Called while a briefing is up,
      // so that no section change has to paint in the middle of play.
      warm(look) {
        const t = THEMES[look];
        const tint = tintOf(look);
        if (!cache['sky' + look]) return t.day ? lazy('sky' + look, () => layer(t.day, 100 + look)) : sky_(look, t, tint);
        if (!t.day && !cache['beacon' + look]) return lazy('beacon' + look, () => layer(beacons(tint[2], tint[1]), 70 + look));
        if (!cache['motes' + look]) return lazy('motes' + look, () => layer(motes(tint[2]), 80 + look));
        return t.mids();
      },
      // look: theme of this section; next: theme that fades in by blend 0..1.
      draw(ctx, time, look, next, blend) {
        base(ctx, look, time);
        if (blend > 0 && next !== undefined && next !== look) {
          ctx.globalAlpha = blend;
          base(ctx, next, time);
          ctx.globalAlpha = 1;
        }
      }
    };
  }

  SL.background = { create, planet };
})(globalThis.SL || (globalThis.SL = {}));

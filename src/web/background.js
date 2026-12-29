// Parallax background with one environment per part of the station. Everything here
// is dark and low in contrast, so it is never mistaken for shots, walls or obstacles.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const TILE = 960;
  const gfx = SL.gfx;

  function layer(paint, seed) {
    const c = gfx.canvas(TILE, C.height);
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
    for (let y = Math.floor(cy - ry); y < cy + ry; y += 2) {
      for (let x = Math.floor(cx - rx); x < cx + rx; x += 2) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry) + (rng() - 0.5) * 0.3;
        if (d >= 1) continue;
        const px = (x + TILE) % TILE;
        if (d < 0.5 || rng() < (1 - d) * density) ctx.fillRect(px, y, 2, 2);
        else if (rng() < 0.3) ctx.fillRect(px + 1, y, 1, 1);
      }
    }
  }

  function sky(base, clouds) {
    return function (ctx, rng) {
      ctx.fillStyle = R[base][0];
      ctx.fillRect(0, 0, TILE, C.height);
      for (let i = 0; i < 12; i++) {
        const x = rng() * TILE, y = rng() * C.height;
        cloud(ctx, rng, x, y, 90 + rng() * 120, 36 + rng() * 60, R[base][1], 1.2);
        cloud(ctx, rng, x + 30, y + 8, 40 + rng() * 60, 16 + rng() * 26, R[clouds][2], 0.55);
      }
    };
  }

  // Stars are single still points. No streaks: those would look like shots.
  function stars(count, colors) {
    return function (ctx, rng) {
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
        ctx.fillRect(Math.floor(rng() * TILE), Math.floor(rng() * C.height), 1, 1);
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

  // Part 1: the station far away, a ring with a spire, and slow wreckage.
  function farStation(ctx, rng) {
    wrap(560, x => {
      ring(ctx, x, 180, 70, 82, R.night[2], 0.55);
      ring(ctx, x, 180, 82, 84, R.night[3], 0.55);
      ctx.fillStyle = R.night[2];
      ctx.fillRect(x - 9, 96, 18, 168);
      ctx.fillRect(x - 78, 176, 156, 8);
      ctx.fillStyle = R.night[3];
      ctx.fillRect(x - 9, 96, 2, 168);
      ctx.fillRect(x - 3, 70, 3, 28);
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = rng() < 0.6 ? R.orange[1] : R.gold[1];
        ctx.fillRect(x - 6 + Math.floor(rng() * 12), 104 + Math.floor(rng() * 150), 2, 1);
      }
    });
  }

  function wreckage(ctx, rng) {
    for (let i = 0; i < 16; i++) {
      const x = rng() * TILE, y = 30 + rng() * 300, size = 5 + rng() * 16;
      wrap(x, px => {
        ctx.fillStyle = R.night[2];
        for (let k = 0; k < size; k += 2) {
          const w = Math.round(size - Math.abs(k - size / 2));
          ctx.fillRect(Math.round(px + k), Math.round(y + k * 0.6), w, 3);
        }
        ctx.fillStyle = R.night[3];
        ctx.fillRect(Math.round(px), Math.round(y), Math.round(size * 0.6), 1);
      });
    }
  }

  // Part 2: the back wall of a cargo hall.
  function cargoBack(ctx, rng) {
    for (let x = 0; x < TILE; x += 120) {
      ctx.fillStyle = R.deep[2];
      ctx.fillRect(x, 0, 14, C.height);
      ctx.fillStyle = R.deep[3];
      ctx.fillRect(x, 0, 2, C.height);
      for (let y = 40; y < C.height - 40; y += 56) {
        if (rng() < 0.75) {
          ctx.fillStyle = R.deep[2];
          const w = 30 + Math.floor(rng() * 40), ox = x + 24 + Math.floor(rng() * 30);
          ctx.fillRect(ox, y, w, 34);
          ctx.fillStyle = R.deep[3];
          ctx.fillRect(ox, y, w, 1);
          ctx.fillRect(ox + (w >> 1), y, 1, 34);
        }
        ctx.fillStyle = rng() < 0.3 ? R.orange[2] : R.deep[3];
        ctx.fillRect(x + 6, y + 12, 2, 3);
      }
    }
  }

  // Part 3: machinery, cog wheels and pipes.
  function machineBack(ctx, rng) {
    for (let i = 0; i < 12; i++) {
      const x = i * 80 + rng() * 40, y = 60 + rng() * 240, r = 20 + rng() * 40;
      wrap(x, px => {
        ring(ctx, px, y, r - 8, r, R.dusk[2], 1);
        ring(ctx, px, y, 4, 9, R.dusk[3], 1);
        ctx.fillStyle = R.dusk[2];
        ctx.fillRect(Math.round(px - r), Math.round(y - 2), Math.round(r * 2), 4);
        ctx.fillRect(Math.round(px - 2), Math.round(y - r), 4, Math.round(r * 2));
        for (let a = 0; a < 12; a++) {
          const t = a / 12 * Math.PI * 2;
          ctx.fillRect(Math.round(px + Math.cos(t) * r - 3), Math.round(y + Math.sin(t) * r - 3), 6, 6);
        }
      });
    }
    for (let x = 30; x < TILE; x += 190) {
      ctx.fillStyle = R.dusk[1];
      ctx.fillRect(x, 0, 22, C.height);
      ctx.fillStyle = R.dusk[3];
      ctx.fillRect(x + 4, 0, 2, C.height);
      for (let y = 20; y < C.height; y += 64) ctx.fillRect(x - 3, y, 28, 5);
    }
  }

  // Part 4: reactor coils.
  function reactorBack(ctx) {
    for (let x = 90; x < TILE; x += 240) {
      wrap(x, px => {
        ctx.fillStyle = R.ember[2];
        ctx.fillRect(px - 26, 0, 52, C.height);
        ctx.fillStyle = R.ember[1];
        ctx.fillRect(px - 14, 0, 28, C.height);
        ctx.fillStyle = R.ember[3];
        for (let y = 12; y < C.height; y += 26) ctx.fillRect(px - 32, y, 64, 6);
        ctx.fillRect(px - 26, 0, 2, C.height);
      });
    }
    for (let x = 210; x < TILE; x += 240) {
      wrap(x, px => {
        ring(ctx, px, 180, 42, 52, R.ember[2], 1);
        ring(ctx, px, 180, 18, 24, R.ember[3], 1);
      });
    }
  }

  // Part 5: the chamber of the core.
  function coreBack(ctx, rng) {
    for (let x = 0; x < TILE; x += 160) {
      ctx.fillStyle = R.ember[1];
      for (let y = 0; y < C.height; y++) {
        const w = 14 + Math.round(Math.abs(y - 180) * 0.22);
        ctx.fillRect(x + 80 - (w >> 1), y, w, 1);
      }
      ctx.fillStyle = R.ember[3];
      for (let i = 0; i < 9; i++) ctx.fillRect(x + 74 + Math.floor(rng() * 12), Math.floor(rng() * C.height), 3, 2);
    }
    for (let i = 0; i < 3; i++) {
      wrap(140 + i * 320, px => {
        ring(ctx, px, 180, 96, 104, R.ember[2], 1);
        ring(ctx, px, 180, 66, 68, R.ember[2], 1);
      });
    }
  }

  // The world below, waiting to be freed. bright: after the victory.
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
        if (Math.hypot(x - mid, y - mid) < r - 8) gfx.disc(ctx, x, y, 1 + rng() * 4, land[j % 3 ? 0 : j % 2 ? 2 : 1]);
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

  function create() {
    const far = layer(stars(260, [R.night[3], R.steel[1], R.steel[2], R.violet[2]]), 12);
    const near = layer(stars(90, [R.steel[3], R.steel[4], R.violet[3]]), 13);
    const theme = (base, clouds, seed, mids) => ({ sky: layer(sky(base, clouds), seed), mids });
    const themes = [
      theme('night', 'dusk', 21, [{ img: layer(farStation, 31), speed: 0.12 }, { img: layer(wreckage, 32), speed: 0.55 }]),
      theme('deep', 'deep', 22, [{ img: layer(cargoBack, 33), speed: 0.5 }]),
      theme('dusk', 'night', 23, [{ img: layer(machineBack, 34), speed: 0.5 }]),
      theme('ember', 'ember', 24, [{ img: layer(reactorBack, 35), speed: 0.7 }]),
      theme('ember', 'dusk', 25, [{ img: layer(coreBack, 36), speed: 0.3 }])
    ];
    const world = planet(150, false);

    function scroll(ctx, img, offset) {
      const x = -Math.floor(offset % TILE);
      ctx.drawImage(img, x, 0);
      if (x + TILE < C.width) ctx.drawImage(img, x + TILE, 0);
    }

    function base(ctx, index, time) {
      const t = themes[index];
      scroll(ctx, t.sky, time * 0.06);
      scroll(ctx, far, time * 0.16);
      if (index === 0 || index === 4) scroll(ctx, near, time * 0.4);
      // The planet is only seen from open space.
      if (index === 0) ctx.drawImage(world, C.width - 260 - Math.floor((time * 0.03) % 500), 170);
      for (const m of t.mids) scroll(ctx, m.img, time * m.speed);
    }

    return {
      planet,
      // section 0..4; blend 0..1 fades in the next one.
      draw(ctx, time, section, blend) {
        base(ctx, section, time);
        if (blend > 0 && section < 4) {
          ctx.globalAlpha = blend;
          base(ctx, section + 1, time);
          ctx.globalAlpha = 1;
        }
      }
    };
  }

  SL.background = { create, planet };
})(globalThis.SL || (globalThis.SL = {}));

// Scrolling background: nebula, stars, a planet, the station and near dust.
// Each layer is painted once and then moved at its own speed.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const P = SL.art.PALETTE;
  const TILE = 768;

  function layer(paint, seed) {
    const c = SL.gfx.canvas(TILE, C.height);
    paint(c.getContext('2d'), SL.createRng(seed));
    return c;
  }

  // Dithered soft cloud, wrapping horizontally.
  function cloud(ctx, rng, cx, cy, rx, ry, color, density) {
    ctx.fillStyle = color;
    for (let y = Math.floor(cy - ry); y < cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x < cx + rx; x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d >= 1) continue;
        const checker = (x + y) & 1;
        if (d < 0.45 ? (checker || rng() < density) : (checker && rng() < (1 - d) * 1.6)) {
          ctx.fillRect((x + TILE) % TILE, y, 1, 1);
        }
      }
    }
  }

  function paintNebula(ctx, rng) {
    ctx.fillStyle = P.k;
    ctx.fillRect(0, 0, TILE, C.height);
    for (let i = 0; i < 9; i++) {
      const x = rng() * TILE, y = 20 + rng() * 160;
      cloud(ctx, rng, x, y, 60 + rng() * 80, 20 + rng() * 35, P.n, 0.6);
      cloud(ctx, rng, x + 20, y + 4, 30 + rng() * 40, 10 + rng() * 16, rng() < 0.5 ? P.N : P.v, 0.25);
    }
  }

  function paintStars(count, colors, bright) {
    return function (ctx, rng) {
      for (let i = 0; i < count; i++) {
        const x = Math.floor(rng() * (TILE - 4)) + 2;
        const y = Math.floor(rng() * (C.height - 4)) + 2;
        ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
        ctx.fillRect(x, y, 1, 1);
        if (bright && rng() < 0.08) {
          ctx.fillRect(x - 1, y, 3, 1);
          ctx.fillRect(x, y - 1, 1, 3);
          ctx.fillStyle = P.W;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    };
  }

  // Broken trusses and hull sections with a few warm lamps: the station ahead.
  function paintStation(ctx, rng) {
    function truss(x, y, len) {
      ctx.fillStyle = P.N;
      ctx.fillRect(x, y, len, 2);
      ctx.fillRect(x, y + 12, len, 2);
      for (let i = 0; i < len; i++) {
        const t = i % 20;
        ctx.fillRect(x + i, y + 2 + (t < 10 ? t : 19 - t), 2, 1);
      }
    }
    function block(x, y, w, h) {
      ctx.fillStyle = P.n;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = P.d;
      ctx.fillRect(x, y, w, 1);
      ctx.fillStyle = P.k;
      for (let i = 8; i < w; i += 9) ctx.fillRect(x + i, y + 1, 1, h - 1);
      for (let i = 0; i < w / 7; i++) {
        const lx = x + 2 + Math.floor(rng() * (w - 6)), ly = y + 3 + Math.floor(rng() * Math.max(1, h - 6));
        ctx.fillStyle = rng() < 0.3 ? P.o : P.m;
        ctx.fillRect(lx, ly, 2, 1);
      }
    }
    for (const bx of [40, 310, 560]) {
      const low = rng() < 0.5;
      const y = low ? 168 + rng() * 14 : 18 + rng() * 14;
      truss(bx - 30, Math.round(y) + 4, 170);
      block(bx, Math.round(y), 56 + Math.floor(rng() * 30), 22);
      block(bx + 14, Math.round(low ? y - 12 : y + 22), 24, 12);
      ctx.fillStyle = P.d;
      ctx.fillRect(bx + 26, Math.round(low ? y - 26 : y + 34), 1, 14);
      ctx.fillStyle = P.R;
      ctx.fillRect(bx + 25, Math.round(low ? y - 28 : y + 48), 3, 2);
    }
  }

  function paintDust(ctx, rng) {
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(rng() * (TILE - 20)), y = Math.floor(rng() * C.height);
      ctx.fillStyle = P.s;
      ctx.fillRect(x, y, 6 + Math.floor(rng() * 8), 1);
      ctx.fillStyle = P.B;
      ctx.fillRect(x, y, 2, 1);
    }
  }

  // The world below, waiting to be freed.
  function paintPlanet() {
    const r = 70;
    const c = SL.gfx.canvas(r * 2 + 6, r * 2 + 6);
    const ctx = c.getContext('2d');
    const rng = SL.createRng(99);
    const mid = r + 3;
    SL.gfx.disc(ctx, mid, mid, r + 1, P.p);
    SL.gfx.disc(ctx, mid, mid, r, P.N);
    // Ragged continents: clusters of small dots.
    for (let i = 0; i < 9; i++) {
      const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * (r - 24);
      let x = mid + Math.cos(a) * d, y = mid + Math.sin(a) * d;
      for (let j = 0; j < 26; j++) {
        x += (rng() - 0.5) * 7;
        y += (rng() - 0.5) * 5;
        if (Math.hypot(x - mid, y - mid) < r - 6) SL.gfx.disc(ctx, x, y, 1 + rng() * 3, P.p);
      }
    }
    // Night side, dithered towards the lower right.
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r + r) continue;
        const shade = (x + y * 0.7) / r;
        if (shade > 0.35 || (shade > -0.1 && ((x + y) & 1))) {
          ctx.fillStyle = shade > 0.8 ? P.k : P.n;
          ctx.fillRect(mid + x, mid + y, 1, 1);
        }
      }
    }
    return c;
  }

  function create() {
    const layers = [
      { img: layer(paintNebula, 11), speed: 0.08 },
      { img: layer(paintStars(230, [P.s, P.s, P.b, P.V], false), 12), speed: 0.2 },
      { img: layer(paintStars(80, [P.B, P.b, P.w, P.C], true), 13), speed: 0.55 },
      { img: layer(paintStation, 14), speed: 0.9 }
    ];
    const dust = { img: layer(paintDust, 15), speed: 3.2 };
    const planet = paintPlanet();

    function scroll(ctx, l, time) {
      const x = -Math.floor((time * l.speed) % TILE);
      ctx.drawImage(l.img, x, 0);
      if (x + TILE < C.width) ctx.drawImage(l.img, x + TILE, 0);
    }

    return {
      draw(ctx, time) {
        scroll(ctx, layers[0], time);
        scroll(ctx, layers[1], time);
        // The planet drifts very slowly and comes back after a long while.
        const span = C.width + planet.width + 200;
        const px = C.width - ((time * 0.04 + 170) % span);
        ctx.drawImage(planet, Math.floor(px), 112);
        scroll(ctx, layers[2], time);
        scroll(ctx, layers[3], time);
        scroll(ctx, dust, time);
      }
    };
  }

  SL.background = { create };
})(globalThis.SL || (globalThis.SL = {}));

// Purely visual things: explosions, sparks, debris, score popups and screen shake.
(function (SL) {
  'use strict';
  const P = SL.art.PALETTE;

  function create() {
    const rng = SL.createRng(5);
    let parts = [];
    let shake = 0;

    function add(p) {
      if (parts.length < 500) parts.push(Object.assign({ vx: 0, vy: 0, age: 0, drag: 0.95 }, p));
    }

    function burst(x, y, n, speed, colors, life, size) {
      for (let i = 0; i < n; i++) {
        const a = rng() * Math.PI * 2, v = speed * (0.35 + rng() * 0.65);
        add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life * (0.6 + rng() * 0.7), color: colors, size: size || 1 });
      }
    }

    function explode(x, y, scale) {
      add({ kind: 'fire', x, y, life: 18 * scale, r: 8 * scale });
      for (let i = 0; i < 3 * scale; i++) {
        add({ kind: 'fire', x: x + (rng() - 0.5) * 16 * scale, y: y + (rng() - 0.5) * 12 * scale, age: -Math.floor(rng() * 8), life: 16, r: 4 + rng() * 3 });
      }
      burst(x, y, 14 * scale, 3, [P.W, P.y, P.O, P.o], 24, 1);
      burst(x, y, 6 * scale, 1.6, [P.B, P.b, P.s], 40, 2);
    }

    return {
      get shake() { return shake; },
      count() { return parts.length; },
      clear() { parts = []; shake = 0; },
      handle(e) {
        if (e.type === 'explosion') {
          explode(e.x, e.y, 1);
          if (e.gained) add({ kind: 'text', x: e.x, y: e.y - 8, vy: -0.4, drag: 1, life: 40, text: String(e.gained) });
        } else if (e.type === 'hit') {
          burst(e.x, e.y, 6, 2, [P.W, P.C], 12);
        } else if (e.type === 'playerDeath') {
          explode(e.x, e.y, 3);
          if (SL.CONFIG.screenShake) shake = 18;
        } else if (e.type === 'chargedShot') {
          if (e.ratio >= 1 && SL.CONFIG.screenShake) shake = 4;
        }
      },
      step() {
        if (shake > 0) shake--;
        for (const p of parts) {
          p.age++;
          if (p.age < 0) continue;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= p.drag;
          p.vy *= p.drag;
        }
        parts = parts.filter(p => p.age < p.life);
      },
      draw(ctx) {
        for (const p of parts) {
          if (p.age < 0) continue;
          const t = p.age / p.life;
          if (p.kind === 'fire') {
            const r = p.r * (0.45 + Math.sin(Math.min(1, t * 1.4) * Math.PI / 2) * 0.75);
            if (t < 0.65) {
              SL.gfx.disc(ctx, p.x, p.y, r, t < 0.15 ? P.y : t < 0.4 ? P.o : P.r);
              if (t < 0.45) SL.gfx.disc(ctx, p.x, p.y, r * 0.6, t < 0.15 ? P.W : P.O);
            } else {
              const s = Math.max(1, Math.round(r * (1 - t) * 1.6));
              SL.gfx.disc(ctx, p.x - s, p.y, s, P.G);
              SL.gfx.disc(ctx, p.x + s, p.y - 2, Math.max(1, s - 1), P.g);
            }
          } else if (p.kind === 'spark') {
            const color = p.color[Math.min(p.color.length - 1, Math.floor(t * p.color.length))];
            SL.gfx.rect(ctx, p.x, p.y, p.size, p.size, color);
          } else {
            SL.font.draw(ctx, p.text, p.x - SL.font.width(p.text) / 2, p.y, t < 0.7 ? P.y : P.o);
          }
        }
      }
    };
  }

  SL.effects = { create };
})(globalThis.SL || (globalThis.SL = {}));

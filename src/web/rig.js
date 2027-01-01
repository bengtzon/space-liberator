// What holds the parts of a boss to its body. Every part is there from the start: those
// that wait for their turn sit folded behind hatches by the body, they swing out on their
// arms in the pause before their phase, and what is shot off stays on as a wreck. Only a
// part that can be hurt right now glows and has gold corners.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const { RAMPS: R, BASE, painter } = SL.art;
  const PAUSE = 150;

  // link: ramp and way of each kind of arm.
  const LINKS = {
    strut: { ramp: 'gun', elbow: 24, r: 6, gap: 7 },
    brass: { ramp: 'gold', elbow: 20, r: 6, gap: 6 },
    chain: { ramp: 'gun', elbow: 0, r: 5, gap: 11, sag: 18 },
    root: { ramp: 'green', elbow: 0, r: 8, gap: 7, wave: 9 },
    pipe: { ramp: 'rust', elbow: 0, r: 9, gap: 6 }
  };

  const cache = new Map();
  function made(gfx, key, build) {
    let by = cache.get(gfx);
    if (!by) cache.set(gfx, by = new Map());
    let img = by.get(key);
    if (!img) by.set(key, img = gfx.sprite(build()));
    return img;
  }

  const bead = (gfx, ramp, r, level) => made(gfx, 'bead' + ramp + r + level, () => {
    const p = painter(r * 2 + 3, r * 2 + 3);
    p.sphere(r + 1.5, r + 1.5, r, ramp, level);
    return p.outline();
  });

  // A shutter with slats and rivets, over a part that waits.
  const hatch = (gfx, w, h, ramp) => made(gfx, 'hatch' + w + 'x' + h + ramp, () => {
    const p = painter(w + 2, h + 2);
    p.rect(1, 1, w, h, ramp, 0.34);
    for (let y = 8; y < h - 6; y += 9) p.seam(5, y, w - 4, y, ramp);
    p.rect(w / 2 - 2, 4, 4, h - 6, 'gun', 0.3);
    for (const x of [4, w - 4]) for (const y of [4, h - 4]) p.sphere(x, y, 2.5, ramp, 0.62);
    return p.outline();
  });

  // Torn and burnt: the stump of a part that was shot off.
  const wreck = (gfx, w, h) => made(gfx, 'wreck' + w + 'x' + h, () => {
    const W = w + 2, H = h + 2, p = painter(W, H);
    p.poly([[4, H * 0.3], [W * 0.28, H * 0.42], [W * 0.4, H * 0.16], [W * 0.55, H * 0.4], [W * 0.8, H * 0.24],
      [W * 0.9, H * 0.55], [W * 0.72, H * 0.62], [W * 0.82, H * 0.86], [W * 0.46, H * 0.72], [W * 0.2, H * 0.84], [W * 0.26, H * 0.6]], 'gun', 0.22);
    p.line(W * 0.3, H * 0.5, W * 0.62, H * 0.58, BASE.outline);
    p.line(W * 0.55, H * 0.4, W * 0.5, H * 0.7, BASE.outline);
    p.line(W * 0.72, H * 0.62, W * 0.94, H * 0.74, R.rust[4]);
    p.lamp(Math.round(W * 0.38), Math.round(H * 0.56), 'orange', true);
    return p.outline();
  });

  // The arm from the socket on the body to where the part is.
  function arm(gfx, ctx, from, to, style, time, side) {
    const s = LINKS[style];
    const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy);
    if (d < 4) return;
    const bend = s.elbow ? Math.min(s.elbow, d / 3) * side : 0;
    const mid = { x: from.x + dx / 2 - dy / d * bend, y: from.y + dy / 2 + dx / d * bend + (s.sag || 0) };
    const link = bead(gfx, s.ramp, s.r, 0.42);
    for (const [a, b] of [[from, mid], [mid, to]]) {
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / s.gap));
      for (let i = 0; i <= n; i++) {
        const k = i / n, wave = s.wave ? Math.sin(k * 6 + time / 18 + side) * s.wave * Math.sin(k * Math.PI) : 0;
        gfx.blit(ctx, link, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + wave);
      }
    }
    if (s.elbow) gfx.blit(ctx, bead(gfx, s.ramp, s.r + 4, 0.55), mid.x, mid.y);
    gfx.blit(ctx, bead(gfx, s.ramp, s.r + 6, 0.36), from.x, from.y);
  }

  function corners(gfx, ctx, x, y, w, h, time) {
    const out = 6 + (Math.floor(time / 12) % 2) * 2;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const cx = x + sx * (w / 2 + out), cy = y + sy * (h / 2 + out);
        gfx.rect(ctx, cx - (sx > 0 ? 9 : 1), cy - 2, 11, 5, BASE.outline);
        gfx.rect(ctx, cx - 2, cy - (sy > 0 ? 9 : 1), 5, 11, BASE.outline);
        gfx.rect(ctx, cx - (sx > 0 ? 8 : 0), cy - 1, 9, 3, R.gold[6]);
        gfx.rect(ctx, cx - 1, cy - (sy > 0 ? 8 : 0), 3, 9, R.gold[6]);
      }
    }
  }

  // How far out a part is: 0 folded by the body, 1 in its place.
  function out(b, p) {
    if (p.phase < b.phase) return 1;
    if (p.phase > b.phase) return 0;
    const k = b.pause > 0 ? Math.max(0, 1 - b.pause / PAUSE) : 1;
    return k * k * (3 - 2 * k);
  }

  // opts: link (a name in LINKS), socket(p, b) -> {x, y} on the body,
  // draw(p, flash) draws the part at p.x, p.y.
  function parts(gfx, ctx, b, time, opts) {
    const shake = b.dying ? Math.round(Math.sin(time * 1.9) * 6) : 0;
    const socket = opts.socket || (p => ({ x: b.x - 30, y: b.y + (p.y - b.y) * 0.55 }));
    const placed = b.parts.map((p, i) => {
      const k = out(b, p), from = socket(p, b);
      return { p, k, from, i, x: Math.round(from.x + (p.x - from.x) * k) + shake, y: Math.round(from.y + (p.y - from.y) * k) };
    });
    for (const q of placed) arm(gfx, ctx, q.from, q, opts.link || 'strut', time, q.i % 2 ? 1 : -1);
    for (const q of placed) {
      const p = q.p;
      if (p.hp <= 0) gfx.blit(ctx, wreck(gfx, p.w, p.h), q.x, q.y);
      else if (q.k < 0.6) gfx.blit(ctx, hatch(gfx, p.w, p.h, opts.hatch || 'steel'), q.x, q.y);
      else {
        const open = p.phase === b.phase && !p.closed && !b.pause && !b.entering && !b.dying;
        if (open) gfx.glow(ctx, q.x, q.y, Math.round(p.w * 0.8), R.red[4]);
        opts.draw(Object.assign({}, p, { x: q.x, y: q.y }), p.flash > 2 && Math.floor(time / 3) % 2);
        if (open) corners(gfx, ctx, q.x, q.y, p.w, p.h, time);
      }
    }
  }

  // Smoke from what is torn or badly hurt.
  function smoke(b, effects, clock) {
    if (clock % 9) return;
    for (const p of b.parts) {
      if (p.phase <= b.phase && p.hp < p.maxHp / 2 && p.x < C.width) effects.smoke(p.x + 8, p.y - 10, 1, p.w * 0.6);
    }
  }

  SL.rig = { parts, smoke, out, made };

  // ---- painted pieces for the figures of the worlds -----------------------------

  const pic = (gfx, key, w, h, paint, bare) => made(gfx, key, () => {
    const p = painter(w, h);
    paint(p, w, h);
    return bare ? p.img : p.outline();
  });
  const rivets = (p, points, ramp) => {
    for (const [x, y] of points) p.sphere(x, y, 2.4, ramp || 'gold', 0.62);
  };
  // Scratches and stains, always the same for the same piece.
  const wear = (p, w, h, ramp, seed) => {
    const rng = SL.createRng(seed);
    for (let i = 0; i < w * h / 420; i++) {
      const x = 3 + rng() * (w - 8), y = 3 + rng() * (h - 8);
      if (p.img.px[Math.round(y) * w + Math.round(x)]) p.line(x, y, x + 2 + rng() * 5, y + rng() * 3, R[ramp][rng() < 0.5 ? 2 : 6]);
    }
  };
  // A case of metal or wood with a bevel, rivets in the corners and wear.
  const plate = (gfx, w, h, ramp, level) => pic(gfx, 'plate' + w + 'x' + h + ramp + (level || 0), w + 2, h + 2, p => {
    p.rect(1, 1, w, h, ramp, level || 0.46);
    if (w > 16 && h > 16) {
      p.rect(5, 5, w - 8, h - 8, ramp, (level || 0.46) - 0.08, { bevel: -0.14 });
      rivets(p, [[5, 5], [w - 3, 5], [5, h - 3], [w - 3, h - 3]], ramp === 'gun' ? 'gold' : ramp);
    }
    wear(p, w + 2, h + 2, ramp, w * 31 + h);
  });
  const ball = (gfx, r, ramp, level) => pic(gfx, 'ball' + r + ramp + (level || 0), r * 2 + 3, r * 2 + 3, p => {
    p.sphere(r + 1.5, r + 1.5, r, ramp, level || 0.52);
    if (r > 12) {
      p.line(r * 0.62, r * 0.5, r * 0.88, r * 0.4, R[ramp][7]);
      wear(p, r * 2 + 3, r * 2 + 3, ramp, r);
    }
  });
  // Cloth in stripes that hang in folds, with a seam at the top and a hem in scallops.
  const cloth = (gfx, w, h, one, two, stripe) => pic(gfx, 'cloth' + w + 'x' + h + one + two + stripe, w + 2, h + 8, p => {
    for (let x = 0; x < w; x++) {
      const ramp = Math.floor(x / stripe) % 2 ? two : one;
      const fold = Math.sin(x / stripe * Math.PI * 2 + 0.6) * 0.2;
      const hem = h + Math.round(Math.abs(Math.sin(x / stripe * Math.PI)) * 5);
      p.rect(x + 1, 1, 1, hem, ramp, 0.54 + fold, { bevel: 0, grad: 0.3 });
    }
    p.line(1, 2, w, 2, R[one][7]);
    for (let x = 4; x < w; x += 7) p.set(x, 4, R[one][1]);
  });

  SL.kit = { pic, rivets, wear, plate, ball, cloth };
})(globalThis.SL || (globalThis.SL = {}));

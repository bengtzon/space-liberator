// Purely visual things: explosions, sparks, debris, smoke, popups and screen shake.
// Particles live in a fixed pool and are reused.
(function (SL) {
  'use strict';
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;
  const POOL = 900;

  const fireColors = [R.gold[7], R.gold[5], R.orange[6], R.orange[4], R.red[3]];
  const blueColors = [R.cyan[7], R.cyan[6], R.cyan[5], R.blue[5], R.blue[3]];
  const greenColors = [R.green[7], R.green[6], R.green[4], R.teal[4], R.teal[2]];
  const violetColors = [R.hull[7], R.violet[6], R.violet[5], R.violet[4], R.violet[2]];
  const goldColors = [R.gold[7], R.gold[6], R.gold[5], R.gold[4], R.gold[2]];

  // Each enemy has its own explosion.
  const PROFILES = {
    drone: { size: 1, fire: fireColors, chunk: 'rust', chunks: 4, sparks: 12 },
    hunter: { size: 1.2, fire: fireColors, chunk: 'olive', chunks: 8, sparks: 10, streak: true },
    turret: { size: 1.5, fire: fireColors, chunk: 'rust', chunks: 10, sparks: 14, smoke: 8 },
    guard: { size: 1.8, fire: violetColors, chunk: 'steel', chunks: 14, sparks: 16, ring: true },
    miner: { size: 1.7, fire: greenColors, chunk: 'olive', chunks: 10, sparks: 20, smoke: 5 },
    mine: { size: 0.8, fire: fireColors, chunk: 'gun', chunks: 6, sparks: 24, ring: true },
    carrier: { size: 1.4, fire: goldColors, chunk: 'hull', chunks: 8, sparks: 30 },
    splitter: { size: 1.3, fire: greenColors, chunk: 'teal', chunks: 12, sparks: 8, ring: true },
    shard: { size: 0.6, fire: greenColors, chunk: 'teal', chunks: 3, sparks: 8 },
    raider: { size: 1.3, fire: fireColors, chunk: 'red', chunks: 9, sparks: 18, streak: true },
    foreman: { size: 3.4, fire: fireColors, chunk: 'gold', chunks: 40, sparks: 60, smoke: 16, ring: true },
    kite: { size: 1.2, fire: blueColors, chunk: 'blue', chunks: 9, sparks: 18, streak: true },
    sparker: { size: 1.4, fire: blueColors, chunk: 'teal', chunks: 8, sparks: 34, ring: true },
    walker: { size: 1.9, fire: fireColors, chunk: 'rust', chunks: 18, sparks: 18, smoke: 10 },
    silo: { size: 1.6, fire: fireColors, chunk: 'olive', chunks: 12, sparks: 14, smoke: 8 },
    rocket: { size: 0.8, fire: fireColors, chunk: 'rust', chunks: 4, sparks: 14 },
    borer: { size: 1.7, fire: goldColors, chunk: 'rust', chunks: 20, sparks: 12, smoke: 6 },
    warder: { size: 1.1, fire: violetColors, chunk: 'violet', chunks: 8, sparks: 14, ring: true },
    stormcaller: { size: 3.8, fire: violetColors, chunk: 'rust', chunks: 46, sparks: 70, smoke: 18, ring: true },
    rock: { size: 1.7, fire: goldColors, chunk: 'rust', chunks: 24, sparks: 8, smoke: 6 },
    pebble: { size: 0.8, fire: goldColors, chunk: 'rust', chunks: 9, sparks: 6 },
    dart: { size: 1.1, fire: violetColors, chunk: 'violet', chunks: 7, sparks: 14, streak: true },
    cannon: { size: 1.7, fire: fireColors, chunk: 'gun', chunks: 14, sparks: 20, smoke: 8 },
    bulwark: { size: 2, fire: greenColors, chunk: 'steel', chunks: 14, sparks: 40, ring: true },
    transmitter: { size: 2.6, fire: goldColors, chunk: 'hull', chunks: 30, sparks: 40, smoke: 12, ring: true },
    broadside: { size: 4, fire: fireColors, chunk: 'gun', chunks: 54, sparks: 70, smoke: 20, ring: true },
    jelly: { size: 1.2, fire: violetColors, chunk: 'violet', chunks: 9, sparks: 20, ring: true },
    angler: { size: 1.8, fire: greenColors, chunk: 'teal', chunks: 14, sparks: 20, ring: true },
    eel: { size: 2, fire: goldColors, chunk: 'olive', chunks: 30, sparks: 14, streak: true },
    urchin: { size: 1.2, fire: violetColors, chunk: 'violet', chunks: 16, sparks: 10, ring: true },
    diver: { size: 1.5, fire: fireColors, chunk: 'rust', chunks: 12, sparks: 16, smoke: 6 },
    torpedo: { size: 1, fire: fireColors, chunk: 'steel', chunks: 5, sparks: 18 },
    clam: { size: 2.2, fire: blueColors, chunk: 'rust', chunks: 28, sparks: 36, ring: true },
    dredger: { size: 4, fire: fireColors, chunk: 'gold', chunks: 56, sparks: 70, smoke: 20, ring: true },
    pod: { size: 1.4, fire: greenColors, chunk: 'olive', chunks: 14, sparks: 12, ring: true },
    creeper: { size: 2, fire: greenColors, chunk: 'olive', chunks: 28, sparks: 14 },
    puffer: { size: 1.5, fire: violetColors, chunk: 'violet', chunks: 12, sparks: 26, ring: true },
    shears: { size: 1.3, fire: fireColors, chunk: 'olive', chunks: 10, sparks: 14 },
    fishcage: { size: 2, fire: goldColors, chunk: 'gun', chunks: 24, sparks: 36, ring: true },
    pruner: { size: 4, fire: fireColors, chunk: 'olive', chunks: 54, sparks: 70, smoke: 20, ring: true },
    fork: { size: 1.3, fire: blueColors, chunk: 'hull', chunks: 8, sparks: 24, ring: true },
    metronome: { size: 1.8, fire: goldColors, chunk: 'rust', chunks: 22, sparks: 16, smoke: 6 },
    usher: { size: 1.4, fire: violetColors, chunk: 'violet', chunks: 12, sparks: 16 },
    note: { size: 0.7, fire: blueColors, chunk: 'violet', chunks: 4, sparks: 14 },
    voicejar: { size: 2.2, fire: blueColors, chunk: 'hull', chunks: 30, sparks: 50, ring: true },
    cantor: { size: 4, fire: goldColors, chunk: 'gold', chunks: 56, sparks: 70, smoke: 20, ring: true },
    part: { size: 2.2,fire: fireColors, chunk: 'steel', chunks: 20, sparks: 30, smoke: 8, ring: true },
    ship: { size: 2.6, fire: blueColors, chunk: 'hull', chunks: 22, sparks: 44, smoke: 6, ring: true }
  };

  function create() {
    const rng = SL.createRng(5);
    const pool = [];
    for (let i = 0; i < POOL; i++) pool.push({ live: false });
    let next = 0, shake = 0;

    function add(kind, x, y, vx, vy, life, size, color, age) {
      // Reuses the next free slot; when all are busy the oldest is taken over.
      let p = pool[next];
      for (let i = 0; i < 40 && p.live; i++) p = pool[(next = (next + 1) % POOL)];
      next = (next + 1) % POOL;
      p.live = true;
      p.kind = kind;
      p.x = x;
      p.y = y;
      p.vx = vx;
      p.vy = vy;
      p.life = life;
      p.size = size;
      p.color = color;
      p.age = age || 0;
      return p;
    }

    function sparks(x, y, n, speed, colors, life) {
      for (let i = 0; i < n; i++) {
        const a = rng() * Math.PI * 2, v = speed * (0.3 + rng() * 0.7);
        add('spark', x, y, Math.cos(a) * v, Math.sin(a) * v, life * (0.6 + rng() * 0.7), rng() < 0.3 ? 2 : 1, colors);
      }
    }

    function smoke(x, y, n, spread) {
      for (let i = 0; i < n; i++) {
        add('smoke', x + (rng() - 0.5) * spread, y + (rng() - 0.5) * spread, -0.6 - rng() * 0.6, -rng() * 0.4,
          34 + rng() * 30, 3 + rng() * 5, null, -Math.floor(rng() * 10));
      }
    }

    function explode(x, y, kind) {
      const p = PROFILES[kind] || PROFILES.drone;
      const s = p.size;
      add('glow', x, y, 0, 0, 14, Math.round(22 * s), p.fire[2]);
      add('fire', x, y, -0.3, 0, 18 + 6 * s, 9 * s, p.fire);
      for (let i = 0; i < 3 * s; i++) {
        add('fire', x + (rng() - 0.5) * 22 * s, y + (rng() - 0.5) * 18 * s, -0.4, 0,
          16 + rng() * 8, 4 + rng() * 4, p.fire, -Math.floor(rng() * 9 * s));
      }
      // A shock ring, lingering embers and a few rolling clouds give weight.
      add('ring', x, y, 0, 0, 14, 24 * s, [p.fire[0], p.fire[2], p.fire[4]]);
      for (let i = 0; i < 5 * s; i++) {
        add('spark', x, y, (rng() - 0.5) * 2 - 0.5, (rng() - 0.5) * 2, 40 + rng() * 40, 1, [p.fire[2], p.fire[3], p.fire[4]]);
      }
      smoke(x, y, Math.ceil(2 * s), 12 * s);
      sparks(x, y, p.sparks, 2 + s * 1.3, p.fire, 26);
      for (let i = 0; i < p.chunks; i++) {
        const a = rng() * Math.PI * 2, v = 1 + rng() * (1.5 + s);
        add('chunk', x, y, Math.cos(a) * v - 0.5, Math.sin(a) * v, 30 + rng() * 30, 2 + Math.floor(rng() * 3), p.chunk);
      }
      if (p.smoke) smoke(x, y, p.smoke, 14 * s);
      if (p.ring) add('ring', x, y, 0, 0, 20, 30 * s, p.fire);
      if (p.streak) for (let i = -1; i <= 1; i++) add('spark', x, y, -5, i * 1.4, 18, 2, p.fire);
      if (s >= 2) shake = Math.max(shake, Math.round(s * 6));
    }

    function handle(e) {
      switch (e.type) {
        case 'explosion':
          explode(e.x, e.y, e.kind);
          if (e.gained) add('text', e.x, e.y - 12, 0, -0.5, 42, 0, String(e.gained));
          break;
        case 'arc':
          add('arc', 0, 0, 0, 0, 9, e.level, e.points);
          for (const p of e.points.slice(1)) sparks(p.x, p.y, 4, 2, violetColors, 10);
          break;
        case 'hit':
          sparks(e.x, e.y, 5, 2.4, blueColors, 12);
          break;
        case 'clink':
          // Dull grey chips that glance off backwards, unlike the bright sparks of a hit.
          for (let i = 0; i < 4; i++) {
            add('spark', e.x, e.y, -2 - rng() * 3, (rng() - 0.5) * 5, 14 + rng() * 8, 2, [R.smoke[6], R.smoke[4], R.smoke[2]]);
          }
          add('ring', e.x, e.y, 0, 0, 9, 9, [R.smoke[6], R.smoke[4]]);
          break;
        case 'speedUp':
          add('ring', e.x, e.y, 0, 0, 24, 60, fireColors);
          add('ring', e.x, e.y, 0, 0, 30, 90, fireColors, -6);
          add('text', e.x, e.y - 30, 0, -0.3, 90, 0, e.label);
          break;
        case 'allyHit':
          sparks(e.x, e.y, 8, 2.6, fireColors, 14);
          break;
        case 'bolt':
          sparks(e.x, SL.CONFIG.play.bottom - 12, 20, 4, blueColors, 20);
          shake = Math.max(shake, 8);
          break;
        case 'vent':
          shake = Math.max(shake, 5);
          break;
        case 'toll':
          add('ring', e.x, e.y, 0, 0, 24, 170, blueColors);
          shake = Math.max(shake, 6);
          break;
        case 'rumble':
          shake = Math.max(shake, 7);
          break;
        case 'unlock':
          add('ring', e.x, e.y, 0, 0, 26, 60, greenColors);
          break;
        case 'rescue':
          add('ring', e.x, e.y, 0, 0, 30, 80, greenColors);
          sparks(e.x, e.y, 30, 3, greenColors, 30);
          add('text', e.x, e.y - 24, 0, -0.3, 90, 0, e.label);
          break;
        case 'spark':
          sparks(e.x, e.y, 4, 1.6, blueColors, 10);
          break;
        case 'bulletGone':
          add('ring', e.x, e.y, 0, 0, 12, 10, violetColors);
          break;
        case 'playerDeath':
          explode(e.x, e.y, 'ship');
          shake = 24;
          break;
        case 'shieldLost':
          add('ring', e.x, e.y, 0, 0, 22, 40, blueColors);
          sparks(e.x, e.y, 24, 3, blueColors, 24);
          shake = Math.max(shake, 8);
          break;
        case 'chargedShot':
          if (e.ratio >= 1) shake = Math.max(shake, 4);
          break;
        case 'bomb':
          // Rings and sparks spread from the ship; no full-screen flash.
          for (let i = 0; i < 4; i++) add('ring', e.x, e.y, 0, 0, 34, 110 + i * 110, violetColors, -i * 5);
          sparks(e.x, e.y, 90, 8, violetColors, 40);
          shake = 26;
          break;
        case 'split':
          add('ring', e.x, e.y, 0, 0, 16, 30, greenColors);
          break;
        case 'pickup':
          add('ring', e.x, e.y, 0, 0, 18, 30, goldColors);
          if (e.label && !e.quiet) add('text', e.x, e.y - 20, 0, -0.4, 70, 0, e.label);
          break;
        case 'moduleGet':
          add('text', e.x, e.y - 20, 0, -0.4, 70, 0, e.label);
          break;
        case 'bossDown':
          shake = 40;
          break;
      }
    }

    function step() {
      if (shake > 0) shake--;
      for (const p of pool) {
        if (!p.live) continue;
        p.age++;
        if (p.age < 0) continue;
        p.x += p.vx;
        p.y += p.vy;
        if (p.kind === 'spark' || p.kind === 'fire') {
          p.vx *= 0.94;
          p.vy *= 0.94;
        } else if (p.kind === 'chunk') {
          p.vy += 0.04;
          if (p.age % 5 === 0 && p.age < 22) add('smoke', p.x, p.y, -0.4, 0, 18, 2, null);
        }
        if (p.age >= p.life) p.live = false;
      }
    }

    let whiteGround = false;

    function drawOne(ctx, p) {
      const t = p.age / p.life;
      const x = Math.round(p.x), y = Math.round(p.y);
      if (p.kind === 'spark') {
        const color = p.color[Math.min(p.color.length - 1, Math.floor(t * p.color.length))];
        ctx.fillStyle = color;
        ctx.fillRect(x, y, p.size, p.size);
        ctx.fillRect(Math.round(p.x - p.vx), Math.round(p.y - p.vy), 1, 1);
      } else if (p.kind === 'fire') {
        const r = p.size * (0.45 + Math.sin(Math.min(1, t * 1.4) * Math.PI / 2) * 0.75);
        const c = p.color;
        if (t < 0.7) {
          gfx.disc(ctx, x, y, r, t < 0.15 ? c[1] : t < 0.4 ? c[2] : c[4]);
          if (t < 0.55) gfx.disc(ctx, x - 1, y - 1, r * 0.68, t < 0.15 ? c[0] : t < 0.35 ? c[1] : c[3]);
          if (t < 0.3) gfx.disc(ctx, x - 2, y - 2, r * 0.36, c[0]);
        } else {
          const s = Math.max(1, Math.round(r * (1 - t) * 1.8));
          gfx.disc(ctx, x - s, y, s, R.smoke[2]);
          gfx.disc(ctx, x + s, y - 2, Math.max(1, s - 1), R.smoke[3]);
        }
      } else if (p.kind === 'smoke') {
        const r = p.size * (0.6 + t * 0.9);
        ctx.globalAlpha = 0.65 * (1 - t);
        gfx.disc(ctx, x, y, r, R.smoke[2]);
        gfx.disc(ctx, x - 1, y - 1, r * 0.6, R.smoke[4]);
        ctx.globalAlpha = 1;
      } else if (p.kind === 'chunk') {
        if (t > 0.75 && p.age % 4 < 2) return;
        const r = R[p.color];
        const turn = Math.floor(p.age / 4) % 2;
        gfx.rect(ctx, x, y, turn ? p.size + 1 : p.size, turn ? p.size : p.size + 1, r[4]);
        gfx.rect(ctx, x, y, p.size, 1, r[6]);
        if (p.size > 2) gfx.rect(ctx, x + 1, y + p.size - 1, p.size - 1, 1, r[1]);
      } else if (p.kind === 'ring') {
        const r = p.size * Math.sin(t * Math.PI / 2);
        const n = Math.max(16, Math.round(r / 2));
        ctx.fillStyle = p.color[Math.min(p.color.length - 1, Math.floor(t * p.color.length))];
        const dot = t < 0.6 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI * 2;
          ctx.fillRect(Math.round(p.x + Math.cos(a) * r), Math.round(p.y + Math.sin(a) * r), dot, dot);
        }
      } else if (p.kind === 'arc') {
        // Jagged lines between the points, redrawn as it dies away.
        const points = p.color, width = p.size + 2 - (t > 0.5 ? 1 : 0);
        for (let i = 1; i < points.length; i++) {
          const a = points[i - 1], b = points[i];
          const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d;
          const steps = Math.max(2, Math.round(d / 4));
          const at = k => {
            const f = k / steps, wob = Math.sin(k * 2.3 + p.age * 1.7 + i * 5) * 9 * Math.sin(f * Math.PI);
            return [a.x + (b.x - a.x) * f + nx * wob, a.y + (b.y - a.y) * f + ny * wob];
          };
          // Against white ground the lightning gets the same dark edge as the shots.
          for (let k = 0; whiteGround && k <= steps; k++) {
            const [px, py] = at(k);
            gfx.rect(ctx, px - width / 2 - 2, py - width / 2 - 2, width + 4, width + 4, R.night[1]);
          }
          for (let k = 0; k <= steps; k++) {
            const [px, py] = at(k);
            gfx.rect(ctx, px - width / 2, py - width / 2, width, width, R.violet[5]);
            gfx.rect(ctx, px - 1, py - 1, 2, 2, R.hull[7]);
          }
          gfx.glow(ctx, b.x, b.y, 16, R.violet[4]);
        }
      } else if (p.kind === 'glow') {
        gfx.glow(ctx, x, y, p.size, p.color, 1 - t);
      } else if (p.kind === 'text') {
        const half = SL.font.width(p.color, 2) / 2;
        SL.font.draw(ctx, p.color, SL.world.clamp(x, half + 4, SL.CONFIG.width - half - 4) - half, y,
          t < 0.7 ? R.gold[6] : R.orange[5], 2, SL.art.BASE.outline);
      }
    }

    return {
      get shake() { return shake; },
      count() { return pool.filter(p => p.live).length; },
      clear() {
        for (const p of pool) p.live = false;
        shake = 0;
      },
      explode, smoke, sparks, handle, step,
      // bright: the ground behind is nearly white.
      draw(ctx, bright) {
        whiteGround = !!bright;
        for (const p of pool) if (p.live && p.age >= 0 && p.kind !== 'text') drawOne(ctx, p);
        for (const p of pool) if (p.live && p.age >= 0 && p.kind === 'text') drawOne(ctx, p);
      }
    };
  }

  SL.effects = { create, PROFILES };
})(globalThis.SL || (globalThis.SL = {}));

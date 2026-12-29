// Draws what moves: the ship, its shots and modules, enemies, bullets and items.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;

  // Canvases for every sprite, plus a white version of each enemy for hit flashes.
  function load() {
    const S = SL.sprites;
    const out = { white: {} };
    const list = frames => frames.map(img => gfx.sprite(img));
    for (const key of Object.keys(S)) {
      if (key === 'items') {
        out.items = {};
        for (const kind of Object.keys(S.items)) out.items[kind] = list(S.items[kind]);
      } else if (Array.isArray(S[key])) {
        out[key] = list(S[key]);
        out.white[key] = list(S[key].map(img => SL.art.silhouette(img, R.hull[7])));
      } else out[key] = gfx.sprite(S[key]);
    }
    return out;
  }

  function create(sprites) {
    function frame(name, e, index) {
      return (e.flash > 2 ? sprites.white[name] : sprites[name])[index];
    }

    function ship(ctx, world, time) {
      const s = world.ship;
      if (!s.alive) return;
      // Invulnerable ships flicker.
      if (s.invulnerable > 0 && Math.floor(time / 4) % 2) return;
      const x = Math.round(s.x), y = Math.round(s.y);
      const len = 8 + (Math.floor(time / 3) % 3) * 3 + (world.speedLevel || 0) * 2;
      gfx.glow(ctx, x - 20, y, 12, R.orange[4]);
      for (let i = 0; i < len; i++) {
        const half = Math.max(0, Math.round(3 * (1 - i / len)));
        gfx.rect(ctx, x - 19 - i, y - half, 1, half * 2 + 1, i < len * 0.35 ? R.gold[7] : i < len * 0.7 ? R.gold[5] : R.orange[4]);
      }
      const img = s.tilt < 0 ? sprites.shipUp : s.tilt > 0 ? sprites.shipDown : sprites.ship;
      ctx.drawImage(img, x - 20, y - 11);
      if (world.shield) {
        const phase = time / 14;
        for (let i = 0; i < 40; i++) {
          const a = i / 40 * Math.PI * 2 + phase;
          if (i % 5 === 4) continue;
          gfx.rect(ctx, x + Math.cos(a) * 26, y + Math.sin(a) * 17, 2, 2, i % 5 ? R.cyan[4] : R.cyan[6]);
        }
      }
      // The orb at the nose grows while charging and pulses when full.
      if (s.charge > 0) {
        const full = s.charge >= 1;
        const r = 2 + Math.round(s.charge * 6) + (full && Math.floor(time / 4) % 2 ? 1 : 0);
        gfx.glow(ctx, x + 26, y + 1, 6 + Math.round(s.charge * 4) * 3, R.cyan[5]);
        gfx.disc(ctx, x + 26, y + 1, r, full ? R.cyan[5] : R.cyan[3]);
        gfx.disc(ctx, x + 26, y + 1, Math.max(0, r - 2), R.cyan[6]);
        gfx.disc(ctx, x + 25, y, Math.max(0, r - 5), R.cyan[7]);
        for (let i = 0; i < 6; i++) {
          const a = time / 7 + i * Math.PI / 3;
          const d = r + 3 + (1 - (time % 16) / 16) * 9;
          gfx.rect(ctx, x + 26 + Math.cos(a) * d, y + 1 + Math.sin(a) * d, 2, 2, R.cyan[6]);
        }
      }
    }

    function shot(ctx, s, time) {
      const x = Math.round(s.x), y = Math.round(s.y);
      if (s.kind === 'basic') {
        gfx.glow(ctx, x, y, 8, R.cyan[3]);
        gfx.rect(ctx, x - 14, y, 7, 1, R.cyan[2]);
        gfx.rect(ctx, x - 7, y - 2, 12, 4, R.cyan[5]);
        gfx.rect(ctx, x - 3, y - 1, 10, 2, R.cyan[7]);
      } else if (s.kind === 'charge') {
        const r = Math.round(s.h / 2);
        gfx.glow(ctx, x, y, r * 3, R.cyan[4]);
        for (let i = 1; i <= 5; i++) {
          const wobble = Math.round(Math.sin(time / 2 + i * 2) * r * 0.5);
          gfx.disc(ctx, x - i * (r * 0.8 + 1), y + wobble, Math.max(1, r - i), i < 3 ? R.cyan[5] : R.cyan[3]);
        }
        gfx.disc(ctx, x, y, r + 1, R.cyan[3]);
        gfx.disc(ctx, x + 1, y, r, R.cyan[5]);
        gfx.disc(ctx, x + 2, y - 1, Math.max(1, r - 3), R.cyan[6]);
        gfx.disc(ctx, x + 3, y - 1, Math.max(0, r - 6), R.cyan[7]);
      } else if (s.kind === 'laser') {
        const d = Math.hypot(s.vx, s.vy) || 1;
        for (let i = 0; i < 14; i++) {
          const px = x - s.vx / d * i, py = y - s.vy / d * i;
          gfx.rect(ctx, px, py - 1, 3, 3, i < 4 ? R.blue[7] : i < 9 ? R.blue[5] : R.blue[3]);
        }
        gfx.glow(ctx, x, y, 7, R.blue[4]);
      } else if (s.kind === 'missile') {
        const d = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / d, uy = s.vy / d;
        for (let i = -5; i <= 5; i++) gfx.rect(ctx, x + ux * i - 1, y + uy * i - 1, 3, 3, i > 2 ? R.green[6] : R.hull[i > -3 ? 5 : 3]);
        gfx.rect(ctx, x - ux * 7 - uy * 3, y - uy * 7 + ux * 3, 2, 2, R.green[4]);
        gfx.rect(ctx, x - ux * 7 + uy * 3, y - uy * 7 - ux * 3, 2, 2, R.green[4]);
        gfx.disc(ctx, x - ux * 8, y - uy * 8, 1 + (time % 4 < 2 ? 1 : 0), R.gold[6]);
      } else if (s.kind === 'spread') {
        gfx.disc(ctx, x, y, 3, R.gold[4]);
        gfx.disc(ctx, x, y, 2, R.gold[6]);
        gfx.rect(ctx, x, y - 1, 2, 2, R.gold[7]);
        gfx.rect(ctx, x - s.vx, y - s.vy, 2, 2, R.gold[3]);
      } else if (s.kind === 'beam') {
        const w = s.w, h = s.h;
        gfx.glow(ctx, x, y, h + 8, R.red[4]);
        gfx.rect(ctx, x - w / 2, y - h / 2, w, h, R.red[4]);
        gfx.rect(ctx, x - w / 2 + 3, y - h / 4, w - 3, Math.max(2, Math.round(h / 2)), R.red[6]);
        gfx.rect(ctx, x - w / 2 + 8, y - 1, w - 8, 2, R.gold[7]);
        for (let i = 0; i < w; i += 7) {
          gfx.rect(ctx, x - w / 2 + i, y + Math.sin(time / 2 + i) * (h / 2 + 2), 2, 2, R.red[5]);
        }
      } else if (s.kind === 'seeker') {
        gfx.disc(ctx, x, y, 2, R.green[5]);
        gfx.rect(ctx, x, y, 2, 1, R.green[7]);
        gfx.rect(ctx, x - s.vx, y - s.vy, 2, 1, R.green[3]);
      }
    }

    function enemy(ctx, world, e, time) {
      const x = Math.round(e.x), y = Math.round(e.y);
      const put = (img, dx, dy) => gfx.blit(ctx, img, x + (dx || 0), y + (dy || 0));
      const anim = (n, rate) => Math.floor((e.t + e.id * 3) / rate) % n;
      switch (e.type) {
        case 'drone': put(frame('drone', e, anim(4, 7))); break;
        case 'hunter':
          if (e.mode === 'aim') {
            gfx.glow(ctx, x - 14, y, 14, R.gold[4]);
            put(frame('hunter', e, time % 8 < 4 ? 2 : 0));
          } else {
            const f = e.mode === 'dash' ? 6 + time % 3 * 3 : 3;
            gfx.rect(ctx, x + 16, y - 1, f, 3, R.orange[5]);
            put(frame('hunter', e, anim(2, 6)));
          }
          break;
        case 'turret': {
          const top = e.side < 0;
          put(frame(top ? 'turretTop' : 'turretBase', e, anim(2, 30)));
          const index = ((Math.round((e.angle === undefined ? Math.PI : e.angle) / (Math.PI * 2) * 16) % 16) + 16) % 16;
          put(frame('barrels', e, index), 0, top ? 2 : -2);
          if (e.charging) gfx.glow(ctx, x + Math.cos(e.angle) * 16, y + Math.sin(e.angle) * 16, 8, SL.art.BULLET.glow);
          break;
        }
        case 'guard':
          gfx.rect(ctx, x + 18, y - 9, 4 + time % 3 * 2, 3, R.orange[4]);
          gfx.rect(ctx, x + 18, y + 7, 4 + time % 3 * 2, 3, R.orange[4]);
          put(frame('guard', e, anim(2, 16)));
          break;
        case 'miner': put(frame('miner', e, anim(4, 8))); break;
        case 'mine':
          put(frame('mine', e, anim(2, 20)));
          break;
        case 'carrier': put(frame('carrier', e, anim(4, 8))); break;
        case 'splitter': put(frame('splitter', e, anim(4, 10))); break;
        case 'shard': put(frame('shard', e, anim(2, 6))); break;
        case 'raider':
          gfx.rect(ctx, x - 22 - time % 3 * 3, y - 1, 6 + time % 3 * 3, 3, R.orange[5]);
          put(frame('raider', e, anim(2, 8)));
          break;
        case 'foreman': {
          const reach = e.reach || 0;
          if (e.mode === 'warn') {
            for (let px = 10; px < e.x - 60; px += 18) {
              if (Math.floor(time / 5) % 2) {
                gfx.rect(ctx, px, y - 26, 8, 2, R.gold[5]);
                gfx.rect(ctx, px, y + 30, 8, 2, R.gold[5]);
              }
            }
          }
          for (const dy of [-26, 30]) {
            gfx.rect(ctx, x - 55 - reach, y + dy - 3, reach + 20, 6, R.steel[2]);
            gfx.rect(ctx, x - 55 - reach, y + dy - 3, reach + 20, 1, R.steel[5]);
            gfx.blit(ctx, frame('fork', e, 0), x - 70 - reach, y + dy);
          }
          put(frame('foreman', e, anim(2, 14)));
          break;
        }
      }
    }

    function module(ctx, world, time) {
      const m = world.module;
      if (!m || !world.ship.alive && m.type !== 'hunter') return;
      if (m.type === 'orbiter') {
        gfx.glow(ctx, m.x, m.y, 14, R.orange[3]);
        gfx.blit(ctx, sprites.orbiter[Math.floor(time / 5) % 4], m.x, m.y);
      } else if (m.type === 'aegis') {
        const img = sprites.aegis[Math.floor(time / 8) % 2];
        gfx.glow(ctx, m.x, m.y, 18, R.blue[3]);
        if (m.mode === 1) {
          // Mirrored when it guards the rear.
          ctx.save();
          ctx.translate(Math.round(m.x) * 2, 0);
          ctx.scale(-1, 1);
          gfx.blit(ctx, img, m.x, m.y);
          ctx.restore();
        } else gfx.blit(ctx, img, m.x, m.y);
      } else {
        gfx.glow(ctx, m.x, m.y, 12, R.green[3]);
        gfx.blit(ctx, sprites.hunterModule[Math.floor(time / 6) % 2], m.x, m.y);
      }
    }

    function item(ctx, it, time) {
      const x = it.x, y = it.y + Math.sin(time / 10) * 1.5;
      const name = SL.items ? SL.items.kindOf(it) : it.kind;
      gfx.glow(ctx, x, y, 18, R.hull[3]);
      gfx.blit(ctx, sprites.items[name][Math.floor(time / 12) % 2], x, y);
    }

    function bullet(ctx, b, time) {
      gfx.blit(ctx, sprites.bullet[Math.floor((time + b.age) / 6) % 2], b.x, b.y);
    }

    // A raider about to enter from behind.
    function warning(ctx, w, time) {
      if (Math.floor(time / 6) % 2) return;
      const y = Math.round(w.y);
      for (let i = 0; i < 9; i++) gfx.rect(ctx, 4 + i, y - i, 3, i * 2 + 1, i < 7 ? R.red[5] : R.gold[6]);
      SL.font.draw(ctx, '!', 20, y - 7, R.gold[7], 2, SL.art.BASE.outline);
    }

    return {
      ship,
      draw(ctx, world, time) {
        for (const e of world.enemies) enemy(ctx, world, e, time);
        for (const it of world.items) item(ctx, it, time);
        for (const s of world.shots) shot(ctx, s, time);
        module(ctx, world, time);
        ship(ctx, world, time);
        for (const b of world.bullets) bullet(ctx, b, time);
        for (const w of world.warnings || []) warning(ctx, w, time);
      }
    };
  }

  SL.actors = { load, create };
})(globalThis.SL || (globalThis.SL = {}));

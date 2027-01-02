// Draws what moves: the ship, its shots and modules, enemies, friends, weather, bullets
// and items.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;
  const ITEM_COLORS = { laser: 'blue', missile: 'green', spread: 'gold', beam: 'red', orbiter: 'orange', aegis: 'blue', hunter: 'green', speed: 'orange', shield: 'hull', bomb: 'violet', arc: 'violet', pearl: 'hull' };
  // Level 1, 2 and 3 of a weapon glow brighter and wider.
  const SHIFT = [0, 0, 1, 2];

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
      } else {
        out[key] = gfx.sprite(S[key]);
        out.white[key] = gfx.sprite(SL.art.silhouette(S[key], R.hull[7]));
      }
    }
    return out;
  }

  function create(sprites) {
    // Every frame exists twice, the second time with its lamps lit.
    // The white version of every frame, for the flash of a hit.
    const whiteOf = new Map();
    for (const name of Object.keys(sprites.white)) {
      const set = sprites[name];
      if (Array.isArray(set)) set.forEach((img, i) => whiteOf.set(img, sprites.white[name][i]));
    }

    function frame(name, e, index, time) {
      const set = sprites[name];
      const blink = Math.floor(((time || e.t || 0) + (e.id || 0) * 5) / 9) % 2;
      return set[(index * 2 + blink) % set.length];
    }

    // The small things that move on the ship. None of it reaches outside its picture by
    // much, and the part that can be hit is as before.
    let flash = 0;
    function alive(ctx, world, s, x, y, time) {
      // Rudder and flaps follow the way the ship banks.
      const lean = s.tilt < 0 ? -1 : s.tilt > 0 ? 1 : 0;
      gfx.rect(ctx, x - 24, y - 7 + lean * 2, 7, 2, R.steel[6]);
      gfx.rect(ctx, x - 24, y + 6 + lean * 2, 7, 2, R.steel[4]);
      // The weapon's colour along the flank.
      if (world.weapon) {
        const ramp = R[ITEM_COLORS[world.weapon]];
        gfx.rect(ctx, x - 9, y + 4, 13, 2, ramp[5]);
        gfx.rect(ctx, x - 9, y + 4, 4 + (time / 8 | 0) % 3 * 3, 2, ramp[7]);
      }
      // Lamps that blink, and a gleam that now and then runs along the hull.
      if (time % 50 < 8) gfx.rect(ctx, x - 17, y - 10, 3, 3, R.red[6]);
      if ((time + 25) % 50 < 8) gfx.rect(ctx, x - 17, y + 9, 3, 3, R.green[6]);
      const gleam = time % 170;
      if (gleam < 24) {
        gfx.rect(ctx, x - 20 + gleam * 2, y - 4, 3, 2, R.hull[7]);
        gfx.rect(ctx, x - 22 + gleam * 2, y - 2, 3, 2, R.hull[6]);
      }
      // The engine breathes, and glows red when the ship runs hot.
      const hot = world.heat > 0.7 || world.overheated;
      gfx.glow(ctx, x - 24, y, 9 + Math.round(Math.sin(time / 7) * 3), hot ? R.red[5] : R.orange[5]);
      if ((world.events || []).some(e => e.type === 'shot' || e.type === 'weapon')) flash = time + 4;
      if (flash > time && flash - time <= 4) {
        gfx.glow(ctx, x + 30, y, 12, R.cyan[5]);
        gfx.rect(ctx, x + 27, y - 1, 6, 3, R.cyan[7]);
      }
      // The last ship smokes.
      if (world.lives === 1) {
        for (let i = 0; i < 4; i++) {
          const k = (time + i * 11) % 44;
          ctx.globalAlpha = 0.4 * (1 - k / 44);
          gfx.disc(ctx, x - 14 - k * 1.6, y - 4 - k / 3, 2 + Math.round(k / 9), R.smoke[5]);
        }
        ctx.globalAlpha = 1;
      }
    }

    function ship(ctx, world, time) {
      const s = world.ship;
      if (!s.alive) return;
      const img = s.tilt < 0 ? sprites.shipUp : s.tilt > 0 ? sprites.shipDown : sprites.ship;
      // Invulnerable ships flicker.
      if (s.invulnerable > 0 && Math.floor(time / 4) % 2) return;
      const x = Math.round(s.x), y = Math.round(s.y);
      // The exhaust grows clearly with every speed step.
      const speed = world.speedLevel || 0;
      const len = 12 + speed * 9 + (Math.floor(time / 3) % 3) * 3;
      const thick = 4 + Math.ceil(speed / 2);
      gfx.glow(ctx, x - 28, y, 14 + speed * 4, R.orange[4]);
      gfx.glow(ctx, x, y, 24, R.blue[3]);
      for (let i = 0; i < len; i++) {
        const half = Math.max(0, Math.round(thick * (1 - i / len)));
        const color = speed >= 3 && i < len * 0.3 ? R.cyan[7] : i < len * 0.35 ? R.gold[7] : i < len * 0.7 ? R.gold[5] : R.orange[4];
        gfx.rect(ctx, x - 26 - i, y - half, 1, half * 2 + 1, color);
      }
      ctx.drawImage(img, x - 28, y - 15);
      alive(ctx, world, s, x, y, time);
      if (world.shield) {
        const phase = time / 14;
        for (let i = 0; i < 50; i++) {
          const a = i / 50 * Math.PI * 2 + phase;
          if (i % 5 === 4) continue;
          gfx.rect(ctx, x + Math.cos(a) * 36, y + Math.sin(a) * 23, 2, 2, i % 5 ? R.hull[5] : R.hull[7]);
        }
      }
      // The orb at the nose grows while charging and pulses when full.
      if (s.charge > 0) {
        const full = s.charge >= 1;
        const r = 2 + Math.round(s.charge * 8) + (full && Math.floor(time / 4) % 2 ? 1 : 0);
        const nose = x + 36;
        gfx.glow(ctx, nose, y + 1, 8 + Math.round(s.charge * 4) * 4, R.cyan[5]);
        gfx.disc(ctx, nose, y + 1, r, full ? R.cyan[5] : R.cyan[3]);
        gfx.disc(ctx, nose, y + 1, Math.max(0, r - 2), R.cyan[6]);
        gfx.disc(ctx, nose - 1, y, Math.max(0, r - 6), R.cyan[7]);
        for (let i = 0; i < 6; i++) {
          const a = time / 7 + i * Math.PI / 3;
          const d = r + 4 + (1 - (time % 16) / 16) * 12;
          gfx.rect(ctx, nose + Math.cos(a) * d, y + 1 + Math.sin(a) * d, 2, 2, R.cyan[6]);
        }
      }
    }

    // A dark edge around a shot of the ship's own, for where the ground is nearly white.
    function rim(ctx, s, x, y) {
      const dark = R.night[1];
      if (s.kind === 'basic') {
        gfx.rect(ctx, x - 22, y - 2, 12, 5, dark);
        gfx.rect(ctx, x - 12, y - 4, 21, 8, dark);
      } else if (s.kind === 'charge') gfx.disc(ctx, x, y, Math.round(s.h / 2) + 4, dark);
      else if (s.kind === 'beam') gfx.rect(ctx, x - s.w / 2 - 2, y - s.h / 2 - 2, s.w + 4, s.h + 4, dark);
      else if (s.kind === 'spread') gfx.disc(ctx, x, y, 4 + (s.level || 1), dark);
      else if (s.kind === 'seeker') gfx.disc(ctx, x, y, 5, dark);
      else if (s.kind === 'laser' || s.kind === 'missile') {
        const d = Math.hypot(s.vx, s.vy) || 1;
        const laser = s.kind === 'laser', thick = laser ? 5 + (s.level || 1) : 8;
        for (let i = laser ? -2 : -9; i < (laser ? 16 + (s.level || 1) * 7 : 10); i += 2) {
          gfx.rect(ctx, x - s.vx / d * i - thick / 2, y - s.vy / d * i - thick / 2, thick, thick, dark);
        }
      }
    }

    function shot(ctx, s, time, bright) {
      const x = Math.round(s.x), y = Math.round(s.y);
      const up = SHIFT[s.level || 1];
      if (bright) rim(ctx, s, x, y);
      // A shot fired by glowing guns: a long gold tail and halo around it.
      if (s.glow) {
        const d = Math.hypot(s.vx, s.vy) || 1;
        for (let i = 1; i <= 5; i++) gfx.rect(ctx, x - s.vx / d * i * 7 - 3, y - s.vy / d * i * 7 - 2, 7, 5 - Math.floor(i / 2), i < 3 ? R.gold[6] : R.orange[4]);
        gfx.glow(ctx, x, y, 14, R.gold[4]);
      }
      if (s.kind === 'basic') {
        gfx.glow(ctx, x, y, 10, R.cyan[3]);
        gfx.rect(ctx, x - 20, y, 10, 1, R.cyan[2]);
        gfx.rect(ctx, x - 10, y - 2, 17, 4, R.cyan[5]);
        gfx.rect(ctx, x - 4, y - 1, 14, 2, R.cyan[7]);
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
        gfx.disc(ctx, x + 3, y - 1, Math.max(0, r - 7), R.cyan[7]);
      } else if (s.kind === 'laser') {
        const d = Math.hypot(s.vx, s.vy) || 1;
        const length = 14 + (s.level || 1) * 7, thick = 1 + (s.level || 1);
        for (let i = 0; i < length; i += 2) {
          const px = x - s.vx / d * i, py = y - s.vy / d * i;
          gfx.rect(ctx, px - 1, py - thick / 2, thick + 1, thick, i < 6 ? R.blue[7] : i < length * 0.6 ? R.blue[5 + (up > 1 ? 1 : 0)] : R.blue[3]);
        }
        gfx.glow(ctx, x, y, 6 + (s.level || 1) * 3, R.blue[4]);
      } else if (s.kind === 'missile') {
        const d = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / d, uy = s.vy / d;
        const size = 3 + (up > 1 ? 1 : 0);
        for (let i = -7; i <= 7; i += 1) gfx.rect(ctx, x + ux * i - 1, y + uy * i - 1, size, size, i > 3 ? R.green[6] : R.hull[i > -4 ? 5 : 3]);
        gfx.rect(ctx, x - ux * 9 - uy * 4, y - uy * 9 + ux * 4, 3, 3, R.green[4]);
        gfx.rect(ctx, x - ux * 9 + uy * 4, y - uy * 9 - ux * 4, 3, 3, R.green[4]);
        gfx.disc(ctx, x - ux * 11, y - uy * 11, 2 + up + (time % 4 < 2 ? 1 : 0), R.gold[6]);
      } else if (s.kind === 'spread') {
        const r = 2 + (s.level || 1);
        if (s.level === 3) gfx.glow(ctx, x, y, 9, R.gold[3]);
        gfx.disc(ctx, x, y, r, R.gold[4]);
        gfx.disc(ctx, x, y, r - 1, R.gold[6]);
        gfx.rect(ctx, x, y - 1, 2, 2, R.gold[7]);
        gfx.rect(ctx, x - s.vx, y - s.vy, r - 1, r - 1, R.gold[3]);
      } else if (s.kind === 'beam') {
        const w = s.w, h = s.h;
        gfx.glow(ctx, x, y, h + 10, R.red[4]);
        gfx.rect(ctx, x - w / 2, y - h / 2, w, h, R.red[4]);
        gfx.rect(ctx, x - w / 2 + 4, y - h / 4, w - 4, Math.max(2, Math.round(h / 2)), R.red[6]);
        gfx.rect(ctx, x - w / 2 + 12, y - up - 1, w - 12, 2 + up * 2, R.gold[7]);
        for (let i = 0; i < w; i += 9) {
          gfx.rect(ctx, x - w / 2 + i, y + Math.sin(time / 2 + i) * (h / 2 + 3), 2 + up, 2 + up, R.red[5]);
        }
      } else if (s.kind === 'seeker') {
        gfx.disc(ctx, x, y, 3, R.green[5]);
        gfx.rect(ctx, x, y, 3, 2, R.green[7]);
        gfx.rect(ctx, x - s.vx, y - s.vy, 3, 2, R.green[3]);
      }
    }

    // A glowing ring around a spot that takes damage.
    function mark(ctx, x, y, r, time, color) {
      gfx.glow(ctx, x, y, r + 6, color);
      for (let i = 0; i < 4; i++) {
        const a = time / 20 + i * Math.PI / 2;
        gfx.rect(ctx, x + Math.cos(a) * r - 2, y + Math.sin(a) * r - 2, 4, 4, R.gold[7]);
      }
    }

    // Smoke and sparks on a worn machine, more the less is left.
    function wear(ctx, e, time, spots) {
      const worn = 1 - e.hp / e.maxHp;
      const count = Math.floor(worn * spots.length + 0.3);
      for (let i = 0; i < count; i++) {
        const [dx, dy] = spots[i];
        const k = (time + i * 17) % 30;
        ctx.globalAlpha = 0.7 * (1 - k / 30);
        gfx.disc(ctx, e.x + dx + k * 0.6, e.y + dy - k * 0.8, 4 + k / 4, R.smoke[3]);
        ctx.globalAlpha = 1;
        gfx.rect(ctx, e.x + dx - 6, e.y + dy, 12, 2, R.gun[0]);
        gfx.rect(ctx, e.x + dx - 2, e.y + dy + 2, 2, 5, R.gun[0]);
        if (k < 6) gfx.rect(ctx, e.x + dx + k - 3, e.y + dy + (k % 3) - 1, 3, 3, R.gold[7]);
      }
    }

    function enemy(ctx, world, e, time) {
      const x = Math.round(e.x), y = Math.round(e.y);
      // A hit lays a brief light over the figure. It flickers, so that a machine under
      // constant fire keeps its shape.
      const put = (img, dx, dy) => {
        gfx.blit(ctx, img, x + (dx || 0), y + (dy || 0));
        const white = e.flash > 2 && Math.floor(time / 3) % 2 && whiteOf.get(img);
        if (white) {
          ctx.globalAlpha = 0.5;
          gfx.blit(ctx, white, x + (dx || 0), y + (dy || 0));
          ctx.globalAlpha = 1;
        }
      };
      const anim = (n, rate) => Math.floor((e.t + e.id * 3) / rate) % n;
      // Later missions bring their own painters.
      const own = SL.actorPainters && SL.actorPainters[e.type];
      if (own) {
        own({ ctx, world, e, x, y, time, put, gfx, sprites, mark, wear });
        return;
      }
      switch (e.type) {
        case 'drone': put(frame('drone', e, anim(4, 7))); break;
        case 'hunter':
          if (e.mode === 'aim') {
            gfx.glow(ctx, x - 14, y, 14, R.gold[4]);
            put(frame('hunter', e, time % 8 < 4 ? 2 : 0));
          } else {
            const f = e.mode === 'dash' ? 8 + time % 3 * 4 : 4;
            gfx.rect(ctx, x + 16, y - 1, f, 3, R.orange[5]);
            put(frame('hunter', e, anim(2, 6)));
          }
          break;
        case 'turret': {
          const top = e.side < 0;
          put(frame(top ? 'turretTop' : 'turretBase', e, anim(2, 30)));
          const index = ((Math.round((e.angle === undefined ? Math.PI : e.angle) / (Math.PI * 2) * 16) % 16) + 16) % 16;
          put(frame('barrels', e, index), 0, top ? 2 : -2);
          if (e.charging) gfx.glow(ctx, x + Math.cos(e.angle) * 16, y + Math.sin(e.angle) * 16, 9, SL.art.BULLET.glow);
          break;
        }
        case 'guard':
          gfx.rect(ctx, x + 18, y - 9, 5 + time % 3 * 3, 3, R.orange[4]);
          gfx.rect(ctx, x + 18, y + 7, 5 + time % 3 * 3, 3, R.orange[4]);
          put(frame('guard', e, anim(2, 16)));
          break;
        case 'miner': put(frame('miner', e, anim(4, 8))); break;
        case 'mine': put(frame('mine', e, anim(2, 20))); break;
        case 'carrier': put(frame('carrier', e, anim(4, 8))); break;
        case 'splitter': put(frame('splitter', e, anim(4, 10))); break;
        case 'shard': put(frame('shard', e, anim(2, 6))); break;
        case 'raider':
          gfx.rect(ctx, x - 22 - time % 3 * 4, y - 1, 7 + time % 3 * 4, 3, R.orange[5]);
          put(frame('raider', e, anim(2, 8)));
          break;
        case 'kite': put(frame('kite', e, anim(3, 8))); break;
        case 'sparker':
          if (e.charging) {
            gfx.glow(ctx, x, y, 34, R.cyan[4]);
            for (let i = 0; i < 9; i++) {
              const a = i / 9 * Math.PI * 2 + 0.2, d = 24 + (time % 10);
              gfx.rect(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 3, 3, R.cyan[7]);
            }
          }
          put(frame('sparker', e, e.charging ? 2 : anim(2, 14)));
          break;
        case 'walker':
          put(frame('walker', e, anim(4, 10)));
          if (e.charging) gfx.glow(ctx, x - 4, y - 24, 12, SL.art.BULLET.glow);
          break;
        case 'silo':
          put(frame(e.side < 0 ? 'siloTop' : 'siloBase', e, e.charging && time % 10 < 5 ? 1 : 0));
          break;
        case 'rocket': {
          const d = Math.hypot(e.vx, e.vy) || 1;
          gfx.disc(ctx, x - e.vx / d * 14, y - e.vy / d * 14, 3 + time % 2, R.gold[5]);
          if (e.vx > 0) {
            ctx.save();
            ctx.translate(x * 2, 0);
            ctx.scale(-1, 1);
            put(frame('rocket', e, anim(2, 4)));
            ctx.restore();
          } else put(frame('rocket', e, anim(2, 4)));
          break;
        }
        case 'borer': {
          const shake = e.mode === 'dig' ? Math.round(Math.sin(time * 2) * 2) : 0;
          if (e.mode === 'dig') {
            // The rock cracks and throws dust where it will come out.
            const out = -e.side;
            for (let i = 0; i < 8; i++) {
              const k = (time * 2 + i * 9) % 30;
              gfx.rect(ctx, x - 20 + i * 6, y + out * (24 + k), 3, 3, R.rust[5]);
            }
            gfx.glow(ctx, x, y + out * 24, 18, R.orange[3]);
          } else put(frame(e.side < 0 ? 'borerDown' : 'borerUp', e, anim(2, 4)), shake, 0);
          break;
        }
        case 'warder': put(frame('warder', e, anim(2, 12))); break;
        case 'foreman': {
          const reach = e.reach || 0;
          if (e.mode === 'warn') {
            for (let px = 10; px < e.x - 90; px += 26) {
              if (Math.floor(time / 5) % 2) {
                for (const dy of SL.enemies.FOREMAN.forkY) gfx.rect(ctx, px, y + dy, 12, 3, R.gold[5]);
              }
            }
          }
          for (const dy of SL.enemies.FOREMAN.forkY) {
            gfx.rect(ctx, x - 77 - reach, y + dy - 6, reach + 28, 11, R.steel[2]);
            gfx.rect(ctx, x - 77 - reach, y + dy - 6, reach + 28, 3, R.steel[5]);
            gfx.blit(ctx, sprites.fork[0], x - 98 - reach, y + dy);
          }
          put(frame('foreman', e, anim(2, 14)));
          mark(ctx, x - 49, y + SL.enemies.FOREMAN.coreY, 28 + Math.round(Math.sin(time / 8) * 2), time, R.red[4]);
          wear(ctx, e, time, [[28, -42], [-8, 36], [48, 11], [6, -60], [-28, -36], [42, 48]]);
          break;
        }
        case 'stormcaller':
          put(frame('stormcaller', e, anim(2, 10)));
          for (const dy of SL.enemies.ENGINES.y) mark(ctx, x - 30, y + dy, 17, time, R.orange[4]);
          wear(ctx, e, time, [[20, -20], [50, 10], [-50, 6], [10, 24], [70, -12], [-20, -16]]);
          break;
      }
    }

    function ally(ctx, a, time) {
      const x = Math.round(a.x), y = Math.round(a.y);
      if (a.type === 'capsule') {
        gfx.glow(ctx, x, y, 34, a.open ? R.green[3] : R.violet[3]);
        gfx.blit(ctx, sprites.capsule[Math.floor(time / 14) % 2], x, y);
        if (a.open) SL.font.draw(ctx, 'FLY IN!', x - SL.font.width('FLY IN!', 2) / 2, y - 40, Math.floor(time / 10) % 2 ? R.green[7] : R.green[5], 2, SL.art.BASE.outline);
        else {
          for (let i = 0; i < 28; i++) {
            const q = i / 28 * Math.PI * 2 - time / 60;
            gfx.rect(ctx, x + Math.cos(q) * 30, y + Math.sin(q) * 26, 3, 3, R.violet[5]);
          }
        }
      } else if (a.type === 'refugee') {
        gfx.rect(ctx, x - 40 - time % 3 * 3, y - 2, 9 + time % 3 * 3, 4, R.gold[5]);
        gfx.blit(ctx, (a.flash > 3 ? sprites.white.transport : sprites.transport)[Math.floor(time / 12) % 2], x, y);
        // What is left of its hull.
        for (let i = 0; i < SL.allies.REFUGEE_HP; i++) {
          gfx.rect(ctx, x - 24 + i * 6, y - 24, 5, 4, i < a.hp ? R.green[5] : R.red[2]);
        }
      } else {
        gfx.rect(ctx, x - 28 - time % 3 * 3, y - 1, 8 + time % 3 * 3, 3, R.green[5]);
        gfx.blit(ctx, sprites.kestShip[Math.floor(time / 8) % 2], x, y);
        SL.font.draw(ctx, 'KEST', x - SL.font.width('KEST', 2) / 2, y - 32, R.green[6], 2, SL.art.BASE.outline);
      }
    }

    function weather(ctx, world, time) {
      const h = world.hazards;
      if (!h) return;
      const top = C.play.top, bottom = C.play.bottom;
      for (const b of h.bolts) {
        const x = Math.round(b.x), half = SL.hazards.BOLT.half;
        if (b.t < SL.hazards.BOLT.warn) {
          if (Math.floor(b.t / 6) % 2) {
            for (let y = top + 4; y < bottom; y += 26) {
              gfx.rect(ctx, x - half, y, 3, 12, R.gold[5]);
              gfx.rect(ctx, x + half - 3, y, 3, 12, R.gold[5]);
            }
          }
          SL.font.draw(ctx, '!', x - 5, top + 8, R.gold[7], 3, SL.art.BASE.outline);
        } else {
          gfx.glow(ctx, x, bottom - 20, 44, R.cyan[5]);
          let px = x;
          for (let y = top; y < bottom; y += 24) {
            const nx = x + Math.round(Math.sin(y * 12.7 + Math.floor(time / 3)) * half * 0.8);
            for (let k = 0; k < 24; k += 4) {
              const at = px + (nx - px) * k / 24;
              gfx.rect(ctx, at - 5, y + k, 11, 5, R.cyan[5]);
              gfx.rect(ctx, at - 2, y + k, 5, 5, R.hull[7]);
            }
            px = nx;
          }
        }
      }
      const stream = h.stream;
      if (stream) {
        const text = 'CURRENT - ' + (stream.y > 0 ? 'DOWN' : stream.y < 0 ? 'UP' : stream.x < 0 ? 'BACK' : 'ON');
        if (stream.warn === 0 || Math.floor(time / 8) % 2) {
          SL.font.draw(ctx, text, (C.width - SL.font.width(text, 3)) / 2, 62, R.teal[6], 3, SL.art.BASE.outline);
        }
        if (stream.warn === 0) {
          // Bubbles carried along show which way it pulls.
          for (let i = 0; i < 70; i++) {
            const x = (((i * 163 + time * stream.x * 4) % C.width) + C.width) % C.width;
            const y = top + (((i * 97 + time * stream.y * 4) % (bottom - top)) + (bottom - top)) % (bottom - top);
            gfx.rect(ctx, x, y, 3, 3, R.teal[i % 3 ? 3 : 5]);
          }
        }
      }
      const gust = h.gust;
      if (gust) {
        // Dim leaves and dust show which way it blows; an arrow warns first.
        const dir = gust.push > 0 ? 1 : -1;
        if (gust.warn === 0 || Math.floor(time / 8) % 2) {
          const text = dir > 0 ? 'WIND - DOWN' : 'WIND - UP';
          SL.font.draw(ctx, text, (C.width - SL.font.width(text, 2)) / 2, 62, R.teal[6], 2, SL.art.BASE.outline);
        }
        if (gust.warn === 0) {
          for (let i = 0; i < 60; i++) {
            const x = (i * 163 + Math.sin(time / 20 + i) * 30) % C.width;
            const y = top + ((i * 97 + time * 6 * dir) % (bottom - top) + (bottom - top)) % (bottom - top);
            gfx.rect(ctx, x, y, 2 + i % 3, 2, i % 2 ? R.teal[2] : R.olive[3]);
          }
        }
      }
    }

    function module(ctx, world, time) {
      const m = world.module;
      if (!m || !world.ship.alive && m.type !== 'hunter') return;
      if (m.type === 'orbiter') {
        gfx.glow(ctx, m.x, m.y, 16, R.orange[3]);
        gfx.blit(ctx, sprites.orbiter[Math.floor(time / 5) % 4], m.x, m.y);
      } else if (m.type === 'aegis') {
        const img = sprites.aegis[Math.floor(time / 8) % 2];
        gfx.glow(ctx, m.x, m.y, 20, R.blue[3]);
        if (m.mode === 1) {
          // Mirrored when it guards the rear.
          ctx.save();
          ctx.translate(Math.round(m.x) * 2, 0);
          ctx.scale(-1, 1);
          gfx.blit(ctx, img, m.x, m.y);
          ctx.restore();
        } else gfx.blit(ctx, img, m.x, m.y);
      } else {
        gfx.glow(ctx, m.x, m.y, 14, R.green[3]);
        gfx.blit(ctx, sprites.hunterModule[Math.floor(time / 6) % 2], m.x, m.y);
      }
    }

    // Items show what they give, and those that change count down to the next kind.
    function item(ctx, it, time) {
      const x = it.x, y = it.y + Math.sin(time / 10) * 1.5;
      const name = SL.items.kindOf(it);
      const color = R[ITEM_COLORS[name]];
      gfx.glow(ctx, x, y, 24, color[3]);
      gfx.blit(ctx, sprites.items[name][Math.floor(time / 12) % 2], x, y);
      const change = SL.items.change(it);
      if (change) {
        for (let i = 0; i < 32; i++) {
          const a = i / 32 * Math.PI * 2 - Math.PI / 2;
          gfx.rect(ctx, x + Math.cos(a) * 18 - 1, y + Math.sin(a) * 18 - 1, 3, 3,
            i < change.progress * 32 ? R.gun[1] : color[6]);
        }
        // A small square in the colour of what comes next.
        gfx.rect(ctx, x + 15, y - 21, 9, 9, R.gun[0]);
        gfx.rect(ctx, x + 17, y - 19, 5, 5, R[ITEM_COLORS[change.next]][5]);
      }
      // A rescued family comes under a little balloon of its own.
      if (it.goal === 'families') SL.windArt.family(gfx, ctx, x, y);
      // Field text is drawn a step larger, to be read on the larger field.
      // What the cages and chests of Cindra give is called by its own name.
      const label = { miners: 'MINERS', plans: 'DRAWING', families: 'FAMILY' }[it.goal] || name.toUpperCase();
      SL.font.draw(ctx, label, Math.round(x - SL.font.width(label, 3) / 2), y + 24, color[7], 3, SL.art.BASE.outline);
    }

    function bullet(ctx, b, time) {
      if (b.turned) {
        SL.windArt.turnedShot(gfx, ctx, b, time);
        return;
      }
      gfx.blit(ctx, sprites.bullet[Math.floor((time + b.age) / 6) % 2], b.x, b.y);
    }

    // A raider about to enter from behind.
    function warning(ctx, w, time) {
      if (Math.floor(time / 6) % 2) return;
      const y = Math.round(w.y);
      for (let i = 0; i < 13; i++) gfx.rect(ctx, 5 + i, y - i, 3, i * 2 + 1, i < 10 ? R.red[5] : R.gold[6]);
      SL.font.draw(ctx, '!', 28, y - 10, R.gold[7], 3, SL.art.BASE.outline);
    }

    return {
      ship,
      // In the dark: what still shows. Your own fire and things, their fire, their eyes.
      lights(ctx, world, time) {
        for (const e of world.enemies) {
          if (e.type === 'vent') {
            if (e.warning || e.erupting) enemy(ctx, world, e, time);
            continue;
          }
          gfx.glow(ctx, e.x - e.w * 0.25, e.y - e.h * 0.15, 13, R.gold[5]);
          gfx.rect(ctx, e.x - e.w * 0.25 - 4, e.y - e.h * 0.15, 3, 3, R.gold[7]);
          gfx.rect(ctx, e.x - e.w * 0.25 + 4, e.y - e.h * 0.15, 3, 3, R.gold[7]);
          if (e.type === 'eel' && e.t < SL.enemies.EEL_WARN || e.type === 'angler') enemy(ctx, world, e, time);
        }
        for (const it of world.items) item(ctx, it, time);
        for (const s of world.shots) shot(ctx, s, time);
        module(ctx, world, time);
        ship(ctx, world, time);
        for (const b of world.bullets) bullet(ctx, b, time);
        for (const w of world.warnings) warning(ctx, w, time);
      },
      // Borers lie behind the ground until they come out.
      behind(ctx, world, time) {
        for (const e of world.enemies) if (e.type === 'borer') enemy(ctx, world, e, time);
      },
      draw(ctx, world, time) {
        for (const e of world.enemies) if (e.type !== 'borer' || e.mode === 'dig') enemy(ctx, world, e, time);
        for (const a of world.allies) ally(ctx, a, time);
        const brass = world.level && world.level.data.def.machines;
        const airy = SL.wind.active(world);
        for (const it of world.items) {
          if (brass) SL.horolArt.behind(gfx, ctx, it);
          // Against the clouds an item lies on a dark round of its own.
          if (airy) SL.windArt.backing(gfx, ctx, it.x, it.y);
          item(ctx, it, time);
        }
        const bright = SL.sun.active(world) || airy;
        for (const s of world.shots) shot(ctx, s, time, bright);
        module(ctx, world, time);
        ship(ctx, world, time);
        weather(ctx, world, time);
        for (const b of world.bullets) bullet(ctx, b, time);
        for (const w of world.warnings) warning(ctx, w, time);
      }
    };
  }

  SL.actors = { load, create, ITEM_COLORS };
})(globalThis.SL || (globalThis.SL = {}));

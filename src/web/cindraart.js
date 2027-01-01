// How Cindra looks: black rock, smelting works, anvils, chains and great wheels, with warm
// light from below. The lava is laid from pictures painted once. Everything is made with the
// painter; the background stays dim, and all that can be flown into has a clear edge.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const art = SL.art;
  const R = art.RAMPS;
  const TILE = 1920, H = C.height, TAU = Math.PI * 2;
  const wrap = (x, draw) => { draw(x - TILE); draw(x); draw(x + TILE); };
  const { pic, rivets, wear, plate, ball } = SL.kit;

  // ---- the works far behind -------------------------------------------------------

  const block = (ctx, x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const disc = (ctx, x, y, r, color) => {
    for (let dy = -r; dy <= r; dy += 4) {
      const half = Math.round(Math.sqrt(r * r - dy * dy));
      block(ctx, x - half, y + dy, half * 2, 4, color);
    }
  };

  // Columns of black rock, with a lit side and seams that still glow far down.
  const cliffs = (base, height, step) => function (ctx, rng) {
    for (let x = 0; x < TILE; x += step) {
      const w = step + 6, h = height * (0.45 + rng() * 0.55), top = base - h;
      block(ctx, x, top, w, H - top, R.ember[2]);
      block(ctx, x, top, 5, H - top, R.ember[4]);
      block(ctx, x + w - 12, top, 12, H - top, R.night[0]);
      block(ctx, x + 6, top - 8, w - 16, 8, R.ember[3]);
      for (let y = top + 20; y < H; y += 34 + rng() * 20) block(ctx, x + 6, y, w - 20, 3, R.ember[1]);
      let cx = x + 10 + rng() * (w - 24);
      for (let y = H - 160 + rng() * 60; y < H; y += 8) {
        cx += (rng() - 0.5) * 10;
        block(ctx, cx, y, 3, 9, y > H - 70 ? R.rust[3] : R.ember[6]);
      }
    }
  };

  // Smelting vats on trestles, each with a dull mouth of light, and a chimney.
  const smelters = count => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = (i + rng() * 0.5) * TILE / count, y = 360 + rng() * 130, w = 110 + rng() * 70;
      wrap(x, px => {
        block(ctx, px + w * 0.38, y - 220, 26, 220, R.ember[3]);
        block(ctx, px + w * 0.38, y - 220, 6, 220, R.ember[5]);
        for (let k = y - 190; k < y; k += 40) block(ctx, px + w * 0.38 - 4, k, 34, 5, R.ember[5]);
        for (let k = 0; k < 60; k += 6) block(ctx, px + k / 3, y + k, w - k * 2 / 3, 6, k % 24 ? R.ember[3] : R.ember[5]);
        block(ctx, px - 8, y - 10, w + 16, 12, R.rust[2]);
        block(ctx, px + 14, y - 6, w - 28, 5, R.rust[4]);
        for (const leg of [14, w - 26]) block(ctx, px + leg, y + 60, 12, H - y - 60, R.ember[3]);
        block(ctx, px + 14, y + 96, w - 28, 6, R.ember[3]);
      });
    }
  };

  // Chains from above with hooks, and great wheels at their heads.
  const chains = count => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = (i + rng() * 0.7) * TILE / count, long = 120 + rng() * 260, r = 24 + rng() * 34;
      wrap(x, px => {
        for (let y = 0; y < long; y += 14) {
          block(ctx, px, y, 7, 10, R.ember[4]);
          block(ctx, px + 2, y + 2, 3, 6, R.night[0]);
          block(ctx, px + 2, y + 9, 3, 7, R.ember[5]);
        }
        block(ctx, px - 8, long, 22, 8, R.ember[5]);
        block(ctx, px + 8, long + 8, 6, 20, R.ember[5]);
        block(ctx, px - 4, long + 24, 14, 6, R.ember[5]);
        disc(ctx, px + 3, 40, r, R.ember[4]);
        disc(ctx, px + 3, 40, r - 8, R.ember[1]);
        for (let a = 0; a < 6; a++) for (let d = 6; d < r - 6; d += 5) {
          block(ctx, px + 1 + Math.cos(a / 6 * TAU) * d, 38 + Math.sin(a / 6 * TAU) * d, 5, 5, R.ember[4]);
        }
        disc(ctx, px + 3, 40, 8, R.rust[3]);
      });
    }
  };

  SL.scenery = SL.scenery || [];
  SL.ground = SL.ground || [];
  const look = (n, mids) => {
    SL.scenery[n] = {
      tint: ['rust', 'orange', 'ember'], sky: ['ember', 'dusk', 100 + n],
      mids: mids.map(([fn, speed], i) => ['f' + n + 'abc'[i], fn, speed])
    };
    SL.ground[n] = { plate: 'smoke', trim: 'orange', level: 0.34, basalt: true };
  };
  look(49, [[cliffs(H - 130, 330, 150), 0.15], [cliffs(H, 170, 230), 0.4]]);
  look(50, [[cliffs(H - 120, 300, 180), 0.12], [chains(7), 0.35]]);
  look(51, [[chains(9), 0.18], [cliffs(H, 200, 200), 0.38]]);
  look(52, [[cliffs(H - 140, 380, 120), 0.14], [chains(5), 0.4]]);
  look(53, [[cliffs(H - 160, 300, 240), 0.08], [smelters(4), 0.25]]);
  look(54, [[smelters(5), 0.14], [chains(6), 0.35]]);
  look(55, [[smelters(7), 0.18], [cliffs(H, 150, 260), 0.4]]);
  look(56, [[chains(11), 0.2], [smelters(3), 0.4]]);
  look(57, [[smelters(6), 0.16], [chains(8), 0.3]]);
  look(58, [[cliffs(H - 150, 260, 210), 0.06], [smelters(5), 0.2]]);

  // ---- what moves behind the field --------------------------------------------------

  function backdrop(ctx, world, time) {
    const gfx = SL.gfx;
    const at = (base, speed) => ((base - world.scrollX * speed) % 1800 + 1800) % 1800 - 260;
    // The warmth from below, breathing slowly.
    for (const [base, speed] of [[200, 0.1], [820, 0.13], [1450, 0.16]]) {
      gfx.glow(ctx, at(base, speed), H - 60, 190, R.orange[2], 0.6 + Math.sin(time / 90 + base) * 0.15);
    }
  }

  // ---- the lava -----------------------------------------------------------------------

  const TILE_W = 128, DEEP = 320;
  // One strip of lava: a lit, uneven edge, a skin of dark crust in plates, and cracks where
  // the heat shows. Two of them, a little unlike, give it life.
  function paintLava(frame) {
    const p = art.painter(TILE_W, DEEP);
    const rng = SL.createRng(71);
    const cells = [];
    for (let i = 0; i < 60; i++) cells.push([rng() * TILE_W, 8 + rng() * DEEP, i]);
    for (let y = 0; y < DEEP; y++) {
      for (let x = 0; x < TILE_W; x++) {
        // The two nearest plates of crust: the border between them is a crack.
        let near = 1e9, next = 1e9, own = 0;
        for (const [cx, cy, i] of cells) {
          const dx = Math.min(Math.abs(x - cx), TILE_W - Math.abs(x - cx)), dy = (y - cy - (frame && i % 3 === 0 ? 3 : 0)) * 1.7;
          if (Math.abs(dy) > next) continue;
          const d = Math.hypot(dx, dy);
          if (d < near) {
            next = near;
            near = d;
            own = i;
          } else if (d < next) next = d;
        }
        const edge = next - near, deep = y / DEEP;
        let color;
        if (edge < 2) color = deep < 0.3 ? R.orange[4] : R.orange[3];
        else if (edge < 4) color = R.orange[2];
        else if (edge < 6.5) color = R.red[3];
        else if ((own + frame) % 7 === 0) color = R.red[(x + y) % 5 ? 3 : 2];
        else color = deep < 0.15 ? R.red[2] : (x * 3 + y * 5 + own) % 17 < 2 ? R.rust[3] : R.rust[2 - (own % 2)];
        // Deeper down the crust closes and only the widest cracks still show.
        const wobble = y + Math.sin(x / TILE_W * TAU * 3 + frame) * 7 + ((x * 7 + y * 13) % 9);
        if (wobble > 120) color = edge < 1.5 ? R.red[3] : edge < 4 ? R.ember[6] : own % 2 ? R.ember[4] : R.ember[5];
        else if (wobble > 62) color = edge < 2 ? R.orange[2] : edge < 4 ? R.red[3] : own % 2 ? R.rust[1] : R.red[2];
        p.set(x, y, color);
      }
    }
    for (let x = 0; x < TILE_W; x++) {
      const wave = Math.round((Math.sin(x / TILE_W * TAU * 2 + frame * 2) + 1) * 1.5);
      for (let y = 0; y < wave; y++) p.img.px[y * TILE_W + x] = null;
      p.set(x, wave, R.gold[7]);
      p.set(x, wave + 1, R.gold[6]);
      p.set(x, wave + 2, R.gold[5]);
      p.set(x, wave + 3, R.orange[5]);
      p.set(x, wave + 4, R.orange[5]);
      p.set(x, wave + 5, R.orange[4]);
    }
    return p.img;
  }
  const strips = new Map();
  function strip(gfx, frame, flipped) {
    let by = strips.get(gfx);
    if (!by) strips.set(gfx, by = {});
    const key = frame + (flipped ? 'up' : '');
    if (!by[key]) by[key] = gfx.sprite(flipped ? art.flipV(paintLava(frame)) : paintLava(frame));
    return by[key];
  }

  function pool(gfx, ctx, time, side, height) {
    const h = Math.min(DEEP, Math.round(height));
    if (h <= 0) return;
    const img = strip(gfx, Math.floor(time / 32) % 2, side < 0);
    const drift = Math.floor(time / 5) % TILE_W;
    for (let x = -drift; x < C.width; x += TILE_W) {
      if (side > 0) ctx.drawImage(img, 0, 0, TILE_W, h, x, C.play.bottom - h, TILE_W, h);
      else ctx.drawImage(img, 0, DEEP - h, TILE_W, h, x, C.play.top, TILE_W, h);
    }
  }

  // The lava and, before it moves, the line on the walls that shows how far it will come.
  function lava(ctx, world, time) {
    const gfx = SL.gfx, V = SL.lava;
    for (const side of [1, -1]) {
      const s = world.lava[side < 0 ? 'ceil' : 'floor'], now = V.level(world, side);
      pool(gfx, ctx, time, side, now);
      const edge = h => (side > 0 ? C.play.bottom - h : C.play.top + h);
      if (now > 0) gfx.glow(ctx, (time * 2) % C.width, edge(now), 60, R.orange[3], 0.5);
      if (Math.abs(s.goal - s.h) < 1) continue;
      const rising = s.goal > s.h, y = edge(s.goal);
      const bright = s.wait > 0 && Math.floor(time / 10) % 2;
      for (let x = -(Math.floor(world.scrollX) % 64); x < C.width; x += 64) {
        gfx.rect(ctx, x, y - 3, 40, 7, art.BASE.outline);
        gfx.rect(ctx, x + 2, y - 1, 36, 3, rising ? (bright ? R.hull[7] : R.gold[5]) : R.smoke[5]);
        // A notch that points the way the lava will go.
        if (rising) for (let k = 0; k < 4; k++) gfx.rect(ctx, x + 14 + k * 2, y + side * (6 + k * 3), 16 - k * 4, 3, R.gold[4]);
      }
      if (!rising || !(now > 0)) continue;
      // It bubbles before it rises: hollow domes that swell and burst.
      for (let i = 0; i < 11; i++) {
        const k = (time + i * 23) % 40, r = 3 + Math.floor(k / 5), x = (i * 131 + Math.floor((time + i * 23) / 40) * 47) % C.width;
        const top = edge(now);
        gfx.rect(ctx, x - r, top - side * r - 1, r * 2, 2, R.gold[6]);
        gfx.rect(ctx, x - r - 2, top - side * r / 2 - 1, 2, r, R.orange[5]);
        gfx.rect(ctx, x + r, top - side * r / 2 - 1, 2, r, R.orange[5]);
      }
    }
  }

  // The glow of the guns: a warm sheen along the ship and heat at its nose.
  function heat(ctx, world, time) {
    const s = world.ship;
    if (!s.alive || !(world.glow > 0)) return;
    // It flickers shortly before it ends.
    if (world.glow < 60 && Math.floor(time / 5) % 2) return;
    const gfx = SL.gfx;
    gfx.glow(ctx, s.x + 24, s.y + 1, 22, R.gold[5]);
    gfx.glow(ctx, s.x, s.y, 34, R.orange[4], 0.7);
    gfx.rect(ctx, s.x + 28, s.y - 1, 9, 5, R.gold[6]);
    gfx.rect(ctx, s.x + 30, s.y, 5, 3, R.gold[7]);
    for (let i = 0; i < 3; i++) {
      const k = (time * 2 + i * 13) % 39;
      gfx.rect(ctx, s.x - 8 - k, s.y - 12 - i * 2 - k / 5, 7, 2, R.gold[4]);
    }
  }

  // ---- the figures -----------------------------------------------------------------------

  SL.actorPainters = SL.actorPainters || {};
  const flashing = t => t.e.flash > 2 && Math.floor(t.time / 3) % 2;
  const put = (t, img, dx, dy) => {
    if (flashing(t)) t.ctx.globalAlpha = 0.55;
    t.gfx.blit(t.ctx, img, t.x + dx, t.y + dy);
    t.ctx.globalAlpha = 1;
  };
  const roofAt = (world, x) => C.play.top + SL.level.ceilAt(x + world.scrollX, world.level.data);
  function chain(gfx, ctx, x, from, to) {
    const link = pic(gfx, 'link', 9, 14, p => {
      p.ellipse(4.5, 7, 4, 7, 'smoke', 0.55);
      p.ellipse(4.5, 7, 1.5, 4, 'night', 0.4, { bevel: 0 });
    });
    for (let y = from + 6; y < to; y += 11) gfx.blit(ctx, link, x, y);
  }

  const crawlerImage = (gfx, frame, flip) => pic(gfx, 'crawler' + frame + flip, 68, 42, p => {
    const y = v => (flip ? 41 - v : v);
    for (let i = 0; i < 4; i++) {
      const x = 12 + i * 13, step = (i + frame) % 2 * 4;
      p.poly([[x, y(28)], [x + 5, y(28)], [x - 2 + step, y(40)], [x - 7 + step, y(40)]], 'rust', 0.46);
    }
    p.ellipse(38, y(23), 26, 13, 'smoke', 0.34);
    for (const [x, v, r] of [[26, 16, 8], [40, 13, 10], [53, 18, 8]]) p.sphere(x, y(v), r, 'smoke', 0.42);
    for (const x of [22, 34, 47]) p.line(x, y(18), x + 6, y(29), R.orange[4]);
    p.sphere(13, y(24), 10, 'rust', 0.5);
    p.lamp(8, y(22), 'gold', true);
    p.poly([[4, y(28)], [14, y(31)], [6, y(36)]], 'gun', 0.5);
  });

  const cartImage = (gfx, rider) => pic(gfx, 'cart' + rider, 74, 68, p => {
    if (rider) {
      p.poly([[26, 32], [30, 14], [44, 14], [50, 32]], 'rust', 0.5);
      p.sphere(37, 10, 8, 'gun', 0.55);
      p.lamp(31, 9, 'gold', true);
      p.rect(14, 18, 20, 6, 'gun', 0.4);
    } else {
      for (const [x, r] of [[20, 8], [36, 11], [52, 9]]) p.sphere(x, 30, r, 'smoke', 0.38);
      p.line(30, 24, 40, 32, R.orange[5]);
    }
    p.poly([[4, 30], [70, 30], [62, 56], [12, 56]], 'rust', 0.44);
    p.rect(3, 27, 68, 7, 'gun', 0.55);
    for (const x of [24, 48]) p.rect(x, 34, 5, 22, 'gun', 0.45);
    rivets(p, [[10, 31], [37, 31], [64, 31]]);
    wear(p, 74, 56, 'rust', 5);
    for (const x of [20, 54]) {
      p.sphere(x, 59, 8, 'gun', 0.5);
      p.sphere(x, 59, 3, 'gold', 0.5);
    }
  });

  const batImage = (gfx, frame) => pic(gfx, 'ashbat' + frame, 60, 44, p => {
    const up = [4, 14, 30, 14][frame];
    p.poly([[26, 22], [40, up], [58, up + 6], [50, up + 8], [48, up + 16], [40, 26]], 'smoke', 0.38);
    p.poly([[22, 22], [30, up + 2], [42, up + 4], [34, 26]], 'rust', 0.4);
    p.ellipse(24, 25, 15, 9, 'smoke', 0.5);
    p.sphere(12, 22, 8, 'smoke', 0.55);
    p.poly([[10, 16], [8, 8], [16, 15]], 'smoke', 0.5);
    p.poly([[3, 22], [10, 21], [8, 27]], 'gold', 0.5);
    p.lamp(9, 20, 'gold', true);
    p.line(30, 28, 44, 34, R.orange[4]);
  });

  const cage = (t, kind) => {
    const { gfx, ctx, x, y, world, time } = t;
    chain(gfx, ctx, x, roofAt(world, x), y - 34);
    if (kind === 'miners') {
      put(t, pic(gfx, 'minercage', 62, 68, p => {
        p.rect(4, 8, 54, 52, 'night', 0.6);
        for (const [cx, ramp] of [[19, 'orange'], [39, 'teal']]) {
          p.poly([[cx - 9, 58], [cx - 6, 36], [cx + 6, 36], [cx + 9, 58]], ramp, 0.46);
          p.sphere(cx, 29, 7, 'rust', 0.72);
          p.ellipse(cx, 24, 8, 4, 'gold', 0.55);
          p.lamp(cx - 1, 22, 'gold');
        }
        for (let bx = 8; bx <= 54; bx += 11) p.rect(bx, 6, 3, 56, 'smoke', 0.6);
        p.rect(1, 1, 60, 10, 'rust', 0.5);
        p.rect(1, 58, 60, 9, 'rust', 0.42);
        rivets(p, [[6, 6], [31, 6], [56, 6]]);
      }), 0, 0);
    } else {
      put(t, pic(gfx, 'planchest', 62, 62, p => {
        p.rect(3, 10, 56, 48, 'gun', 0.5);
        p.poly([[3, 12], [10, 2], [52, 2], [59, 12]], 'gold', 0.46);
        for (let i = 0; i < 3; i++) {
          p.rect(9, 17 + i * 13, 44, 10, 'hull', 0.62);
          p.line(13, 22 + i * 13, 35, 22 + i * 13, R.blue[3]);
          p.sphere(46, 22 + i * 13, 3, 'gold', 0.6);
        }
        rivets(p, [[7, 14], [55, 14], [7, 54], [55, 54]]);
      }), 0, 0);
    }
    if (Math.floor(time / 20) % 2) gfx.glow(ctx, x, y - 30, 12, R.cyan[4]);
  };

  Object.assign(SL.actorPainters, {
    slagcrawler(t) {
      put(t, crawlerImage(t.gfx, Math.floor(t.e.t / 8) % 2, (t.e.side || 1) < 0), 0, 0);
    },
    coals(t) {
      const flip = (t.e.side || 1) < 0;
      put(t, pic(t.gfx, 'coals' + flip, 44, 22, p => {
        const y = v => (flip ? 21 - v : v);
        for (const [x, v, r] of [[10, 15, 6], [20, 12, 8], [32, 15, 7], [26, 16, 5]]) p.sphere(x, y(v), r, 'smoke', 0.3);
        p.line(9, y(16), 18, y(11), R.orange[4]);
        p.line(18, y(11), 26, y(17), R.orange[3]);
        p.line(26, y(17), 35, y(13), R.orange[5]);
      }), 0, flip ? 2 : -2);
    },
    minecart(t) {
      const { gfx, ctx, x, y, world } = t;
      // The rail under it, on trestles that stand still in the ground while the cart rolls.
      ctx.globalAlpha = 0.65;
      const first = Math.floor((x - 100 + world.scrollX) / 120) * 120 - world.scrollX;
      for (let px = first; px <= first + 240; px += 120) {
        const ground = C.play.bottom - SL.level.floorAt(px + world.scrollX, world.level.data);
        gfx.rect(ctx, px, y + 30, 6, ground - y - 30, R.rust[3]);
        for (let v = y + 44; v < ground - 20; v += 40) gfx.rect(ctx, px - 6, v, 18, 4, R.rust[2]);
      }
      ctx.globalAlpha = 1;
      gfx.rect(ctx, first, y + 24, 246, 8, art.BASE.outline);
      gfx.rect(ctx, first, y + 25, 246, 4, R.smoke[4]);
      put(t, cartImage(gfx, true), 0, -8);
    },
    tipped(t) {
      if (t.e.look === 'crawler') put(t, crawlerImage(t.gfx, 0, true), 0, 0);
      else {
        put(t, cartImage(t.gfx, false), Math.sin(t.e.t / 3) * 3, 0);
      }
    },
    ashbat(t) {
      put(t, batImage(t.gfx, Math.floor(t.e.t / 7) % 4), 0, 0);
    },
    minercage: t => cage(t, 'miners'),
    planchest: t => cage(t, 'plans'),
    smitharm(t) {
      const { gfx, ctx, x, y, world, e, time } = t;
      const shake = e.warning ? Math.round(Math.sin(time * 1.9) * 3) : 0;
      const roof = roofAt(world, x);
      gfx.blit(ctx, plate(gfx, 46, 20, 'gun', 0.46), x + 22, roof + 8);
      // Two bars with a joint between the roof and the head.
      const elbow = { x: x + 40 + shake, y: (roof + y) / 2 };
      for (const [a, b] of [[{ x: x + 22, y: roof + 10 }, elbow], [elbow, { x: x + shake, y: y - 20 }]]) {
        for (let k = 0; k <= 1; k += 0.08) gfx.blit(ctx, ball(gfx, 9, 'smoke', 0.42), a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k);
        gfx.blit(ctx, ball(gfx, 13, 'gold', 0.46), b.x, b.y);
      }
      put(t, pic(gfx, 'forgehammer', 82, 64, p => {
        p.rect(3, 8, 76, 40, 'smoke', 0.46);
        p.rect(10, 48, 62, 14, 'gun', 0.6);
        p.rect(3, 16, 76, 9, 'rust', 0.5);
        p.rect(30, 1, 22, 9, 'gun', 0.5);
        rivets(p, [[10, 20], [41, 20], [72, 20], [12, 40], [70, 40]]);
        p.line(16, 55, 66, 55, R.orange[5]);
        wear(p, 82, 64, 'smoke', 9);
      }), shake, 0);
      // Where it is about to strike.
      if (e.warning && Math.floor(time / 6) % 2) {
        for (let v = y + 40; v < e.low + 20; v += 28) gfx.rect(ctx, x - 3, v, 6, 10, R.red[5]);
      }
    },
    anvil(t) {
      const { gfx, ctx, x, y } = t;
      gfx.rect(ctx, x - 17, y + 14, 34, C.play.bottom - y - 14, R.smoke[2]);
      put(t, pic(gfx, 'anvil', 78, 46, p => {
        p.poly([[2, 6], [20, 4], [74, 4], [74, 16], [56, 18], [54, 30], [66, 34], [66, 44], [14, 44], [14, 34], [26, 30], [24, 18], [14, 16]], 'smoke', 0.48);
        p.line(20, 6, 72, 6, R.smoke[7]);
        p.rect(30, 34, 20, 6, 'gun', 0.3);
        wear(p, 78, 46, 'smoke', 3);
      }), 0, -2);
    },
    lavagate(t) {
      const { gfx, ctx, x, y, world, e, time } = t;
      const roof = roofAt(world, x);
      gfx.rect(ctx, x - 16, C.play.top, 32, Math.max(0, roof - C.play.top), R.smoke[3]);
      put(t, pic(gfx, 'lavagate', 68, 52, p => {
        p.rect(2, 2, 64, 30, 'smoke', 0.5);
        p.rect(14, 32, 40, 18, 'rust', 0.42);
        p.rect(20, 44, 28, 6, 'night', 0.5);
        rivets(p, [[8, 8], [60, 8], [8, 26], [60, 26]]);
      }), 0, 0);
      // The wheel that shuts it.
      const turn = e.warning || e.pouring ? time / 12 : 0;
      put(t, ball(gfx, 15, 'gold', 0.46), 0, -6);
      for (let i = 0; i < 4; i++) put(t, ball(gfx, 4, 'gold', 0.6), Math.cos(turn + i * TAU / 4) * 15, -6 + Math.sin(turn + i * TAU / 4) * 15);
      if (!e.warning) return;
      // Drips and a marked way down: lava is about to fall here.
      const ground = C.play.bottom - SL.level.floorAt(x + world.scrollX, world.level.data);
      for (let i = 0; i < 3; i++) {
        const k = (time * 4 + i * 60) % 180;
        gfx.rect(ctx, x - 2, y + 26 + k, 4, 11, R.orange[5]);
      }
      if (Math.floor(time / 8) % 2) for (let v = y + 40; v < ground; v += 30) {
        for (const dx of [-21, 18]) gfx.rect(ctx, x + dx, v, 3, 14, R.gold[5]);
      }
    },
    lavafall(t) {
      const { gfx, ctx, x, y, e, time } = t;
      const top = y - e.h / 2, img = strip(gfx, Math.floor(time / 8) % 2);
      for (let v = 0; v < e.h; v += 160) {
        const part = Math.min(160, e.h - v), from = 10 + (160 - (time * 6) % 160);
        ctx.drawImage(img, 30, Math.round(from), 38, Math.round(part), Math.round(x - 19), Math.round(top + v), 38, Math.round(part));
      }
      for (const dx of [-19, 16]) gfx.rect(ctx, x + dx, top, 3, e.h, R.gold[6]);
      gfx.glow(ctx, x, top + e.h - 4, 34, R.orange[4]);
    },
    tongs(t) {
      const open = t.e.mode === 'aim' ? Math.floor(t.time / 6) % 2 : 0;
      put(t, pic(t.gfx, 'tongs' + open, 62, 40, p => {
        const gap = open ? 8 : 3;
        p.poly([[2, 14 - gap], [14, 6 - gap / 2], [34, 18], [30, 23], [14, 13 - gap / 2], [8, 19 - gap]], 'smoke', 0.55);
        p.poly([[2, 26 + gap], [14, 34 + gap / 2], [34, 22], [30, 17], [14, 27 + gap / 2], [8, 21 + gap]], 'smoke', 0.4);
        p.poly([[30, 16], [58, 8], [60, 14], [34, 22]], 'rust', 0.5);
        p.poly([[30, 24], [58, 32], [60, 26], [34, 18]], 'rust', 0.38);
        p.sphere(32, 20, 7, 'gold', 0.55);
        p.lamp(31, 19, 'gold', true);
      }), 0, 0);
    },
    ladle(t) {
      const { gfx, ctx, x, y, world, time, e } = t;
      gfx.rect(ctx, x - 100, C.play.top, 200, 10, R.smoke[4]);
      for (const dx of [-52, 52]) chain(gfx, ctx, x + dx, C.play.top + 6, y - 66);
      put(t, pic(gfx, 'ladle', 186, 160, p => {
        p.poly([[6, 22], [180, 22], [160, 124], [126, 154], [60, 154], [26, 124]], 'smoke', 0.4);
        p.rect(2, 12, 182, 18, 'rust', 0.5);
        p.rect(20, 62, 146, 12, 'rust', 0.42);
        p.poly([[6, 30], [1, 58], [18, 42]], 'smoke', 0.5);
        for (const px of [52, 132]) p.sphere(px, 24, 9, 'gold', 0.5);
        for (let k = 24; k < 170; k += 20) p.sphere(k, 68, 3, 'gold', 0.6);
        p.line(112, 90, 138, 132, R.orange[3]);
        wear(p, 186, 154, 'smoke', 21);
      }), 8, -4);
      // Molten metal brimming over its lip.
      for (let dx = -78; dx <= 86; dx += 12) gfx.rect(ctx, x + dx, y - 74 + Math.round(Math.sin(time / 9 + dx) * 2), 12, 8, dx % 24 ? R.orange[4] : R.gold[5]);
      // The furnace door: the one place that takes harm.
      put(t, ball(gfx, e.bare ? 34 : 30, 'gun', 0.5), -70, 34);
      put(t, ball(gfx, e.bare ? 24 : 20, 'gold', 0.62), -70, 34);
      for (let v = -12; v <= 12; v += 8) gfx.rect(ctx, x - 88, y + 34 + v, 36, 3, R.gun[2]);
      if (e.mode === 'work') gfx.glow(ctx, x - 70, y + 34, 42, R.red[4]);
    },
    steamhammer(t) {
      const { gfx, ctx, x, y, world, time, e } = t;
      gfx.rect(ctx, x - 20, C.play.top, 40, Math.max(0, y - 100 - C.play.top), R.smoke[3]);
      put(t, pic(gfx, 'steamframe', 176, 226, p => {
        p.rect(20, 2, 136, 76, 'smoke', 0.46);
        p.rect(8, 16, 160, 14, 'rust', 0.5);
        for (const px of [20, 128]) p.poly([[px, 70], [px + 28, 70], [px + 34, 222], [px - 6, 222]], 'smoke', 0.36);
        p.rect(44, 78, 88, 12, 'gun', 0.5);
        for (let k = 26; k < 154; k += 22) p.sphere(k, 23, 3, 'gold', 0.6);
        p.rect(4, 208, 168, 16, 'rust', 0.4);
        wear(p, 176, 222, 'smoke', 31);
      }), 8, 0);
      // The head rises as a warning and comes down with the volley.
      const drop = e.slam ? -18 * e.slam : 24;
      gfx.rect(ctx, x - 4, y - 24, 24, 44 + drop, R.hull[3]);
      put(t, plate(gfx, 84, 48, 'gun', 0.5), 8, 40 + drop);
      put(t, ball(gfx, e.bare ? 34 : 30, 'gold', 0.46), -66, -44);
      put(t, ball(gfx, e.bare ? 24 : 21, 'hull', 0.72), -66, -44);
      const a = -2.3 + (1 - e.hp / e.maxHp) * 3 + Math.sin(time / 7) * 0.1;
      for (let d = 2; d < 19; d += 3) gfx.rect(ctx, x - 66 + Math.cos(a) * d - 2, y - 44 + Math.sin(a) * d - 2, 4, 4, R.red[3]);
      if (e.mode === 'work') gfx.glow(ctx, x - 66, y - 44, 42, R.red[4]);
    }
  });

  // ---- the bosses ------------------------------------------------------------------------

  const artist = (link, body, part) => gfx => ({
    draw(ctx, world, time) {
      const b = world.boss;
      body(gfx, ctx, Math.round(b.x), Math.round(b.y), time, b, world);
      SL.rig.parts(gfx, ctx, b, time, {
        link, hatch: 'rust',
        draw: (p, flash) => {
          if (flash) ctx.globalAlpha = 0.6;
          part(gfx, ctx, p, time, b);
          ctx.globalAlpha = 1;
        }
      });
      // A part that the lava or its shutter keeps shut.
      for (const p of b.parts) {
        if (p.hp > 0 && p.closed && p.phase === b.phase && !b.entering && !b.pause && !b.dying) {
          gfx.blit(ctx, pic(gfx, 'iron' + p.w + 'x' + p.h, p.w + 4, p.h + 4, q => {
            q.rect(1, 1, p.w + 2, p.h + 2, 'gun', 0.34);
            for (let y = 6; y < p.h - 6; y += 12) q.rect(6, y, p.w - 8, 8, 'smoke', 0.42);
            rivets(q, [[6, 6], [p.w - 2, 6], [6, p.h - 2], [p.w - 2, p.h - 2]]);
          }), p.x, p.y);
        }
      }
    },
    smoke: (world, effects, clock) => SL.rig.smoke(world.boss, effects, clock)
  });

  const wheel = (gfx, ctx, x, y, r, turn) => {
    gfx.blit(ctx, ball(gfx, r, 'smoke', 0.34), x, y);
    for (let i = 0; i < 8; i++) {
      const a = turn + i / 8 * TAU;
      gfx.blit(ctx, plate(gfx, 20, 20, 'rust', 0.46), x + Math.cos(a) * r, y + Math.sin(a) * r);
      for (let d = 12; d < r - 6; d += 9) gfx.blit(ctx, ball(gfx, 4, 'smoke', 0.55), x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    gfx.blit(ctx, ball(gfx, 12, 'gold', 0.5), x, y);
  };

  SL.bossArtists = SL.bossArtists || {};
  SL.bossArtists.crusher = artist('strut', (gfx, ctx, x, y, time) => {
    // A crushing mill on tracks: a hull of riveted iron, a hopper and jaws that chew.
    // It stands on two great piles that reach down through the lava.
    for (const dx of [-42, 88]) {
      gfx.rect(ctx, x + dx - 2, y + 190, 40, C.play.bottom - y - 190, art.BASE.outline);
      gfx.rect(ctx, x + dx, y + 190, 36, C.play.bottom - y - 190, R.smoke[3]);
      gfx.rect(ctx, x + dx, y + 190, 8, C.play.bottom - y - 190, R.smoke[5]);
      for (let v = y + 240; v < C.play.bottom; v += 44) gfx.blit(ctx, plate(gfx, 46, 10, 'rust', 0.42), x + dx + 18, v);
    }
    gfx.blit(ctx, pic(gfx, 'crusherbody', 250, 440, p => {
      p.poly([[50, 60], [220, 30], [246, 120], [246, 340], [200, 400], [50, 400], [20, 300], [20, 140]], 'smoke', 0.4);
      p.poly([[50, 60], [220, 30], [206, 4], [70, 24]], 'rust', 0.46);
      for (const py of [96, 210, 318]) {
        p.rect(34, py, 204, 14, 'rust', 0.48);
        for (let k = 44; k < 232; k += 22) p.sphere(k, py + 7, 3.5, 'gold', 0.6);
      }
      p.rect(96, 128, 110, 66, 'gun', 0.3, { bevel: -0.2 });
      for (let k = 102; k < 200; k += 20) p.poly([[k, 128], [k + 14, 128], [k + 7, 154]], 'hull', 0.6);
      p.rect(34, 396, 206, 36, 'gun', 0.4);
      for (let k = 54; k < 230; k += 34) p.sphere(k, 414, 15, 'smoke', 0.4);
      p.line(60, 240, 150, 300, R.orange[3]);
      wear(p, 250, 400, 'smoke', 41);
    }), x + 20, y);
    // The jaws, and the fire inside.
    const bite = Math.round(Math.abs(Math.sin(time / 26)) * 14);
    for (let k = -40; k < 40; k += 20) gfx.blit(ctx, plate(gfx, 14, 22, 'hull', 0.5), x + 22 + k, y - 42 - bite);
    gfx.glow(ctx, x + 26, y - 40, 46, R.orange[3]);
    wheel(gfx, ctx, x + 96, y + 196, 40, time / 30);
  }, (gfx, ctx, p, time) => {
    const kind = p.id.replace(/\d+$/, '');
    if (kind === 'wheel') wheel(gfx, ctx, p.x, p.y, 32, time / 16);
    else if (kind === 'pipe') {
      gfx.blit(ctx, plate(gfx, 60, 30, 'rust', 0.5), p.x, p.y);
      gfx.blit(ctx, plate(gfx, 14, 48, 'gold', 0.46), p.x - 24, p.y);
      gfx.blit(ctx, ball(gfx, 9, 'gun', 0.3), p.x - 28, p.y);
      for (let i = 0; i < 3; i++) {
        const k = (time + i * 17) % 50;
        ctx.globalAlpha = 0.3 * (1 - k / 50);
        gfx.disc(ctx, p.x - 30 - k, p.y - k / 3, 4 + k / 9, R.smoke[6]);
      }
      ctx.globalAlpha = 1;
    } else {
      gfx.blit(ctx, ball(gfx, 45, 'smoke', 0.4), p.x, p.y);
      gfx.blit(ctx, ball(gfx, 32, 'rust', 0.5), p.x, p.y);
      for (let y = -18; y <= 18; y += 12) {
        gfx.rect(ctx, p.x - 24, p.y + y - 3, 48, 6, y % 24 ? R.orange[5] : R.gold[5]);
      }
      gfx.blit(ctx, plate(gfx, 70, 10, 'gun', 0.4), p.x, p.y - 40);
    }
  });

  // Grudd himself: broad, with a great beard and a gold chain.
  const grudd = gfx => pic(gfx, 'gruddseat', 80, 92, p => {
    p.rect(44, 4, 30, 84, 'rust', 0.4);
    p.poly([[10, 90], [14, 48], [32, 40], [56, 44], [66, 90]], 'red', 0.4);
    p.sphere(34, 28, 17, 'rust', 0.74);
    p.ellipse(34, 12, 20, 7, 'gun', 0.5);
    p.poly([[16, 32], [52, 32], [46, 60], [34, 68], [20, 56]], 'smoke', 0.36);
    for (const x of [27, 40]) p.lamp(x, 25, 'gold');
    p.line(22, 21, 31, 23, R.smoke[2]);
    p.line(46, 21, 37, 23, R.smoke[2]);
    for (let x = 18; x <= 52; x += 6) p.sphere(x, 66 + Math.abs(35 - x) / -4 + 6, 3, 'gold', 0.65);
  });

  SL.bossArtists.furnace = artist('chain', (gfx, ctx, x, y, time, b) => {
    // A smelting furnace that walks: a belly of iron, a chimney stack and three great legs.
    const step = b.clock / 22;
    for (let i = 0; i < 3; i++) {
      const lift = Math.max(0, Math.sin(step + i * TAU / 3)) * 22;
      const hip = { x: x - 60 + i * 80, y: y + 150 }, foot = { x: hip.x - 20, y: C.play.bottom - 12 - lift };
      for (let k = 0; k <= 1; k += 0.08) gfx.blit(ctx, ball(gfx, 14, 'smoke', 0.38), hip.x + (foot.x - hip.x) * k, hip.y + (foot.y - hip.y) * k);
      gfx.blit(ctx, plate(gfx, 52, 18, 'gun', 0.46), foot.x - 6, foot.y);
    }
    gfx.blit(ctx, pic(gfx, 'furnacebody', 260, 500, p => {
      p.rect(44, 10, 66, 130, 'smoke', 0.42);
      for (const py of [10, 60, 110]) p.rect(38, py, 78, 12, 'rust', 0.48);
      p.poly([[40, 130], [210, 130], [250, 210], [250, 370], [210, 440], [56, 440], [18, 370], [18, 200]], 'smoke', 0.38);
      for (const py of [160, 262, 380]) {
        p.rect(24, py, 222, 16, 'rust', 0.46);
        for (let k = 36; k < 236; k += 24) p.sphere(k, py + 8, 4, 'gold', 0.6);
      }
      p.rect(96, 296, 110, 70, 'night', 0.5, { bevel: -0.2 });
      p.line(150, 190, 200, 240, R.orange[3]);
      p.line(60, 400, 120, 428, R.orange[3]);
      wear(p, 260, 440, 'smoke', 51);
    }), x + 20, y - 20);
    // The fire behind its bars.
    for (let k = 0; k < 5; k++) {
      const h = 40 + Math.round(Math.sin(time / 6 + k * 2) * 14);
      gfx.rect(ctx, x - 6 + k * 21, y + 110 - h, 14, h, k % 2 ? R.orange[4] : R.orange[5]);
    }
    for (let k = -1; k < 5; k++) gfx.rect(ctx, x + 9 + k * 21, y + 44, 6, 72, R.gun[2]);
    gfx.glow(ctx, x + 40, y + 80, 90, R.orange[3]);
  }, (gfx, ctx, p, time) => {
    const kind = p.id.replace(/\d+$/, '');
    if (kind === 'hammer') {
      gfx.blit(ctx, plate(gfx, 44, 66, 'gun', 0.5), p.x - 14, p.y);
      gfx.blit(ctx, plate(gfx, 38, 30, 'rust', 0.5), p.x + 22, p.y);
      gfx.blit(ctx, plate(gfx, 10, 66, 'gold', 0.5), p.x - 32, p.y);
    } else if (kind === 'grate') {
      gfx.blit(ctx, plate(gfx, 78, 56, 'rust', 0.4), p.x, p.y);
      for (let k = -26; k <= 26; k += 13) gfx.rect(ctx, p.x + k - 3, p.y - 20, 6, 40, Math.floor(time / 10 + k) % 2 ? R.orange[5] : R.gold[4]);
      for (const v of [-22, 20]) gfx.rect(ctx, p.x - 34, p.y + v, 68, 4, R.gun[5]);
    } else if (kind === 'chimney') {
      gfx.blit(ctx, ball(gfx, 33, 'smoke', 0.45), p.x, p.y);
      gfx.blit(ctx, ball(gfx, 22, 'gold', 0.5), p.x, p.y);
      gfx.blit(ctx, plate(gfx, 22, 22, 'rust', 0.5), p.x, p.y);
      for (let i = 0; i < 3; i++) {
        const k = (time * 2 + i * 21) % 60;
        gfx.rect(ctx, p.x - 40 - k / 2, p.y - 12 + i * 10 - k / 4, 12, 4, R.orange[3]);
      }
    } else gfx.blit(ctx, grudd(gfx), p.x, p.y);
  });

  // Paints one picture of the lava that is still missing, ahead of need.
  function warm(gfx) {
    for (const [frame, flipped] of [[0, false], [1, false], [0, true], [1, true]]) {
      const made = strips.get(gfx);
      if (made && made[frame + (flipped ? 'up' : '')]) continue;
      strip(gfx, frame, flipped);
      return;
    }
  }

  SL.cindraArt = { backdrop, lava, heat, warm };
})(globalThis.SL || (globalThis.SL = {}));

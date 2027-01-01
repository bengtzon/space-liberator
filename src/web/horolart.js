// How Horol looks: a city of brass with turning wheels, lit windows and warm dials, its
// machines with their lamps, and the figures of missions 9 and 10. Everything is made with
// the painter: several tones for each material, light from the upper left, rivets and wear.
// The background stays calm and dim, and all that matters has a dark edge.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const art = SL.art;
  const R = art.RAMPS;
  const TILE = 1920, H = C.height;
  const wrap = (x, draw) => { draw(x - TILE); draw(x); draw(x + TILE); };
  const TAU = Math.PI * 2;

  // ---- painted pieces ----------------------------------------------------------

  const { pic, rivets, wear, plate, ball } = SL.kit;
  // A toothed wheel with spokes. Four pictures carry it on by one tooth.
  const cogImage = (gfx, r, ramp, teeth, frame) => pic(gfx, 'cog' + r + ramp + teeth + 'f' + frame, r * 2 + 12, r * 2 + 12, p => {
    const m = r + 6, turn = frame / 4 * TAU / teeth;
    const at = (a, d) => [m + Math.cos(a) * d, m + Math.sin(a) * d];
    for (let i = 0; i < teeth; i++) {
      const a = turn + i / teeth * TAU, wide = Math.PI / teeth * 0.55;
      p.poly([at(a - wide * 1.4, r - 4), at(a - wide, r + 5), at(a + wide, r + 5), at(a + wide * 1.4, r - 4)], ramp, 0.46);
    }
    p.ellipse(m, m, r - 2, r - 2, ramp, 0.52);
    p.ellipse(m, m, r * 0.68, r * 0.68, 'gun', 0.2, { bevel: -0.2 });
    const spokes = r > 22 ? 5 : 3;
    for (let i = 0; i < spokes; i++) {
      const a = turn + i / spokes * TAU;
      p.poly([at(a - 0.17, r * 0.24), at(a - 0.11, r * 0.72), at(a + 0.11, r * 0.72), at(a + 0.17, r * 0.24)], ramp, 0.56);
    }
    p.sphere(m, m, Math.max(3, r * 0.27), ramp, 0.6);
    p.sphere(m, m, Math.max(1.5, r * 0.09), 'gun', 0.4);
  });
  const cogwheel = (gfx, ctx, x, y, r, turn, ramp, teeth) => {
    const step = TAU / teeth, frame = Math.floor(((turn % step) + step) % step / step * 4) % 4;
    gfx.blit(ctx, cogImage(gfx, r, ramp, teeth, frame), x, y);
  };
  // A dial: a brass ring, a face and its marks. The hands are drawn on top.
  const dialImage = (gfx, r, face, level) => pic(gfx, 'dial' + r + face + level, r * 2 + 3, r * 2 + 3, p => {
    const m = r + 1.5;
    p.sphere(m, m, r, 'gold', 0.5);
    p.ellipse(m, m, r * 0.82, r * 0.82, face, level, { bevel: -0.12, grad: 0.2 });
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, long = i % 3 ? 0.72 : 0.62;
      p.line(m + Math.cos(a) * r * long, m + Math.sin(a) * r * long, m + Math.cos(a) * r * 0.78, m + Math.sin(a) * r * 0.78, R.blue[1]);
    }
  });
  const hand = (gfx, ctx, x, y, angle, length, color) => {
    for (let d = 0; d < length; d += 3) {
      const wide = d > length - 8 ? 3 : 4;
      gfx.rect(ctx, x + Math.cos(angle) * d - 2, y + Math.sin(angle) * d - 2, wide, wide, color);
    }
  };
  const steam = (gfx, ctx, x, y, time, seed) => {
    for (let i = 0; i < 4; i++) {
      const k = (time / 2 + i * 22 + seed * 13) % 88;
      ctx.globalAlpha = 0.16 * (1 - k / 88);
      gfx.disc(ctx, x + Math.sin((k + seed) / 14) * 7, y - k, 5 + Math.round(k / 8), R.smoke[6]);
    }
    ctx.globalAlpha = 1;
  };

  // ---- the city behind ---------------------------------------------------------

  // Great dials with a warm light in them, on rings of iron.
  const dials = (count, radius) => function (ctx, rng) {
    for (let i = 0; i < count; i++) {
      const x = (i + rng() * 0.6) * TILE / count, y = 140 + rng() * 300, r = Math.round(radius * (0.6 + rng() * 0.6));
      const turn = rng() * TAU;
      const disc = (px, radiusOf, color) => {
        ctx.fillStyle = color;
        for (let dy = -radiusOf; dy <= radiusOf; dy += 4) {
          const half = Math.round(Math.sqrt(radiusOf * radiusOf - dy * dy));
          ctx.fillRect(Math.round(px - half), Math.round(y + dy), half * 2, 4);
        }
      };
      wrap(x, px => {
        disc(px, r + 10, R.ember[4]);
        disc(px, r + 4, R.rust[1]);
        disc(px, r - 4, R.ember[3]);
        disc(px, Math.round(r * 0.72), R.ember[4]);
        disc(px, Math.round(r * 0.34), R.ember[5]);
        for (let a = 0; a < 48; a++) {
          const long = a % 4 === 0 ? 14 : 5;
          ctx.fillStyle = a % 4 === 0 ? R.rust[5] : R.rust[3];
          for (let d = r - 6 - long; d < r - 6; d += 4) {
            ctx.fillRect(Math.round(px + Math.cos(a / 48 * TAU) * d), Math.round(y + Math.sin(a / 48 * TAU) * d), 4, 4);
          }
        }
        for (let a = 0; a < 12; a++) {
          ctx.fillStyle = R.rust[4];
          ctx.fillRect(Math.round(px + Math.cos(a / 12 * TAU) * (r + 7)) - 2, Math.round(y + Math.sin(a / 12 * TAU) * (r + 7)) - 2, 4, 4);
        }
        for (const [angle, length] of [[turn, 0.72], [turn * 7, 0.5]]) {
          ctx.fillStyle = R.rust[1];
          for (let d = 0; d < r * length; d += 3) ctx.fillRect(Math.round(px + Math.cos(angle) * d), Math.round(y + Math.sin(angle) * d), 6, 6);
        }
      });
    }
  };

  // Houses of the counters: stone and brass, gables, and windows that are lit warm.
  const towers = (base, height, step, tone) => function (ctx, rng) {
    for (let x = 0; x < TILE; x += step) {
      const w = Math.round(step * (0.55 + rng() * 0.35)), h = height * (0.5 + rng() * 0.5), top = Math.round(base - h);
      const fill = (dx, dy, fw, fh, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(x + dx, dy, fw, fh);
      };
      fill(0, top, w, H - top, R[tone][1]);
      fill(0, top, 6, H - top, R[tone][2]);
      fill(w - 14, top, 14, H - top, R.night[1]);
      for (let k = 0; k < w / 2; k += 6) fill(k, top - Math.round(k / 2) - 6, w - k * 2, 6, k < 8 ? R.rust[2] : R[tone][2]);
      fill(-4, top - 4, w + 8, 6, R.rust[3]);
      for (let y = top + 16; y < base - 10; y += 28) {
        fill(0, y + 18, w, 3, R[tone][2]);
        for (let k = 10; k < w - 22; k += 20) {
          const lit = rng() < 0.34;
          fill(k, y, 8, 13, lit ? R.gold[3] : R.night[2]);
          if (lit) {
            fill(k + 1, y + 1, 3, 6, R.gold[4]);
            fill(k, y + 6, 8, 2, R[tone][1]);
          }
        }
      }
    }
  };

  // Girders, pipes with flanges and great vessels: never anything that lies like a belt.
  const works = () => function (ctx, rng) {
    const fill = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    for (let x = 0; x < TILE; x += 240) {
      // A lattice post.
      fill(x, 0, 6, H, R.gun[2]);
      fill(x + 34, 0, 6, H, R.gun[1]);
      for (let y = 20; y < H; y += 40) {
        for (let d = 0; d < 28; d += 4) {
          fill(x + 6 + d, y + d, 4, 4, R.gun[1]);
          fill(x + 30 - d, y + d, 4, 4, R.gun[2]);
        }
        fill(x + 2, y, 4, 4, R.rust[3]);
      }
      // A boiler with bands, a glowing hatch and pipes up from it.
      const bx = x + 70 + rng() * 40, bh = 150 + rng() * 120, top = H - 60 - bh;
      for (const [dx, w, color] of [[0, 110, R.ember[5]], [8, 30, R.rust[2]], [14, 8, R.rust[3]], [86, 24, R.ember[4]]]) fill(bx + dx, top + 8, w, bh, color);
      fill(bx + 10, top, 90, 8, R.rust[2]);
      for (let y = top + 24; y < H - 70; y += 44) {
        fill(bx - 4, y, 118, 7, R.gun[2]);
        for (let k = 4; k < 110; k += 18) fill(bx + k, y + 2, 3, 3, R.rust[4]);
      }
      fill(bx + 40, H - 120, 30, 22, R.rust[1]);
      fill(bx + 44, H - 116, 22, 14, R.rust[4]);
      for (const k of [28, 72]) {
        fill(bx + k, 0, 12, top, R.ember[5]);
        fill(bx + k, 0, 4, top, R.rust[2]);
        for (let y = 40; y < top - 10; y += 70) fill(bx + k - 3, y, 18, 8, R.rust[2]);
      }
    }
  };

  SL.scenery = SL.scenery || [];
  const look = (n, mids) => {
    SL.scenery[n] = {
      tint: ['rust', 'orange', 'ember'], sky: ['dusk', 'ember', 100 + n],
      mids: mids.map(([fn, speed], i) => ['h' + n + 'abc'[i], fn, speed])
    };
  };
  look(39, [[dials(4, 150), 0.12], [towers(H - 60, 260, 130, 'gun'), 0.35]]);
  look(40, [[dials(3, 120), 0.1], [works(), 0.3]]);
  look(41, [[dials(7, 100), 0.18], [towers(H - 30, 200, 190, 'rust'), 0.4]]);
  look(42, [[dials(5, 130), 0.12], [works(), 0.3]]);
  look(43, [[dials(2, 280), 0.08], [towers(H - 40, 180, 240, 'gun'), 0.25]]);
  look(44, [[towers(H - 70, 380, 110, 'gun'), 0.2], [towers(H - 20, 190, 210, 'rust'), 0.45]]);
  look(45, [[dials(5, 160), 0.14], [towers(H - 30, 170, 170, 'rust'), 0.4]]);
  look(46, [[dials(9, 90), 0.2], [works(), 0.35]]);
  look(47, [[dials(3, 220), 0.1], [dials(6, 80), 0.35]]);
  look(48, [[dials(2, 320), 0.06], [dials(5, 100), 0.2]]);

  SL.ground = SL.ground || [];
  for (let n = 39; n <= 48; n++) SL.ground[n] = { plate: 'gun', trim: 'gold', level: 0.46 };

  // What moves behind the field: wheels in two layers, warm light, and in the works arms,
  // lamps and steam. All of it dim, so that shots and dangers stand out.
  function backdrop(ctx, world, time) {
    const gfx = SL.gfx;
    const at = (base, speed) => ((base - world.scrollX * speed) % 1800 + 1800) % 1800 - 260;
    const still = world.freeze > 0 ? 0 : time;
    for (const [base, y, r, speed, dir, alpha] of [[200, 130, 90, 0.16, 1, 0.3], [315, 215, 46, 0.16, -2, 0.3],
      [1050, 560, 120, 0.22, -1, 0.34], [1195, 470, 54, 0.22, 2.2, 0.34], [1560, 110, 62, 0.28, 1.4, 0.4]]) {
      ctx.globalAlpha = alpha;
      cogwheel(gfx, ctx, at(base, speed), y, r, still * dir / 160, 'rust', 14);
    }
    ctx.globalAlpha = 1;
    for (const [base, y] of [[640, 250], [1440, 380]]) {
      gfx.glow(ctx, at(base, 0.14), y, 120, R.orange[2], 0.5);
    }
    const data = world.level.data, look = data.sections[Math.max(0, world.level.section)].look;
    if (look !== 40 && look !== 42 && look !== 46) return;
    for (let i = 0; i < 3; i++) {
      // A jointed arm that reaches down, far back, and a lamp that breathes.
      const x = at(i * 600 + 380, 0.3), a = Math.sin(still / 70 + i * 2) * 0.5;
      const elbow = { x: x + Math.sin(a) * 90, y: C.play.top + 110 + Math.cos(a) * 30 };
      const tip = { x: elbow.x + Math.sin(a * 2 + 1) * 70, y: elbow.y + 90 };
      ctx.globalAlpha = 0.55;
      for (const [p, q] of [[{ x, y: C.play.top }, elbow], [elbow, tip]]) {
        for (let k = 0; k <= 1; k += 0.09) gfx.blit(ctx, ball(gfx, 8, 'rust', 0.3), p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k);
        gfx.blit(ctx, ball(gfx, 13, 'gun', 0.4), q.x, q.y);
      }
      for (const s of [-1, 1]) gfx.blit(ctx, plate(gfx, 8, 22, 'gun', 0.34), tip.x + s * 11, tip.y + 20);
      ctx.globalAlpha = 1;
      gfx.glow(ctx, x + 180, C.play.top + 60, 34, R.orange[3], 0.5 + Math.sin(time / 40 + i) * 0.2);
      gfx.disc(ctx, x + 180, C.play.top + 60, 4, R.orange[5]);
      if (still) steam(gfx, ctx, x + 90, C.play.bottom - 70, time, i);
    }
  }

  // ---- small helpers ------------------------------------------------------------

  // Where the machines on the screen have their lamps, to show what a stop clock holds.
  const held = [];

  // The lamp of a machine: dim while it runs, blue while held, blinking red before it goes.
  function lamp(gfx, ctx, world, time, x, y) {
    const T = SL.clockwork;
    if (x > 0 && x < C.width) held.push({ x, y });
    let ramp = 'gold', level = 0.45;
    if (T.starting(world)) {
      ramp = Math.floor(time / 6) % 2 ? 'red' : 'night';
      level = 0.7;
    } else if (T.frozen(world)) {
      ramp = 'cyan';
      level = 0.75;
    }
    gfx.blit(ctx, ball(gfx, 7, 'gun', 0.4), x, y);
    gfx.blit(ctx, ball(gfx, 4, ramp, level), x, y);
    if (T.frozen(world)) gfx.glow(ctx, x, y, 14, T.starting(world) ? R.red[4] : R.cyan[4]);
  }

  // ---- the machines --------------------------------------------------------------

  function machines(ctx, world, time) {
    const gfx = SL.gfx, L = SL.level, T = SL.clockwork;
    const data = world.level.data, clock = T.clock(world), scroll = world.scrollX;
    held.length = 0;
    const off = (x, w) => x - scroll > C.width + 40 || x + w - scroll < -40;
    // A tall run made of one painted piece, cut where it ends.
    const run = (img, x, top, h) => {
      for (let y = 0; y < h; y += img.height) {
        const part = Math.min(img.height, h - y);
        ctx.drawImage(img, 0, 0, img.width, part, Math.round(x), Math.round(top + y), img.width, part);
      }
    };

    for (const g of data.gates) {
      if (off(g.x, g.w)) continue;
      const x = Math.round(g.x - scroll), gap = L.gateGap(g, clock, data);
      const closing = L.gateClosing(g, clock);
      const door = pic(gfx, 'door' + g.w, g.w, 44, (p, w, h) => {
        p.rect(0, 0, w, h, 'rust', 0.42, { bevel: 0.1, grad: 0 });
        p.rect(8, 0, w - 16, h, 'gun', 0.4, { grad: 0 });
        p.rect(3, 16, w - 6, 9, 'gold', 0.46);
        rivets(p, [[8, 20], [w / 2, 20], [w - 9, 20]]);
        p.seam(14, 31, w - 15, 40, 'gun');
      }, true);
      const edge = pic(gfx, 'edge' + g.w, g.w + 6, 18, (p, w) => {
        p.rect(1, 1, w - 2, 16, 'gold', 0.48);
        for (let k = 6; k < w - 10; k += 16) p.poly([[k, 3], [k + 8, 3], [k + 2, 15], [k - 4, 15]], 'gun', 0.25);
      });
      for (const [top, h, lower] of [[gap.ceiling, gap.top - gap.ceiling, false], [gap.bottom, gap.floor - gap.bottom, true]]) {
        if (h > 0) {
          gfx.rect(ctx, x - 1, top, g.w + 2, h, art.BASE.outline);
          run(door, x, top, h);
          ctx.drawImage(edge, x - 3, Math.round(lower ? top - 1 : top + h - 17));
        }
        lamp(gfx, ctx, world, time, x + g.w / 2, lower ? gap.bottom + 26 : gap.top - 26);
      }
      // A door about to close says so.
      if (!world.freeze && closing > 0 && closing < 1 && Math.floor(time / 6) % 2) gfx.glow(ctx, x + g.w / 2, gap.top, 22, R.red[4]);
    }

    for (const k of data.crates) {
      if (off(k.x, k.w)) continue;
      const x = k.x - scroll + k.w / 2, y = L.cratePlace(k, clock);
      // The toothed rail it climbs, bolted to the roof and to the ground.
      const rail = pic(gfx, 'rail', 14, 18, p => {
        p.rect(3, 0, 8, 18, 'gun', 0.4, { grad: 0 });
        p.rect(0, 5, 14, 6, 'gun', 0.55);
      }, true);
      const roof = C.play.top + L.ceilAt(k.x + k.w / 2, data), ground = C.play.bottom - L.floorAt(k.x + k.w / 2, data);
      run(rail, x - 7, roof, ground - roof);
      for (const at of [roof + 5, ground - 5]) gfx.blit(ctx, plate(gfx, 40, 10, 'gun', 0.4), x, at);
      cogwheel(gfx, ctx, x, y, 29, clock / 26, 'gold', 10);
      lamp(gfx, ctx, world, time, x, y);
    }

    for (const p of data.presses) {
      if (off(p.x, p.w)) continue;
      const box = T.pressBox(data, p, clock);
      const striking = T.striking(world, p);
      const shake = striking ? Math.round(Math.sin(time * 1.9) * 3) : 0;
      const x = Math.round(p.x - scroll) + shake;
      const h = box.bottom - box.top, head = p.side > 0 ? box.top : box.bottom - 24;
      const shaft = pic(gfx, 'shaft' + p.w, p.w - 44, 30, (q, w) => {
        q.rect(0, 0, w, 30, 'gun', 0.42, { bevel: 0.1, grad: 0 });
        q.rect(4, 0, 6, 30, 'hull', 0.6, { bevel: 0, grad: 0 });
        q.rect(w - 8, 0, 4, 30, 'gun', 0.2, { bevel: 0, grad: 0 });
        q.rect(0, 24, w, 6, 'rust', 0.5);
      }, true);
      // The socket it slams out of reaches on into the ground or the roof.
      const base = p.side > 0 ? box.bottom : box.top;
      const deep = p.side > 0 ? C.play.bottom - base : base - C.play.top;
      if (deep > 0) {
        gfx.rect(ctx, x + 12, p.side > 0 ? base : C.play.top, p.w - 24, deep, art.BASE.outline);
        run(shaft, x + 22, p.side > 0 ? base : C.play.top, deep);
        gfx.blit(ctx, plate(gfx, p.w - 16, 10, 'gun', 0.42), x + p.w / 2, base);
      }
      // With no roof above, it hangs from a beam of its own.
      if (p.side < 0 && deep <= 0) gfx.blit(ctx, plate(gfx, p.w + 44, 14, 'gun', 0.46), x + p.w / 2, C.play.top + 7);
      gfx.rect(ctx, x + 20, box.top, p.w - 40, h, art.BASE.outline);
      run(shaft, x + 22, box.top, h);
      const hammer = pic(gfx, 'hammer' + p.w + p.side, p.w + 2, 26, (q, w) => {
        q.rect(1, 1, w - 2, 24, 'rust', 0.5);
        const y = p.side > 0 ? 2 : 17;
        q.rect(3, y, w - 6, 7, 'gold', 0.55);
        for (let i = 8; i < w - 12; i += 16) q.poly([[i, y], [i + 7, y], [i + 3, y + 7], [i - 4, y + 7]], 'gun', 0.2);
        rivets(q, [[8, p.side > 0 ? 18 : 8], [w - 9, p.side > 0 ? 18 : 8]]);
        wear(q, w, 26, 'rust', 7);
      });
      ctx.drawImage(hammer, x - 1, Math.round(head - 1));
      lamp(gfx, ctx, world, time, x + p.w / 2, head + 13);
      // The way it is about to go.
      if (striking && Math.floor(time / 6) % 2) {
        const base = p.side > 0 ? box.bottom : box.top;
        for (let d = h + 14; d < p.reach; d += 28) gfx.rect(ctx, x + p.w / 2 - 3, base - p.side * d - 5, 6, 10, R.red[5]);
      }
    }

    for (const b of data.belts) {
      if (off(b.x - 30, b.w + 60)) continue;
      const x = b.x - scroll, under = b.y + T.PARCEL.h / 2;
      // Rollers that turn, the frame that holds them and the leather that runs over them.
      const turn = clock * b.speed / 9;
      // It hangs from girders that are bolted to the roof, a little dim behind the field.
      ctx.globalAlpha = 0.85;
      for (const at of [10, b.w / 2, b.w - 10]) {
        const roof = C.play.top + L.ceilAt(b.x + at, data), long = under - roof;
        gfx.rect(ctx, x + at - 6, roof, 12, long, art.BASE.outline);
        gfx.rect(ctx, x + at - 5, roof, 3, long, R.gun[4]);
        gfx.rect(ctx, x + at + 2, roof, 3, long, R.gun[3]);
        for (let y = roof + 18; y < under - 10; y += 48) gfx.rect(ctx, x + at - 2, y, 4, 4, R.gun[4]);
        gfx.blit(ctx, plate(gfx, 34, 10, 'gun', 0.46), x + at, roof + 5);
      }
      ctx.globalAlpha = 1;
      gfx.rect(ctx, x - 2, under, b.w + 4, 30, art.BASE.outline);
      gfx.rect(ctx, x, under + 9, b.w, 14, R.gun[2]);
      for (let i = 16; i < b.w; i += 36) cogwheel(gfx, ctx, x + i, under + 15, 9, turn, 'gold', 7);
      gfx.rect(ctx, x, under + 1, b.w, 7, R.rust[3]);
      gfx.rect(ctx, x, under + 1, b.w, 2, R.rust[6]);
      for (let i = 0; i < b.w; i += 20) gfx.rect(ctx, x + i + 17 - ((clock * b.speed) % 20 + 20) % 20, under + 3, 3, 5, R.rust[1]);
      gfx.rect(ctx, x, under + 24, b.w, 4, R.gun[5]);
      lamp(gfx, ctx, world, time, x, under + 15);
      lamp(gfx, ctx, world, time, x + b.w, under + 15);
      for (const p of T.parcels(b, clock)) {
        const w = Math.round(p.right - p.left), h = Math.round(p.bottom - p.top);
        const parcel = pic(gfx, 'pack' + w + 'x' + h, w + 2, h + 2, q => {
          q.rect(1, 1, w, h, 'orange', 0.36);
          q.rect(1, 1, w, 8, 'orange', 0.48);
          q.rect(w / 2 - 3, 1, 7, h, 'gold', 0.55);
          q.rect(1, h / 2 - 2, w, 6, 'gold', 0.5);
          q.sphere(w / 2 + 1, h / 2 + 1, 4, 'red', 0.55);
          q.rect(6, h - 14, 13, 9, 'hull', 0.7);
          q.line(8, h - 11, 16, h - 11, R.gun[2]);
          q.line(8, h - 8, 13, h - 8, R.gun[2]);
          wear(q, w + 2, h + 2, 'orange', 3);
        });
        ctx.drawImage(parcel, Math.round(p.left - scroll) - 1, Math.round(p.top) - 1);
      }
    }

    for (const p of data.swings) {
      if (off(p.x - p.len, p.len * 2)) continue;
      const w = T.bob(data, p, clock);
      const px = p.x - scroll, bx = w.x - scroll;
      for (let i = 0; i <= 1; i += 0.05) gfx.blit(ctx, ball(gfx, 4, 'gun', 0.5), px + (bx - px) * i, w.top + (w.y - w.top) * i);
      gfx.blit(ctx, ball(gfx, 10, 'gun', 0.55), px, w.top + 4);
      gfx.blit(ctx, ball(gfx, 32, 'gold', 0.5), bx, w.y);
      cogwheel(gfx, ctx, bx, w.y, 13, clock / 20, 'rust', 8);
      lamp(gfx, ctx, world, time, bx, w.y + 20);
    }
  }

  const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001',
    '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
  function digit(gfx, ctx, n, x, y, color) {
    gfx.rect(ctx, x - 3, y - 3, 21, 31, art.BASE.outline);
    for (let i = 0; i < 15; i++) if (DIGITS[n][i] === '1') gfx.rect(ctx, x + (i % 3) * 5, y + Math.floor(i / 3) * 5, 5, 5, color);
  }

  // From each stop clock a line runs to what it can hold: faint while time runs, and alive
  // while it stands, with a pause mark on every machine that is held.
  function links(gfx, ctx, world, time) {
    const frozen = world.freeze > 0, soon = frozen && SL.clockwork.starting(world);
    for (const e of world.enemies) {
      if (e.type !== 'clockwork' || e.dead || e.x < 0 || e.x > C.width || frozen && !e.holding) continue;
      for (const m of held) {
        const d = Math.hypot(m.x - e.x, m.y - e.y), step = frozen ? 16 : 30;
        for (let k = frozen ? 46 + time % step : 46; k < d - 10; k += step) {
          const x = e.x + (m.x - e.x) * k / d, y = e.y + (m.y - e.y) * k / d;
          if (frozen) gfx.rect(ctx, x - 2, y - 2, 4, 4, soon && Math.floor(time / 6) % 2 ? R.red[5] : R.cyan[5]);
          else gfx.rect(ctx, x - 1, y - 1, 3, 3, R.gold[2]);
        }
      }
      // The seconds left, under the clock itself.
      if (frozen) digit(gfx, ctx, Math.min(9, Math.ceil(world.freeze / 60)), e.x - 7, e.y + (e.y > C.height / 2 ? -76 : 52), soon ? R.red[6] : R.cyan[7]);
    }
    if (!frozen) return;
    for (const m of held) {
      for (const dx of [-8, 3]) {
        gfx.rect(ctx, m.x + dx - 2, m.y - 30, 9, 18, art.BASE.outline);
        gfx.rect(ctx, m.x + dx, m.y - 28, 5, 14, R.cyan[7]);
      }
    }
  }

  // The seconds that are left, where they are always seen.
  function stopped(ctx, world, time) {
    links(SL.gfx, ctx, world, time);
    if (!(world.freeze > 0)) return;
    const gfx = SL.gfx, T = SL.clockwork;
    const w = 420, x = (C.width - w) / 2, y = C.play.bottom - 26;
    const soon = T.starting(world);
    gfx.rect(ctx, x - 2, y - 2, w + 4, 14, art.BASE.outline);
    gfx.rect(ctx, x, y, w, 10, R.night[2]);
    gfx.rect(ctx, x, y, w * world.freeze / T.FREEZE, 10, soon && Math.floor(time / 6) % 2 ? R.red[6] : soon ? R.red[4] : R.cyan[5]);
  }

  // A dark ring behind a thing to be picked up, so that gold shows against brass.
  const behind = (gfx, ctx, item) => gfx.disc(ctx, item.x, item.y, 22, R.night[0]);

  // ---- the figures -----------------------------------------------------------------

  SL.actorPainters = SL.actorPainters || {};
  const flashing = t => t.e.flash > 2 && Math.floor(t.time / 3) % 2;
  // Lays down a painted piece at a place on the figure; a hit one blinks.
  const put = (t, img, dx, dy) => {
    if (flashing(t)) t.ctx.globalAlpha = 0.55;
    t.gfx.blit(t.ctx, img, t.x + dx, t.y + dy);
    t.ctx.globalAlpha = 1;
  };
  const box = (t, dx, dy, w, h, ramp, level) => put(t, plate(t.gfx, w, h, ramp, level), dx + w / 2, dy + h / 2);
  const orb = (t, dx, dy, r, ramp, level) => put(t, ball(t.gfx, r, ramp, level), dx, dy);
  // A counter or a cabinet: a case on a post, with brass wheels or drawers full of minutes.
  const caged = (t, ramp, drawers) => {
    box(t, -5, 26, 10, 14, 'gun');
    box(t, -26, -28, 52, 56, ramp, 0.42);
    put(t, plate(t.gfx, 56, 9, 'gold'), 0, -30);
    if (drawers) {
      for (let i = 0; i < 3; i++) {
        box(t, -19, -20 + i * 15, 38, 13, 'hull', 0.55);
        orb(t, 0, -13 + i * 15, 3, 'gold');
      }
      return;
    }
    box(t, -20, -21, 40, 24, 'night', 0.5);
    for (let i = 0; i < 3; i++) {
      const roll = Math.floor(t.time / 20 + i * 1.7) % 3;
      box(t, -16 + i * 11, -18 + roll * 2, 10, 16, 'hull', 0.72);
      t.gfx.rect(t.ctx, t.x - 13 + i * 11, t.y - 12 + roll * 4, 4, 2, R.night[1]);
    }
    box(t, -16, 8, 32, 14, 'gun', 0.4);
    orb(t, -8, 15, 3, 'red', 0.6);
    orb(t, 8, 15, 3, 'green', 0.6);
  };

  Object.assign(SL.actorPainters, {
    // The clockwork: always a pale blue-white face in brass, and unlike anything else.
    clockwork(t) {
      const e = t.e, world = t.world, T = SL.clockwork;
      const ready = !(world.freeze > 0) && !(e.rest > 0);
      // Resting: a ring fills up until it can be used again.
      for (let i = 0; e.rest > 0 && i < 24 * (1 - e.rest / e.restFor); i++) {
        const a = -Math.PI / 2 + i / 24 * TAU;
        t.gfx.rect(t.ctx, t.x + Math.cos(a) * 43 - 2, t.y + Math.sin(a) * 43 - 2, 5, 5, R.smoke[5]);
      }
      for (let y = t.y + 36; y < C.play.bottom; y += 18) t.gfx.blit(t.ctx, plate(t.gfx, 10, 18, 'gun'), t.x, y);
      if (ready) t.gfx.glow(t.ctx, t.x, t.y, 44 + Math.sin(t.time / 9) * 6, R.cyan[3]);
      cogwheel(t.gfx, t.ctx, t.x, t.y, 31, ready ? t.time / 30 : 0, 'gold', 16);
      put(t, dialImage(t.gfx, 28, ready ? 'cyan' : 'gun', ready ? 0.9 : 0.4), 0, 0);
      hand(t.gfx, t.ctx, t.x, t.y, ready ? t.time / 12 : -Math.PI / 2, 19, R.blue[3]);
      hand(t.gfx, t.ctx, t.x, t.y, ready ? t.time / 140 : 0, 12, R.blue[2]);
      orb(t, 0, 0, 4, 'gold');
      // While it holds the machines, a ring counts down around it.
      if (e.holding && world.freeze > 0) {
        const soon = T.starting(world);
        const left = Math.ceil(world.freeze / T.FREEZE * 36);
        for (let i = 0; i < left; i++) {
          const a = -Math.PI / 2 + i / 36 * TAU;
          t.gfx.rect(t.ctx, t.x + Math.cos(a) * 43 - 3, t.y + Math.sin(a) * 43 - 3, 6, 6,
            soon && Math.floor(t.time / 6) % 2 ? R.red[6] : R.cyan[6]);
        }
      }
    },
    cog(t) {
      if (flashing(t)) t.ctx.globalAlpha = 0.55;
      cogwheel(t.gfx, t.ctx, t.x, t.y, 20, -t.e.t / 7, 'orange', 8);
      t.ctx.globalAlpha = 1;
    },
    stamper(t) {
      const shake = t.e.shaking ? Math.round(Math.sin(t.time * 2) * 3) : 0;
      box(t, -7 + shake, -54, 14, 32, 'hull', 0.5);
      box(t, -28 + shake, -26, 56, 34, 'teal');
      put(t, dialImage(t.gfx, 11, 'hull', 0.8), shake, -9);
      hand(t.gfx, t.ctx, t.x + shake, t.y - 9, t.time / 18, 8, R.night[1]);
      box(t, -23 + shake, 8, 46, 14, 'rust');
      box(t, -26 + shake, 20, 52, 11, 'red', 0.4);
      t.gfx.rect(t.ctx, t.x - 24 + shake, t.y - 22, 6, 6, t.e.shaking ? R.red[6] : R.gold[6]);
    },
    courier(t) {
      const flap = Math.floor(t.time / 4) % 2 * 5;
      box(t, -8, -19 + flap, 26, 7, 'steel', 0.6);
      orb(t, -2, 0, 13, 'hull', 0.6);
      box(t, -4, -9, 24, 18, 'hull', 0.55);
      orb(t, -11, -2, 5, 'cyan', 0.75);
      box(t, 18, -5, 8, 10, 'red');
      if (!t.e.dropped) {
        box(t, -8, 13, 18, 15, 'orange', 0.42);
        t.gfx.rect(t.ctx, t.x, t.y + 13, 3, 15, R.gold[5]);
      }
    },
    parcel(t) {
      box(t, -16, -14, 32, 28, t.e.t > 40 && Math.floor(t.time / 5) % 2 ? 'red' : 'orange', 0.42);
      t.gfx.rect(t.ctx, t.x - 3, t.y - 13, 5, 26, R.hull[6]);
      t.gfx.rect(t.ctx, t.x - 15, t.y - 2, 30, 4, R.hull[5]);
    },
    winder(t) {
      const turn = Math.floor(t.time / (t.e.winding ? 3 : 10)) % 2;
      box(t, -20, -5, 32, 10, 'violet');
      cogwheel(t.gfx, t.ctx, t.x + 14, t.y, 11, t.time / (t.e.winding ? 4 : 14), 'violet', 8);
      orb(t, 14, 0, 4, 'gold');
      orb(t, -20, -10 + turn * 7, 8, 'violet', 0.6);
      orb(t, -20, 10 - turn * 7, 8, 'violet', 0.45);
      if (t.e.winding) t.gfx.glow(t.ctx, t.x, t.y, 26, R.violet[4]);
    },
    auditor(t) {
      // A clerk in a long coat, with a ledger.
      put(t, pic(t.gfx, 'coat', 46, 58, p => {
        p.poly([[13, 2], [33, 2], [44, 54], [2, 54]], 'olive', 0.48);
        p.poly([[20, 2], [26, 2], [23, 18]], 'hull', 0.7);
        p.line(23, 18, 23, 54, R.olive[1]);
        rivets(p, [[19, 26], [19, 36], [19, 46]]);
        p.seam(8, 40, 16, 40, 'olive');
      }), 0, 2);
      orb(t, 0, -30, 12, 'hull', 0.55);
      box(t, -12, -46, 24, 9, 'gun');
      box(t, -16, -39, 32, 4, 'gun');
      orb(t, -6, -31, 4, 'cyan', 0.7);
      orb(t, 5, -31, 4, 'cyan', 0.7);
      box(t, -28, -5, 26, 20, 'hull', 0.68);
      for (let i = 0; i < 3; i++) t.gfx.rect(t.ctx, t.x - 23, t.y + i * 5, 16, 2, R.night[2]);
      // The ring that keeps shots off while time runs.
      if (!t.e.ringed) return;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU + t.time / 30;
        t.gfx.rect(t.ctx, t.x + Math.cos(a) * 40 - 3, t.y + Math.sin(a) * 40 - 3, 6, 6, R.teal[6]);
      }
    },
    counter(t) { caged(t, 'teal', false); },
    cabinet(t) { caged(t, 'olive', true); },
    timeclock(t) {
      box(t, -74, -104, 148, 208, 'rust', 0.42);
      box(t, -80, -116, 160, 16, 'gold');
      box(t, -80, 100, 160, 14, 'gold', 0.4);
      box(t, -62, -90, 124, 12, 'gun');
      cogwheel(t.gfx, t.ctx, t.x + 40, t.y - 46, 24, t.time / 50, 'gold', 10);
      put(t, dialImage(t.gfx, 40, 'hull', 0.78), -30, -40);
      hand(t.gfx, t.ctx, t.x - 30, t.y - 40, t.time / 25, 27, R.night[1]);
      hand(t.gfx, t.ctx, t.x - 30, t.y - 40, t.time / 300, 18, R.night[1]);
      // The card hatch swings open before it throws.
      const beat = t.e.bare ? 150 : 118;
      const open = t.e.mode === 'work' && (t.e.t % beat >= beat - 44 || t.e.t % beat < 12);
      box(t, -70, open ? 32 : 40, 90, open ? 28 : 12, 'night', 0.5);
      if (open) for (let i = 0; i < 3; i++) box(t, -60 + i * 24, 40, 16, 12, 'hull', 0.75);
      for (let i = 0; i < 3; i++) {
        box(t, 20, 4 + i * 30, 42, 24, 'gun');
        box(t, 26, 10 + i * 30, 30, 8, 'hull', 0.6);
      }
      t.mark(t.ctx, t.x - 30, t.y - 40, 44, t.time, R.gold[4]);
      t.wear(t.ctx, t.e, t.time, [[20, -60], [-40, 60], [40, 40]]);
    },
    warden(t) {
      box(t, -60, -44, 120, 88, 'gun', 0.5);
      box(t, -48, -60, 62, 18, 'rust');
      box(t, -52, 42, 96, 14, 'rust', 0.38);
      orb(t, -36, 0, 22, 'gold');
      orb(t, -36, 0, 10, 'red', 0.55);
      for (let i = 0; i < 3; i++) box(t, 4 + i * 19, -32, 13, 64, 'gold', 0.42);
      cogwheel(t.gfx, t.ctx, t.x + 56, t.y - 44, 18, t.time / 30, 'rust', 9);
      t.wear(t.ctx, t.e, t.time, [[20, -30], [40, 20], [-20, 30]]);
    },
    weight(t) {
      const boss = t.world.enemies.find(o => o.id === t.e.carrier);
      if (boss) {
        for (let i = 0; i < 1; i += 0.07) {
          t.gfx.blit(t.ctx, ball(t.gfx, 4, 'gun', 0.55), boss.x - 60 + (t.x - boss.x + 60) * i, boss.y + (t.y - boss.y) * i);
        }
      }
      orb(t, 0, 0, 35, 'gold', 0.46);
      box(t, -36, -5, 72, 11, 'rust');
      lamp(t.gfx, t.ctx, t.world, t.time, t.x, t.y + 18);
    }
  });

  // ---- the bosses ---------------------------------------------------------------------

  const artist = (body, part) => gfx => ({
    draw(ctx, world, time) {
      const b = world.boss;
      body(gfx, ctx, Math.round(b.x), Math.round(b.y), time, b, world);
      SL.rig.parts(gfx, ctx, b, time, {
        link: 'brass', hatch: 'rust',
        draw: (p, flash) => {
          if (flash) ctx.globalAlpha = 0.6;
          part(gfx, ctx, p, time, b);
          ctx.globalAlpha = 1;
        }
      });
    },
    smoke: (world, effects, clock) => SL.rig.smoke(world.boss, effects, clock)
  });
  // A part that is covered: a shutter of brass slats.
  const shut = (gfx, ctx, p) => gfx.blit(ctx, pic(gfx, 'shut' + p.w + 'x' + p.h, p.w + 2, p.h + 2, q => {
    q.rect(1, 1, p.w, p.h, 'gun', 0.34);
    for (let y = 5; y < p.h - 8; y += 11) q.rect(5, y, p.w - 8, 8, 'rust', 0.42);
    rivets(q, [[5, 5], [p.w - 3, 5], [5, p.h - 3], [p.w - 3, p.h - 3]]);
  }), p.x, p.y);
  const piece = (gfx, ctx, w, h, ramp, level, x, y) => gfx.blit(ctx, plate(gfx, w, h, ramp, level), x, y);

  SL.bossArtists = SL.bossArtists || {};
  SL.bossArtists.abacus = artist((gfx, ctx, x, y, time) => {
    // A great counting frame of dark wood and brass, its beads sliding on their rods.
    const frame = pic(gfx, 'abacusframe', 230, 560, (p, w, h) => {
      p.rect(4, 26, w - 8, h - 52, 'ember', 0.34, { bevel: 0.1 });
      for (let k = 40; k <= h - 40; k += 80) {
        p.rect(30, k - 3, w - 60, 7, 'hull', 0.45);
        p.rect(24, k + 22, w - 48, 30, 'rust', 0.22, { bevel: -0.15 });
      }
      for (const px of [6, w - 34]) {
        p.rect(px, 14, 28, h - 28, 'rust', 0.46);
        p.line(px + 9, 30, px + 9, h - 30, R.rust[2]);
        p.line(px + 18, 30, px + 18, h - 30, R.rust[6]);
        for (let k = 40; k <= h - 40; k += 80) {
          p.rect(px - 3, k - 12, 34, 24, 'gold', 0.46);
          rivets(p, [[px + 4, k], [px + 24, k]]);
        }
      }
      for (const py of [4, h - 30]) {
        p.rect(2, py, w - 4, 26, 'gold', 0.42);
        for (let k = 20; k < w - 20; k += 24) p.sphere(k, py + 13, 5, 'gold', 0.6);
      }
      wear(p, w, h, 'rust', 11);
    });
    gfx.blit(ctx, frame, x + 15, y);
    for (let k = -240, row = 0; k <= 240; k += 80, row++) {
      const slide = Math.sin(time / 55 + row * 1.9) * 14;
      for (let i = 0; i < 4; i++) {
        gfx.blit(ctx, ball(gfx, 12, i % 2 ? 'gold' : 'teal', 0.46), x - 34 + i * 25 + (row & 1) * 28 + slide, y + k);
      }
    }
    cogwheel(gfx, ctx, x + 100, y - 250, 30, time / 60, 'gold', 12);
    cogwheel(gfx, ctx, x + 100, y + 250, 30, -time / 60, 'gold', 12);
  }, (gfx, ctx, p, time) => {
    const kind = p.id.replace(/\d+$/, '');
    if (kind === 'rail') {
      piece(gfx, ctx, 100, 10, 'hull', 0.5, p.x, p.y);
      for (const s of [-1, 1]) piece(gfx, ctx, 8, 32, 'gold', 0.5, p.x + s * 50, p.y);
      for (let i = 0; i < 4; i++) gfx.blit(ctx, ball(gfx, 15, 'red', 0.55), p.x - 36 + i * 24, p.y + Math.sin(time / 9 + i) * 1.5);
    } else if (kind === 'arm') {
      piece(gfx, ctx, 58, 16, 'hull', 0.45, p.x + 22, p.y - 25);
      piece(gfx, ctx, 56, 48, 'teal', 0.46, p.x - 2, p.y + 1);
      gfx.blit(ctx, dialImage(gfx, 14, 'hull', 0.8), p.x - 2, p.y - 3);
      hand(gfx, ctx, p.x - 2, p.y - 3, time / 20, 10, R.night[1]);
      piece(gfx, ctx, 68, 17, 'red', 0.45, p.x - 2, p.y + 23);
    } else if (p.closed) shut(gfx, ctx, p);
    else {
      const book = pic(gfx, 'book', 88, 84, q => {
        q.rect(1, 3, 86, 78, 'red', 0.34);
        q.poly([[7, 8], [43, 14], [43, 78], [7, 72]], 'hull', 0.72);
        q.poly([[45, 14], [81, 8], [81, 72], [45, 78]], 'hull', 0.62);
        for (let k = 22; k < 66; k += 8) {
          q.line(12, k, 38, k + 4, R.gun[3]);
          q.line(50, k + 4, 76, k, R.gun[3]);
        }
        q.line(66, 8, 66, 40, R.gold[5]);
        rivets(q, [[5, 7], [83, 7], [5, 77], [83, 77]]);
      });
      gfx.blit(ctx, book, p.x, p.y);
    }
  });

  SL.bossArtists.greatclock = artist((gfx, ctx, x, y, time, b) => {
    // The great clock: rings of iron and brass, a pale face behind the works, wheels within.
    const face = pic(gfx, 'greatface', 396, 396, p => {
      const m = 198;
      p.ellipse(m, m, 196, 196, 'rust', 0.42);
      p.ellipse(m, m, 178, 178, 'gold', 0.4);
      p.ellipse(m, m, 164, 164, 'gun', 0.28, { bevel: -0.15 });
      p.ellipse(m, m, 150, 150, 'violet', 0.34, { grad: 0.4 });
      p.ellipse(m, m, 108, 108, 'gold', 0.3);
      p.ellipse(m, m, 98, 98, 'gun', 0.22, { bevel: -0.2 });
      for (let i = 0; i < 60; i++) {
        const a = i / 60 * TAU, from = i % 5 ? 140 : 122;
        p.line(m + Math.cos(a) * from, m + Math.sin(a) * from, m + Math.cos(a) * 146, m + Math.sin(a) * 146, R.gold[i % 5 ? 3 : 6]);
      }
      for (let i = 0; i < 24; i++) p.sphere(m + Math.cos(i / 24 * TAU) * 187, m + Math.sin(i / 24 * TAU) * 187, 4, 'gold', 0.6);
      wear(p, 396, 396, 'rust', 5);
    });
    gfx.blit(ctx, face, x + 40, y);
    const turn = b.frozen ? 0 : time / 40;
    cogwheel(gfx, ctx, x + 70, y - 30, 56, turn, 'gold', 16);
    cogwheel(gfx, ctx, x + 8, y + 42, 36, -turn * 1.6, 'rust', 12);
    cogwheel(gfx, ctx, x + 92, y + 64, 26, -turn * 2.2, 'orange', 10);
    hand(gfx, ctx, x + 40, y, turn / 3 - 1.2, 130, R.gold[5]);
    hand(gfx, ctx, x + 40, y, turn / 30 + 2.4, 90, R.gold[3]);
    gfx.blit(ctx, ball(gfx, 12, 'gold'), x + 40, y);
    gfx.glow(ctx, x + 40, y, 130, b.frozen ? R.cyan[2] : R.orange[2], 0.7);
    // The ring of cogs that covers the parts.
    for (let i = 0; i < 6; i++) {
      const a = turn + i / 6 * TAU;
      cogwheel(gfx, ctx, x + 40 + Math.cos(a) * 192, y + Math.sin(a) * 192, 26, -turn * 3, b.frozen ? 'cyan' : 'gold', 9);
    }
  }, (gfx, ctx, p, time) => {
    const kind = p.id.replace(/\d+$/, '');
    if (p.closed) shut(gfx, ctx, p);
    else if (kind === 'hand') {
      const blade = pic(gfx, 'blade', 94, 36, q => {
        q.poly([[18, 11], [66, 14], [70, 4], [93, 18], [70, 32], [66, 22], [18, 25]], 'gold', 0.55);
        q.line(24, 18, 84, 18, R.gold[2]);
        q.sphere(17, 18, 15, 'red', 0.52);
        q.sphere(17, 18, 6, 'gold', 0.6);
      });
      gfx.blit(ctx, blade, p.x, p.y);
    } else if (kind === 'spring') {
      gfx.blit(ctx, ball(gfx, 32, 'teal', 0.42), p.x, p.y);
      const coil = pic(gfx, 'coil', 54, 54, q => {
        for (let k = 0; k < 190; k++) {
          const a = k / 12, d = 3 + k * 0.12;
          q.sphere(27 + Math.cos(a) * d, 27 + Math.sin(a) * d, 2, 'gold', 0.55);
        }
      });
      gfx.blit(ctx, coil, p.x + Math.sin(time / 6) * 1.5, p.y);
    } else {
      // Quill at the desk: a tall collar, spectacles and a pen.
      piece(gfx, ctx, 76, 34, 'rust', 0.46, p.x, p.y + 22);
      piece(gfx, ctx, 84, 9, 'gold', 0.5, p.x, p.y + 3);
      const quill = pic(gfx, 'quill', 40, 52, q => {
        q.poly([[10, 26], [30, 26], [37, 50], [3, 50]], 'gun', 0.5);
        q.poly([[15, 24], [25, 24], [20, 40]], 'hull', 0.75);
        q.sphere(20, 14, 11, 'hull', 0.52);
        q.poly([[9, 10], [14, 2], [30, 4], [31, 12], [22, 8]], 'smoke', 0.5);
        q.sphere(15, 14, 4, 'cyan', 0.8);
        q.sphere(25, 14, 4, 'cyan', 0.8);
        q.line(16, 21, 24, 21, R.gun[2]);
      });
      gfx.blit(ctx, quill, p.x, p.y - 24);
      piece(gfx, ctx, 24, 6, 'hull', 0.75, p.x - 18 + Math.sin(time / 8) * 3, p.y - 3);
    }
  });

  SL.horolArt = { machines, stopped, behind, backdrop };
})(globalThis.SL || (globalThis.SL = {}));

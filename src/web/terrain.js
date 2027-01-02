// Floor, ceiling, crates, gates and falling blocks. Solid things are lit and edged with
// a bright rim, so they stand out clearly against the dark background.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const art = SL.art;
  const DEPTH = 320;

  // Looks 0-4 are the station, 6 the city, 7 the canyon, 8 the camp.
  const THEMES = [
    { plate: 'steel', trim: 'orange', level: 0.42 },
    { plate: 'steel', trim: 'gold', level: 0.45 },
    { plate: 'rust', trim: 'gold', level: 0.45 },
    { plate: 'gun', trim: 'red', level: 0.55 },
    { plate: 'violet', trim: 'red', level: 0.4 },
    { plate: 'gun', trim: 'gold', level: 0.45 },
    { plate: 'smoke', trim: 'gold', level: 0.5, city: true },
    { plate: 'rust', trim: 'orange', level: 0.48, rock: true },
    { plate: 'olive', trim: 'red', level: 0.45 }
  ];

  // One column of floor with its surface at the top.
  function column(theme, variant) {
    const p = art.painter(32, DEPTH);
    const ramp = R[theme.plate];
    p.rect(0, 0, 32, DEPTH, theme.plate, theme.level - 0.12, { bevel: 0.1, grad: 0.12 });
    // Bright lip along the surface.
    for (let x = 0; x < 32; x++) {
      p.set(x, 0, ramp[7]);
      p.set(x, 1, ramp[7]);
      p.set(x, 2, ramp[5]);
    }
    if (theme.deck) {
      // A deck of dark boards with a pale edge, hung in a net of rope.
      for (let x = 0; x < 32; x++) {
        p.set(x, 0, art.BASE.outline);
        p.set(x, 1, R.gold[7]);
        p.set(x, 2, R.gold[5]);
        p.set(x, 3, ramp[6]);
        p.set(x, 4, art.BASE.outline);
      }
      for (let y = 16; y < DEPTH; y += 14) {
        p.line(0, y, 31, y, ramp[0]);
        p.line(0, y + 1, 31, y + 1, ramp[4]);
        p.set((y * 5 + variant * 11) % 30, y - 5, R.gold[4]);
      }
      p.line((variant * 11) % 32, 5, (variant * 11) % 32, DEPTH, ramp[0]);
      p.line(0, 22, 31, 53, R.gold[3]);
      p.line(31, 22, 0, 53, R.gold[3]);
    } else if (theme.balloon) {
      // The belly of a great balloon: gores of cloth, sewn, with a banded edge.
      // Three columns side by side make one round balloon.
      for (let x = 0; x < 32; x++) {
        const u = (variant * 32 + x + 0.5) / 96, round = Math.sin(u * Math.PI);
        // It hangs lowest in the middle; towards the seams the edge draws up a little.
        const lift = Math.round((1 - Math.sqrt(round)) * 12);
        for (let y = lift; y < DEPTH; y++) {
          const light = 1 + round * 4 - Math.max(0, y - 30) / 40 + (u < 0.4 ? 0.8 : 0) + ((x + y) % 2) * 0.4;
          p.set(x, y, ramp[Math.max(0, Math.min(6, Math.round(light)))]);
        }
        p.set(x, lift, art.BASE.outline);
        p.set(x, lift + 1, art.BASE.outline);
        p.set(x, lift + 2, R.gold[6]);
        p.set(x, lift + 3, R.gold[4]);
        p.set(x, lift + 4, art.BASE.outline);
        // Gores sewn into the cloth, curving with the belly, and a rope round it.
        if ((variant * 32 + x) % 24 === 12) p.line(x, lift + 5, x, DEPTH, ramp[1]);
        p.set(x, 34 + lift, R.gold[3]);
        p.set(x, 35 + lift, ramp[0]);
      }
    } else if (theme.sand) {
      // Sandstone: a dark contour, a lit edge, then strata, stones and cracks.
      for (let x = 0; x < 32; x++) {
        p.set(x, 0, art.BASE.outline);
        p.set(x, 1, R.gold[7]);
        p.set(x, 2, R.gold[6]);
        p.set(x, 3, ramp[6]);
        p.set(x, 4, ramp[1]);
      }
      for (let y = 14; y < DEPTH; y += 19) {
        for (let x = 0; x < 32; x++) {
          const wob = Math.round(Math.sin((x + variant * 11 + y) / 32 * Math.PI * 2) * 3);
          p.set(x, y + wob, ramp[1]);
          p.set(x, y + wob + 1, ramp[4]);
        }
        p.sphere(5 + (y * 7 + variant * 13) % 22, y + 9, 3 + (y + variant) % 3, 'rust', 0.42);
      }
      p.line(7 + variant * 8, 8, 11 + variant * 6, 30, ramp[0]);
    } else if (theme.basalt) {
      // Black rock in standing columns, with a pale, sharp edge that warm light catches.
      for (let x = 0; x < 32; x++) {
        p.set(x, 0, R.hull[7]);
        p.set(x, 1, R.hull[5]);
        p.set(x, 2, R.smoke[7]);
        p.set(x, 3, R.orange[3]);
        p.set(x, 4, art.BASE.outline);
      }
      for (let i = 0; i < 3; i++) {
        const left = i * 11, top = 6 + (i * 7 + variant * 5) % 11;
        p.rect(left, top, 10, DEPTH - top, theme.plate, theme.level - 0.04 * ((i + variant) % 3), { bevel: 0.16 });
        for (let y = top + 19 + (i * 5) % 9; y < DEPTH - 4; y += 27) {
          p.line(left + 1, y, left + 8, y + 2, art.BASE.outline);
          p.line(left + 1, y + 1, left + 8, y + 3, ramp[4]);
        }
      }
      p.line(10 + variant % 2, 34, 10 + variant % 2, 52, R.rust[4]);
    } else if (theme.city) {
      // Ruined buildings: ledges, windows lit, dark or broken, cracks and bare brick.
      for (let y = 12; y < DEPTH - 16; y += 22) {
        for (let x = 4; x < 28; x += 12) {
          const roll = (x * 7 + y * 3 + variant * 11) % 13;
          p.rect(x, y, 8, 12, roll < 2 ? 'gold' : 'night', roll < 2 ? 0.7 : 0.4, { bevel: -0.15 });
          p.line(x, y + 6, x + 7, y + 6, roll < 2 ? R.gold[3] : R.night[3]);
          p.line(x - 1, y + 13, x + 8, y + 13, ramp[6]);
          if (roll === 5 || roll === 9) p.poly([[x - 1, y - 1], [x + 6, y], [x + 2, y + 5], [x, y + 3]], theme.plate, 0.34);
        }
        p.line(0, y + 16, 31, y + 16, ramp[6]);
        p.line(0, y + 17, 31, y + 17, ramp[2]);
        if ((y + variant * 7) % 66 < 22) {
          for (let k = 0; k < 4; k++) p.rect(3 + k * 7 + (k % 2), y + 17, 5, 4, 'rust', 0.4);
        }
      }
      p.line(0, 0, 0, DEPTH, ramp[1]);
      p.line(1, 0, 1, DEPTH, ramp[6]);
      p.line(9 + variant * 7, 6, 15 + variant * 4, 34, ramp[1]);
      p.line(15 + variant * 4, 34, 11 + variant * 6, 70, ramp[1]);
    } else if (theme.rock) {
      // Cliffs: uneven strata and cracks.
      for (let y = 10; y < DEPTH; y += 17) {
        for (let x = 0; x < 32; x++) {
          const wob = Math.round(Math.sin((x + variant * 13 + y) / 5) * 3);
          p.set(x, y + wob, ramp[1]);
          p.set(x, y + wob + 1, ramp[5]);
        }
        p.sphere(6 + (y * 5 + variant * 9) % 20, y + 8, 3, theme.plate, 0.6);
      }
      p.line(8 + variant * 6, 6, 12 + variant * 5, 60, ramp[0]);
    } else {
      for (let x = 0; x < 32; x++) {
        for (let y = 4; y < 10; y++) p.set(x, y, ((x + y) % 12) < 6 ? R[theme.trim][5] : R.gun[1]);
        p.set(x, 10, ramp[1]);
        p.set(x, 11, ramp[5]);
      }
      for (let y = 14; y < DEPTH - 20; y += 36) {
        p.rect(2, y, 28, 32, theme.plate, theme.level - 0.06 - y * 0.0008);
        for (const [x, dy] of [[5, 3], [25, 3], [5, 27], [25, 27]]) {
          p.set(x, y + dy, ramp[6]);
          p.set(x + 1, y + dy + 1, ramp[1]);
        }
        const kind = (variant + Math.floor(y / 36)) % 3;
        if (kind === 0) for (let k = 0; k < 4; k++) p.seam(8, y + 10 + k * 4, 23, y + 10 + k * 4, theme.plate);
        else if (kind === 1) {
          p.ellipse(16, y + 16, 7, 7, 'gun', 0.5);
          p.lamp(15, y + 15, theme.trim, true);
        } else {
          p.seam(4, y + 22, 27, y + 8, theme.plate);
          p.lamp(8, y + 8, theme.trim);
        }
      }
    }
    return p.img;
  }

  function bucket() {
    const p = art.painter(66, 54);
    for (const [x, y, r] of [[18, 13, 9], [33, 10, 11], [49, 13, 9]]) p.sphere(x, y, r, 'smoke', 0.36);
    p.line(28, 8, 36, 14, R.orange[4]);
    p.poly([[1, 14], [65, 14], [56, 52], [10, 52]], 'rust', 0.5);
    p.rect(0, 13, 66, 8, 'smoke', 0.6);
    p.rect(8, 34, 50, 6, 'gun', 0.5);
    for (const x of [8, 22, 44, 58]) p.sphere(x, 17, 2.5, 'gold', 0.62);
    for (const x of [24, 42]) p.seam(x, 22, x + (x < 33 ? 2 : -2), 50, 'rust');
    return p.outline();
  }

  function crate() {
    const p = art.painter(64, 52);
    p.rect(0, 0, 64, 52, 'olive', 0.6, { bevel: 0.35 });
    p.rect(5, 5, 54, 42, 'olive', 0.45);
    for (let x = 0; x < 64; x++) {
      for (const y of [1, 2, 3, 48, 49, 50]) p.set(x, y, ((x + y) % 12) < 6 ? R.gold[6] : R.gun[1]);
    }
    p.seam(8, 10, 55, 41, 'olive');
    p.seam(8, 41, 55, 10, 'olive');
    p.rect(24, 19, 16, 14, 'gun', 0.5);
    p.lamp(30, 25, 'orange', true);
    return p.outline();
  }

  // A gate bar with its tip at the bottom.
  function bar() {
    const p = art.painter(32, 500);
    p.rect(0, 0, 32, 500, 'gun', 0.6);
    p.rect(7, 0, 18, 486, 'steel', 0.45);
    for (let y = 8; y < 470; y += 32) {
      p.seam(1, y, 30, y, 'steel');
      p.lamp(15, y + 14, 'orange');
    }
    for (let y = 478; y < 500; y++) {
      for (let x = 0; x < 32; x++) p.set(x, y, ((x + y) % 14) < 7 ? R.gold[6] : R.gun[1]);
    }
    for (let x = 0; x < 32; x++) p.set(x, 499, R.gold[7]);
    return p.img;
  }

  // A chunk of a building, about to come down.
  function block(w, h) {
    const p = art.painter(w, h);
    p.poly([[0, 4], [8, 0], [w - 3, 2], [w, h - 8], [w - 9, h], [3, h - 3]], 'smoke', 0.6, { bevel: 0.3 });
    for (let x = 8; x < w - 12; x += 18) for (let y = 9; y < h - 14; y += 20) p.rect(x, y, 9, 11, 'night', 0.4, { bevel: -0.2 });
    p.line(w * 0.3, 2, w * 0.45, h - 6, R.smoke[1]);
    p.line(w * 0.7, 3, w * 0.62, h * 0.6, R.smoke[1]);
    for (let x = 2; x < w - 2; x++) p.set(x, h - 4, ((x >> 2) & 1) ? R.gold[5] : R.gun[1]);
    return p.outline();
  }

  // What a loose storey hangs in until it falls: by turns a broken high-rise and a crane.
  // It stands behind the field, dim, for it cannot be flown into.
  function holder(ctx, i, x, top, w, gone) {
    const rect = (px, py, pw, ph, color) => SL.gfx.rect(ctx, px, py, pw, ph, color);
    const up = C.play.top, tall = Math.max(0, top - up);
    ctx.globalAlpha = 0.8;
    if (i % 2) {
      // The jib of a crane: two chords with a lattice, and two cables down.
      rect(x - 30, up, w + 90, 5, R.gold[2]);
      rect(x - 30, up + 18, w + 90, 4, R.gold[1]);
      for (let k = -28; k < w + 56; k += 18) {
        for (let d = 0; d < 14; d += 2) rect(x + k + d, up + 5 + d, 3, 3, R.gold[1]);
      }
      for (const px of [x + 8, x + w - 12]) {
        const long = gone ? Math.round(tall * 0.55) : tall;
        rect(px, up + 20, 3, Math.max(0, long - 20), R.smoke[4]);
        if (!gone) rect(px - 4, top - 6, 11, 7, R.gold[3]);
      }
    } else {
      // The frame of a high-rise that has lost its walls: posts, floors and bent iron.
      for (const [px, long] of [[x - 8, tall + 18], [x + w + 1, tall + 6], [x + w / 2 - 3, tall - 1]]) {
        const length = gone && px === x + w / 2 - 3 ? tall * 0.6 : long;
        rect(px, up, 8, length, R.smoke[2]);
        rect(px, up, 2, length, R.smoke[3]);
        rect(px + 2, up + length, 2, 9, R.rust[3]);
      }
      for (let py = up + 6; py < top - 14; py += 34) {
        rect(x - 14, py, w + 30, 6, R.smoke[2]);
        for (let k = 4; k < w - 12; k += 22) rect(x + k, py + 12, 10, 14, R.night[2]);
      }
      // The clamps that give way.
      if (!gone) for (const px of [x - 8, x + w - 6]) rect(px, top + 2, 15, 8, R.rust[4]);
    }
    ctx.globalAlpha = 1;
  }

  // Cracks that spread while a storey shakes, and the grit that comes off it.
  function cracks(ctx, x, top, w, h, k, time) {
    for (let d = 0; d < h * Math.min(1, k * 1.4); d += 3) {
      SL.gfx.rect(ctx, x + Math.round(w * 0.22 + Math.sin(d / 5) * 4), top + d, 3, 4, art.BASE.outline);
      SL.gfx.rect(ctx, x + Math.round(w * 0.75 + Math.sin(d / 4) * 5), top + h - d, 3, 4, art.BASE.outline);
    }
    for (let n = 0; n < 6; n++) {
      const fall = (time * 3 + n * 17) % 46;
      SL.gfx.rect(ctx, x + (n * 29) % w, top + h + fall, 3, 3, R.smoke[5]);
    }
  }

  function create() {
    const cache = {};
    const lazy = (key, make) => cache[key] || (cache[key] = SL.gfx.sprite(make()));
    const themeOf = look => THEMES[look] || SL.ground[look];
    const floorImg = (look, v) => lazy('f' + look + v, () => column(themeOf(look), v));
    const ceilImg = (look, v) => lazy('c' + look + v, () => art.flipV(column(themeOf(look).roof || themeOf(look), v)));
    const box = () => lazy('crate', crate);
    const gateTop = () => lazy('gt', bar);
    const gateBottom = () => lazy('gb', () => art.flipV(bar()));
    const L = SL.level;

    return {
      // In the dark the surfaces that hurt still glimmer.
      rim(ctx, world) {
        const data = world.level.data;
        const first = Math.floor(world.scrollX / L.COLUMN);
        for (let i = first; i < first + L.SCREEN_COLUMNS; i++) {
          const x = i * L.COLUMN - Math.floor(world.scrollX);
          const f = L.floorAt(i * L.COLUMN, data), c = L.ceilAt(i * L.COLUMN, data);
          if (f) SL.gfx.rect(ctx, x, C.play.bottom - f, L.COLUMN, 3, R.teal[5]);
          if (c) SL.gfx.rect(ctx, x, C.play.top + c - 3, L.COLUMN, 3, R.teal[5]);
        }
      },
      draw(ctx, world, time) {
        const data = world.level.data;
        const theme = world.level.section;
        const scroll = world.scrollX;

        // Horol draws its own machines, with their lamps.
        const machines = data.def.machines, clock = SL.clockwork.clock(world);
        if (machines) SL.horolArt.machines(ctx, world, time);
        for (const g of machines ? [] : data.gates) {
          const x = Math.round(g.x - scroll);
          if (x > C.width || x + g.w < 0) continue;
          const gap = L.gateGap(g, clock, data);
          ctx.drawImage(gateTop(), x, Math.round(gap.top) - 500);
          ctx.drawImage(gateBottom(), x, Math.round(gap.bottom));
          const closing = L.gateClosing(g, clock);
          if (closing > 0 && closing < 1 && Math.floor(time / 6) % 2) {
            SL.gfx.glow(ctx, x + 16, gap.top - 6, 20, R.red[4]);
            SL.gfx.glow(ctx, x + 16, gap.bottom + 6, 20, R.red[4]);
          }
        }
        for (const k of machines ? [] : data.crates) {
          const x = Math.round(k.x - scroll);
          if (x > C.width || x + k.w < 0) continue;
          // The rail it rides on, dim behind the field, and the trolley that carries it.
          const at = Math.round(L.cratePlace(k, clock) - k.h / 2);
          ctx.globalAlpha = 0.6;
          SL.gfx.rect(ctx, x + Math.round(k.w / 2) - 3, C.play.top, 2, C.play.bottom - C.play.top, R.smoke[3]);
          SL.gfx.rect(ctx, x + Math.round(k.w / 2) + 2, C.play.top, 2, C.play.bottom - C.play.top, R.smoke[3]);
          ctx.globalAlpha = 1;
          SL.gfx.rect(ctx, x + Math.round(k.w / 2) - 7, at - 6, 15, 7, R.gun[5]);
          // On Cindra it is a bucket of ore that rides the chains.
          ctx.drawImage(data.def.lava ? lazy('bucket', bucket) : box(), x - 1, at - 1);
        }
        data.falls.forEach((b, i) => {
          const x = Math.round(b.x - scroll);
          if (x > C.width || x + b.w < 0) return;
          const started = world.level.falls[i];
          const age = started === undefined ? undefined : world.playTime - started;
          const y = L.fallPlace(world, b, age);
          const shaking = age !== undefined && age <= L.FALL.warn;
          const shake = shaking ? Math.round(Math.sin(time * 1.7) * 3) : 0;
          holder(ctx, i, x, Math.round(b.y - b.h / 2), b.w, age !== undefined && age > L.FALL.warn);
          if (shaking && Math.floor(time / 8) % 2) {
            // Marks the way it will fall.
            for (let py = y + b.h / 2 + 8; py < C.play.bottom - 10; py += 26) {
              SL.gfx.rect(ctx, x + b.w / 2 - 2, py, 4, 10, R.gold[5]);
            }
          }
          const top = Math.round(y - b.h / 2);
          ctx.drawImage(lazy('b' + b.w + 'x' + b.h, () => block(b.w, b.h)), x + shake - 1, top - 1);
          if (shaking) cracks(ctx, x + shake, top, b.w, b.h, age / L.FALL.warn, time);
        });
        const first = Math.floor(scroll / L.COLUMN);
        for (let i = first; i < first + L.SCREEN_COLUMNS; i++) {
          const x = i * L.COLUMN - Math.floor(scroll);
          const f = L.floorAt(i * L.COLUMN, data), c = L.ceilAt(i * L.COLUMN, data);
          if (!f && !c) continue;
          // The look follows the part the column belongs to.
          const part = Math.max(0, L.sectionAt(i * L.COLUMN - C.width, data));
          const own = part > theme ? part : part < theme - 1 ? theme : part;
          const look = data.sections[own].look;
          if (f) ctx.drawImage(floorImg(look, i % 3), x, C.play.bottom - f);
          if (c) ctx.drawImage(ceilImg(look, (i + 1) % 3), x, C.play.top + c - DEPTH);
        }
      }
    };
  }

  const themeOf = look => THEMES[look] || SL.ground[look];
  SL.terrain = { create, themeOf, column: (look, variant) => column(themeOf(look), variant) };
})(globalThis.SL || (globalThis.SL = {}));

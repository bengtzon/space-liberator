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
    if (theme.sand) {
      // Soft ripples in pale sand.
      for (let y = 12; y < DEPTH; y += 19) {
        for (let x = 0; x < 32; x++) {
          const wob = Math.round(Math.sin((x + variant * 11 + y) / 32 * Math.PI * 2) * 3);
          p.set(x, y + wob, ramp[4]);
          p.set(x, y + wob + 1, ramp[7]);
        }
        p.set(4 + (y * 7 + variant * 13) % 24, y + 9, R[theme.trim][5]);
      }
    } else if (theme.city) {
      // Buildings: rows of windows, some still lit.
      for (let y = 12; y < DEPTH - 16; y += 22) {
        for (let x = 4; x < 28; x += 12) {
          const lit = (x * 7 + y * 3 + variant * 11) % 13 < 2;
          p.rect(x, y, 8, 12, lit ? 'gold' : 'night', lit ? 0.7 : 0.4, { bevel: -0.15 });
        }
        p.line(0, y + 16, 31, y + 16, ramp[6]);
      }
      p.line(0, 0, 0, DEPTH, ramp[1]);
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

  function create() {
    const cache = {};
    const lazy = (key, make) => cache[key] || (cache[key] = SL.gfx.sprite(make()));
    const themeOf = look => THEMES[look] || SL.ground[look];
    const floorImg = (look, v) => lazy('f' + look + v, () => column(themeOf(look), v));
    const ceilImg = (look, v) => lazy('c' + look + v, () => art.flipV(column(themeOf(look), v)));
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
          ctx.drawImage(box(), x - 1, Math.round(L.cratePlace(k, clock) - k.h / 2) - 1);
        }
        data.falls.forEach((b, i) => {
          const x = Math.round(b.x - scroll);
          if (x > C.width || x + b.w < 0) return;
          const started = world.level.falls[i];
          const age = started === undefined ? undefined : world.playTime - started;
          const y = L.fallPlace(world, b, age);
          const shaking = age !== undefined && age <= L.FALL.warn;
          const shake = shaking ? Math.round(Math.sin(time * 1.7) * 3) : 0;
          if (shaking && Math.floor(time / 8) % 2) {
            // Marks the way it will fall.
            for (let py = y + b.h / 2 + 8; py < C.play.bottom - 10; py += 26) {
              SL.gfx.rect(ctx, x + b.w / 2 - 2, py, 4, 10, R.gold[5]);
            }
          }
          ctx.drawImage(lazy('b' + b.w + 'x' + b.h, () => block(b.w, b.h)), x + shake - 1, Math.round(y - b.h / 2) - 1);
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

  SL.terrain = { create };
})(globalThis.SL || (globalThis.SL = {}));

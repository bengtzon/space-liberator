// Floor, ceiling, crates and gates. Solid things are lit and edged with a bright rim,
// so they stand out clearly against the dark background.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const art = SL.art;

  const THEMES = [
    { plate: 'steel', trim: 'orange', level: 0.42 },
    { plate: 'steel', trim: 'gold', level: 0.45 },
    { plate: 'rust', trim: 'gold', level: 0.45 },
    { plate: 'gun', trim: 'red', level: 0.55 },
    { plate: 'violet', trim: 'red', level: 0.4 }
  ];
  const DEPTH = 220;

  // One column of floor with its surface at the top.
  function column(theme, variant) {
    const p = art.painter(32, DEPTH);
    const ramp = R[theme.plate];
    p.rect(0, 0, 32, DEPTH, theme.plate, theme.level - 0.12, { bevel: 0.1, grad: 0.12 });
    // Bright lip and hazard stripes along the surface.
    for (let x = 0; x < 32; x++) {
      p.set(x, 0, ramp[7]);
      p.set(x, 1, ramp[6]);
      for (let y = 3; y < 8; y++) p.set(x, y, ((x + y) % 12) < 6 ? R[theme.trim][5] : R.gun[1]);
      p.set(x, 8, ramp[1]);
      p.set(x, 9, ramp[5]);
    }
    for (let y = 12; y < DEPTH - 20; y += 34) {
      p.rect(2, y, 28, 30, theme.plate, theme.level - 0.06 - y * 0.001);
      for (const [x, dy] of [[5, 3], [25, 3], [5, 25], [25, 25]]) {
        p.set(x, y + dy, ramp[6]);
        p.set(x + 1, y + dy + 1, ramp[1]);
      }
      const kind = (variant + y / 34) % 3;
      if (kind === 0) for (let k = 0; k < 4; k++) p.seam(8, y + 9 + k * 4, 23, y + 9 + k * 4, theme.plate);
      else if (kind === 1) {
        p.ellipse(16, y + 15, 7, 7, 'gun', 0.5);
        p.lamp(15, y + 14, theme.trim, true);
      } else {
        p.seam(4, y + 20, 27, y + 8, theme.plate);
        p.lamp(8, y + 8, theme.trim);
      }
    }
    return p.img;
  }

  function crate() {
    const p = art.painter(48, 40);
    p.rect(0, 0, 48, 40, 'olive', 0.6, { bevel: 0.35 });
    p.rect(4, 4, 40, 32, 'olive', 0.45);
    for (let x = 0; x < 48; x++) {
      for (const y of [1, 2, 37, 38]) p.set(x, y, ((x + y) % 10) < 5 ? R.gold[6] : R.gun[1]);
    }
    p.seam(6, 8, 41, 31, 'olive');
    p.seam(6, 31, 41, 8, 'olive');
    p.rect(18, 15, 12, 10, 'gun', 0.5);
    p.lamp(22, 19, 'orange', true);
    return p.outline();
  }

  // A gate bar with its tip at the bottom.
  function bar() {
    const p = art.painter(24, 320);
    p.rect(0, 0, 24, 320, 'gun', 0.6);
    p.rect(5, 0, 14, 310, 'steel', 0.45);
    for (let y = 6; y < 300; y += 24) {
      p.seam(1, y, 22, y, 'steel');
      p.lamp(11, y + 10, 'orange');
    }
    for (let y = 304; y < 320; y++) {
      for (let x = 0; x < 24; x++) p.set(x, y, ((x + y) % 12) < 6 ? R.gold[6] : R.gun[1]);
    }
    for (let x = 0; x < 24; x++) p.set(x, 319, R.gold[7]);
    return p.img;
  }

  function create() {
    const floors = THEMES.map(t => [0, 1, 2].map(v => SL.gfx.sprite(column(t, v))));
    const ceilings = THEMES.map(t => [0, 1, 2].map(v => SL.gfx.sprite(art.flipV(column(t, v)))));
    const box = SL.gfx.sprite(crate());
    const barImg = bar();
    const gateTop = SL.gfx.sprite(barImg), gateBottom = SL.gfx.sprite(art.flipV(barImg));
    const L = SL.level;

    return {
      draw(ctx, world, time) {
        const theme = world.level.section;
        const scroll = world.scrollX;

        for (const g of L.gates) {
          const x = Math.round(g.x - scroll);
          if (x > C.width || x + g.w < 0) continue;
          const gap = L.gateGap(g, world.playTime);
          ctx.drawImage(gateTop, x, Math.round(gap.top) - 320);
          ctx.drawImage(gateBottom, x, Math.round(gap.bottom));
          const closing = L.gateClosing(g, world.playTime);
          if (closing > 0 && closing < 1 && Math.floor(time / 6) % 2) {
            SL.gfx.glow(ctx, x + 12, gap.top - 4, 14, R.red[4]);
            SL.gfx.glow(ctx, x + 12, gap.bottom + 4, 14, R.red[4]);
          }
        }
        for (const k of L.crates) {
          const x = Math.round(k.x - scroll);
          if (x > C.width || x + k.w < 0) continue;
          ctx.drawImage(box, x - 0, Math.round(L.cratePlace(k, world.playTime) - k.h / 2));
        }
        const first = Math.floor(scroll / L.COLUMN);
        for (let i = first; i < first + L.SCREEN_COLUMNS; i++) {
          const x = i * L.COLUMN - Math.floor(scroll);
          const f = L.floorAt(i * L.COLUMN), c = L.ceilAt(i * L.COLUMN);
          // The look follows the part the column belongs to.
          const part = Math.max(0, L.sectionAt(i * L.COLUMN - C.width));
          const look = part > theme ? part : part < theme - 1 ? theme : part;
          if (f) ctx.drawImage(floors[look][i % 3], x, C.play.bottom - f);
          if (c) ctx.drawImage(ceilings[look][(i + 1) % 3], x, C.play.top + c - DEPTH);
        }
      }
    };
  }

  SL.terrain = { create };
})(globalThis.SL || (globalThis.SL = {}));

// Life in the worlds: dust, embers, light in water, gleams on metal, cloth in the wind.
// It all lies behind the field, is faint and slow, and is never small, round and bright,
// so that it cannot be taken for a shot or a danger. Nothing fills or flashes the screen.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const wrap = (v, size) => ((v % size) + size) % size;

  // Specks that drift: [colour ramp, how many, sideways speed, fall speed, width, height].
  function drift(ctx, world, time, ramp, count, speed, fall, w, h, alpha) {
    const gfx = SL.gfx, tall = C.play.bottom - C.play.top;
    ctx.globalAlpha = alpha;
    for (let i = 0; i < count; i++) {
      const x = wrap(i * 211 - time * speed * (1 + i % 3 * 0.3) - world.scrollX * 0.3, C.width + 40) - 20;
      const y = C.play.top + wrap(i * 137 + time * fall + Math.sin(time / 40 + i) * 14, tall);
      gfx.rect(ctx, x, y, w, h, R[ramp][4 + i % 2]);
    }
    ctx.globalAlpha = 1;
  }

  // Slanting shafts of light in water, slowly changing colour.
  function shafts(ctx, world, time) {
    const gfx = SL.gfx;
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 390 - world.scrollX * 0.12, C.width + 300) - 150 + Math.sin(time / 90 + i) * 26;
      ctx.globalAlpha = 0.035 + 0.02 * Math.sin(time / 70 + i * 2);
      const color = Math.sin(time / 240 + i) > 0 ? R.teal[6] : R.cyan[5];
      for (let y = C.play.top; y < C.play.bottom - 60; y += 24) gfx.rect(ctx, x + (y - C.play.top) * 0.3, y, 40, 24, color);
    }
    ctx.globalAlpha = 1;
  }

  // A torn banner on a pole, far back, that waves.
  function banners(ctx, world, time, ramp) {
    const gfx = SL.gfx;
    for (let i = 0; i < 3; i++) {
      const x = wrap(i * 560 + 200 - world.scrollX * 0.45, C.width + 560) - 100, y = C.play.bottom - 250 + i * 34;
      ctx.globalAlpha = 0.7;
      gfx.rect(ctx, x, y, 4, C.play.bottom - y, R.gun[3]);
      for (let k = 0; k < 11; k++) {
        const wave = Math.sin(time / 16 - k / 2 + i) * k * 0.7;
        gfx.rect(ctx, x + 4 + k * 5, y + 4 + wave, 5, 30 - (k > 7 ? (k % 2) * 12 : k), R[ramp][k % 4 < 2 ? 2 : 3]);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Sparks that fall from a broken wire now and then.
  function sparks(ctx, world, time) {
    const gfx = SL.gfx;
    for (let i = 0; i < 2; i++) {
      const x = wrap(i * 700 + 300 - world.scrollX * 0.45, C.width + 500) - 100;
      // The wire they come from hangs there all the time.
      ctx.globalAlpha = 0.6;
      gfx.rect(ctx, x, C.play.top, 3, 90, R.gun[3]);
      const t = (time + i * 130) % 260;
      if (t > 36) continue;
      for (let k = 0; k < 5; k++) gfx.rect(ctx, x + (k - 2) * t * 0.6, C.play.top + 90 + t * t / 14 + k * 3, 2, 5, R.orange[4]);
    }
    ctx.globalAlpha = 1;
  }

  function draw(ctx, world, time) {
    const def = world.level.data.def, look = world.level.data.sections[Math.max(0, world.level.section)].look;
    if (def.sun) drift(ctx, world, time, 'gold', 26, 1.6, 0.2, 9, 2, 0.3);
    else if (def.machines) drift(ctx, world, time, 'rust', 16, 0.3, -0.3, 3, 3, 0.5);
    else if (world.mission >= 3) {
      shafts(ctx, world, time);
      // Bubbles that rise: rings, hollow and faint.
      drift(ctx, world, time, 'teal', 18, 0.2, -0.7, 3, 6, 0.3);
    } else if (world.mission === 1) {
      drift(ctx, world, time, 'orange', 18, 0.5, -0.35, 3, 3, 0.4);
      if (look === 6 || look === 8) banners(ctx, world, time, look === 8 ? 'olive' : 'red');
      if (look === 6) sparks(ctx, world, time);
    } else {
      drift(ctx, world, time, 'steel', 14, 0.8, 0.05, 4, 2, 0.35);
      sparks(ctx, world, time);
    }
  }

  SL.ambient = { draw };
})(globalThis.SL || (globalThis.SL = {}));

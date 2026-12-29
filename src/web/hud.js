// Score, lives, weapon, module, bombs, charge and the boss bar.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;
  const font = SL.font;

  const WEAPON_COLORS = { laser: 'blue', missile: 'green', spread: 'gold', beam: 'red' };
  const MODULE_MODES = {
    orbiter: ['CLOSE', 'WIDE'], aegis: ['FRONT', 'REAR'], hunter: ['HUNT', 'FOLLOW']
  };

  function panel(ctx, y, h, edge) {
    gfx.rect(ctx, 0, y, C.width, h, R.night[1]);
    gfx.rect(ctx, 0, edge, C.width, 1, R.steel[3]);
    gfx.rect(ctx, 0, edge === y ? edge + 1 : edge - 1, C.width, 1, R.night[0]);
  }

  function bar(ctx, x, y, w, ratio, name) {
    gfx.rect(ctx, x, y, w + 4, 10, R.steel[2]);
    gfx.rect(ctx, x + 1, y + 1, w + 2, 8, R.night[0]);
    const fill = Math.round(w * SL.world.clamp(ratio, 0, 1));
    if (!fill) return;
    gfx.rect(ctx, x + 2, y + 2, fill, 6, R[name][4]);
    gfx.rect(ctx, x + 2, y + 2, fill, 2, R[name][6]);
    gfx.rect(ctx, x + 2, y + 7, fill, 1, R[name][2]);
  }

  function create(sprites) {
    return {
      draw(ctx, world, info) {
        panel(ctx, 0, 17, 16);
        font.draw(ctx, 'SCORE', 8, 5, R.steel[5]);
        font.draw(ctx, String(world.score.points).padStart(7, '0'), 44, 5, R.hull[7]);
        if (world.score.multiplier > 1) {
          font.draw(ctx, 'X' + world.score.multiplier, 94, 5, R.gold[6]);
          gfx.rect(ctx, 94, 13, Math.round(11 * world.score.chain / C.score.chainSteps), 1, R.gold[4]);
        }
        if (info && info.section) font.draw(ctx, info.section, (C.width - font.width(info.section)) / 2, 5, R.steel[4]);
        font.draw(ctx, 'BOMB', C.width - 222, 5, R.violet[6]);
        for (let i = 0; i < C.bomb.max; i++) {
          const full = i < world.bombs;
          gfx.disc(ctx, C.width - 188 + i * 12, 8, 4, full ? R.violet[4] : R.night[3]);
          if (full) gfx.disc(ctx, C.width - 189 + i * 12, 7, 1, R.violet[7]);
        }
        font.draw(ctx, 'LIVES', C.width - 136, 5, R.steel[5]);
        const spare = Math.max(0, world.lives);
        const shown = spare > 5 ? 4 : spare;
        for (let i = 0; i < shown; i++) ctx.drawImage(sprites.life[0], C.width - 102 + i * 19, 4);
        if (spare > 5) font.draw(ctx, 'X' + spare, C.width - 24, 5, R.hull[7]);

        panel(ctx, 341, 19, 341);
        const charge = world.ship.charge;
        font.draw(ctx, 'CHARGE', 8, 348, charge >= 1 ? R.cyan[7] : R.steel[5]);
        bar(ctx, 48, 346, 120, charge, charge >= 1 ? 'hull' : 'cyan');
        gfx.rect(ctx, 50 + Math.round(120 * C.charge.minRatio), 346, 1, 3, R.hull[7]);

        if (world.weapon) {
          const c = R[WEAPON_COLORS[world.weapon]];
          font.draw(ctx, world.weapon.toUpperCase(), 186, 348, c[6]);
          for (let i = 0; i < 3; i++) {
            gfx.rect(ctx, 232 + i * 9, 348, 7, 7, i < world.weaponLevel ? c[5] : R.night[3]);
            if (i < world.weaponLevel) gfx.rect(ctx, 232 + i * 9, 348, 7, 2, c[7]);
          }
        } else font.draw(ctx, 'NO WEAPON', 186, 348, R.steel[3]);

        if (world.module) {
          const mode = MODULE_MODES[world.module.type][world.module.mode];
          font.draw(ctx, world.module.type.toUpperCase() + ' - ' + mode, 278, 348, R.orange[6]);
        } else font.draw(ctx, 'NO MODULE', 278, 348, R.steel[3]);

        font.draw(ctx, 'SPEED', 400, 348, R.steel[5]);
        for (let i = 0; i < C.ship.maxSpeedLevel; i++) {
          gfx.rect(ctx, 434 + i * 7, 348, 5, 7, i < world.speedLevel ? R.orange[5] : R.night[3]);
        }
        if (world.shield) font.draw(ctx, 'SHIELD', 466, 348, R.cyan[6]);
        if (info && info.keys) font.draw(ctx, info.keys, C.width - 8 - font.width(info.keys), 348, R.steel[3]);

        if (info && info.boss) {
          const b = info.boss;
          gfx.rect(ctx, C.width / 2 - 108, 19, 216, 24, R.night[0]);
          gfx.rect(ctx, C.width / 2 - 108, 42, 216, 1, R.steel[3]);
          font.draw(ctx, b.name, (C.width - font.width(b.name)) / 2, 22, R.red[6], 1, SL.art.BASE.outline);
          bar(ctx, C.width / 2 - 102, 31, 200, b.ratio, 'red');
        }
      }
    };
  }

  SL.hud = { create, WEAPON_COLORS, MODULE_MODES };
})(globalThis.SL || (globalThis.SL = {}));

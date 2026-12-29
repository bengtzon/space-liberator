// Score, lives, weapon, module, bombs, speed, turbo, charge and boss bars.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;
  const font = SL.font;
  const W = C.width;
  const BOTTOM = C.play.bottom;

  const WEAPON_COLORS = { laser: 'blue', missile: 'green', spread: 'gold', beam: 'red' };
  const MODULE_MODES = { orbiter: ['CLOSE', 'WIDE'], aegis: ['FRONT', 'REAR'], hunter: ['HUNT', 'FOLLOW'] };

  function create(sprites) {
    function text(ctx, str, x, y, color) {
      font.draw(ctx, str, x, y, color, 2, SL.art.BASE.outline);
    }

    function bar(ctx, x, y, w, ratio, name) {
      gfx.rect(ctx, x, y, w + 4, 16, R.steel[2]);
      gfx.rect(ctx, x + 1, y + 1, w + 2, 14, R.night[0]);
      const fill = Math.round(w * SL.world.clamp(ratio, 0, 1));
      if (!fill) return;
      gfx.rect(ctx, x + 2, y + 2, fill, 12, R[name][4]);
      gfx.rect(ctx, x + 2, y + 2, fill, 4, R[name][6]);
      gfx.rect(ctx, x + 2, y + 12, fill, 2, R[name][2]);
    }

    function pips(ctx, x, y, count, lit, color) {
      for (let i = 0; i < count; i++) {
        gfx.rect(ctx, x + i * 13, y, 10, 14, i < lit ? color[5] : R.night[3]);
        if (i < lit) gfx.rect(ctx, x + i * 13, y, 10, 4, color[7]);
      }
    }

    function top(ctx, world, info) {
      gfx.rect(ctx, 0, 0, W, BOTTOM - BOTTOM + C.play.top - 1, R.night[1]);
      gfx.rect(ctx, 0, C.play.top - 1, W, 1, R.steel[3]);
      text(ctx, String(world.score.points).padStart(7, '0'), 10, 7, R.hull[7]);
      if (world.score.multiplier > 1) {
        text(ctx, 'X' + world.score.multiplier, 104, 7, R.gold[6]);
        gfx.rect(ctx, 104, 23, Math.round(22 * world.score.chain / C.score.chainSteps), 2, R.gold[4]);
      }
      if (info && info.section) text(ctx, info.section, (W - font.width(info.section, 2)) / 2, 7, R.steel[5]);
      text(ctx, 'BOMB', W - 316, 7, R.violet[6]);
      for (let i = 0; i < C.bomb.max; i++) {
        const full = i < world.bombs;
        gfx.disc(ctx, W - 252 + i * 17, 14, 6, full ? R.violet[4] : R.night[3]);
        if (full) gfx.disc(ctx, W - 254 + i * 17, 12, 2, R.violet[7]);
      }
      const spare = Math.max(0, world.lives);
      const shown = spare > 5 ? 4 : spare;
      for (let i = 0; i < shown; i++) ctx.drawImage(sprites.life[0], W - 180 + i * 34, 8, 30, 18);
      if (spare > 5) text(ctx, 'X' + spare, W - 40, 7, R.hull[7]);
    }

    function bottom(ctx, world) {
      gfx.rect(ctx, 0, BOTTOM + 1, W, C.height - BOTTOM - 1, R.night[1]);
      gfx.rect(ctx, 0, BOTTOM, W, 1, R.steel[3]);
      const y = BOTTOM + 9;
      const charge = world.ship.charge;
      text(ctx, 'CHARGE', 8, y, charge >= 1 ? R.cyan[7] : R.steel[5]);
      bar(ctx, 82, y - 1, 130, charge, charge >= 1 ? 'hull' : 'cyan');
      gfx.rect(ctx, 84 + Math.round(130 * C.charge.minRatio), y - 1, 2, 4, R.hull[7]);
      if (world.weapon) {
        const c = R[WEAPON_COLORS[world.weapon]];
        text(ctx, world.weapon.toUpperCase(), 232, y, c[6]);
        pips(ctx, 322, y, 3, world.weaponLevel, c);
      } else text(ctx, 'NO WEAPON', 232, y, R.steel[3]);
      if (world.module) {
        const mode = MODULE_MODES[world.module.type][world.module.mode];
        text(ctx, world.module.type.toUpperCase() + ' ' + mode, 376, y, R.orange[6]);
      } else text(ctx, 'NO MODULE', 376, y, R.steel[3]);
      text(ctx, 'SPEED', 544, y, R.steel[5]);
      pips(ctx, 610, y, C.ship.maxSpeedLevel, world.speedLevel, R.orange);
      if (world.turbo) {
        const ready = world.ship.dashCooldown === 0;
        text(ctx, 'TURBO', 682, y, ready ? R.cyan[7] : R.steel[4]);
        bar(ctx, 746, y - 1, 60, 1 - world.ship.dashCooldown / C.turbo.cooldown, ready ? 'cyan' : 'steel');
      }
      if (world.shield) text(ctx, 'SHIELD', 828, y, R.cyan[6]);
    }

    // The boss, or a mid boss on the field.
    function bossBar(ctx, info) {
      gfx.rect(ctx, W / 2 - 170, C.play.top + 2, 340, 38, R.night[0]);
      gfx.rect(ctx, W / 2 - 170, C.play.top + 40, 340, 1, R.steel[3]);
      text(ctx, info.name, (W - font.width(info.name, 2)) / 2, C.play.top + 5, R.red[6]);
      bar(ctx, W / 2 - 162, C.play.top + 22, 320, info.ratio, 'red');
    }

    return {
      draw(ctx, world, info) {
        top(ctx, world, info);
        bottom(ctx, world);
        if (info && info.boss) bossBar(ctx, info.boss);
      }
    };
  }

  SL.hud = { create, WEAPON_COLORS, MODULE_MODES };
})(globalThis.SL || (globalThis.SL = {}));

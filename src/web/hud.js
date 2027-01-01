// Score, lives, weapon, module, bombs, speed, autofire, charge and boss bars.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;
  const font = SL.font;
  // Laid out on the text layer, whose bars cover the field's top and bottom edges.
  const W = C.ui.width;
  const TOP = C.design.top, BOTTOM = C.design.bottom;

  const WEAPON_COLORS = { laser: 'blue', missile: 'green', spread: 'gold', beam: 'red', arc: 'violet' };
  const MODULE_MODES = { orbiter: ['CLOSE', 'WIDE'], aegis: ['FRONT', 'REAR'], hunter: ['HUNT', 'FOLLOW'] };

  // The top row: score on the left, the name of the part, then bombs and ships. The name
  // is centred, and moves left when it is too long for that.
  const SCORE_END = 140, BOMB_X = W - 290, ROOM = 20;
  const sectionX = width => Math.round(Math.max(SCORE_END, Math.min((W - width) / 2, BOMB_X - ROOM - width)));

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
      gfx.rect(ctx, 0, 0, W, TOP - 1, R.night[1]);
      gfx.rect(ctx, 0, TOP - 1, W, 1, R.steel[3]);
      text(ctx, String(world.score.points).padStart(7, '0'), 10, 7, R.hull[7]);
      if (world.score.multiplier > 1) {
        text(ctx, 'X' + world.score.multiplier, 104, 7, R.gold[6]);
        gfx.rect(ctx, 104, 23, Math.round(22 * world.score.chain / C.score.chainSteps), 2, R.gold[4]);
      }
      if (info && info.section) text(ctx, info.section, sectionX(font.width(info.section, 2)), 7, R.steel[5]);
      text(ctx, 'BOMB', BOMB_X, 7, R.violet[6]);
      for (let i = 0; i < C.bomb.max; i++) {
        const full = i < world.bombs;
        gfx.disc(ctx, BOMB_X + 63 + i * 17, 14, 6, full ? R.violet[4] : R.night[3]);
        if (full) gfx.disc(ctx, BOMB_X + 61 + i * 17, 12, 2, R.violet[7]);
      }
      const spare = Math.max(0, world.lives);
      const shown = spare > 5 ? 4 : spare;
      for (let i = 0; i < shown; i++) ctx.drawImage(sprites.life[0], W - 180 + i * 34, 8, 30, 18);
      if (spare > 5) text(ctx, 'X' + spare, W - 40, 7, R.hull[7]);
    }

    // Where things lie in the bottom row; in the sun it is packed closer to make room for
    // the heat gauge.
    const WIDE = { bar: 130, weapon: 232, weaponPips: 322, module: 376, speed: 544, speedPips: 610, auto: 682, shield: 828 };
    const SUNNY = { bar: 80, weapon: 176, weaponPips: 266, module: 312, speed: 478, speedPips: 542, auto: 604, shield: 882 };
    const HEAT_X = 664, HEAT_BAR = 112;
    const FLAME = ['...#...', '...##..', '..###..', '.####.#', '.##.###', '##...##', '##...##', '.#####.'];
    // The shield has its own colour and mark, and stands apart from the heat.
    const MARK = ['#########', '#########', '##.###.##', '#########', '.#######.', '..#####..', '...###...', '....#....'];

    function bottom(ctx, world, auto) {
      const sun = SL.sun.active(world);
      // The heat of Solm and the glow of Cindra take the same room.
      const at = sun || world.lava ? SUNNY : WIDE;
      gfx.rect(ctx, 0, BOTTOM + 1, W, C.ui.height - BOTTOM - 1, R.night[1]);
      gfx.rect(ctx, 0, BOTTOM, W, 1, R.steel[3]);
      const y = BOTTOM + 9;
      const charge = world.ship.charge;
      text(ctx, 'CHARGE', 8, y, charge >= 1 ? R.cyan[7] : R.steel[5]);
      bar(ctx, 82, y - 1, at.bar, charge, charge >= 1 ? 'hull' : 'cyan');
      gfx.rect(ctx, 84 + Math.round(at.bar * C.charge.minRatio), y - 1, 2, 4, R.hull[7]);
      if (world.weapon) {
        const c = R[WEAPON_COLORS[world.weapon]];
        text(ctx, world.weapon.toUpperCase(), at.weapon, y, c[6]);
        pips(ctx, at.weaponPips, y, 3, world.weaponLevel, c);
      } else text(ctx, 'NO WEAPON', at.weapon, y, R.steel[3]);
      if (world.module) {
        const mode = MODULE_MODES[world.module.type][world.module.mode];
        text(ctx, world.module.type.toUpperCase() + ' ' + mode, at.module, y, R.orange[6]);
      } else text(ctx, 'NO MODULE', at.module, y, R.steel[3]);
      text(ctx, 'SPEED', at.speed, y, R.steel[5]);
      pips(ctx, at.speedPips, y, C.ship.maxSpeedLevel, world.speedLevel, R.orange);
      const label = sun || world.lava ? 'AUTO' :auto ? 'AUTO ON' : 'AUTO OFF';
      text(ctx, label, at.auto, y, auto ? R.green[6] : R.steel[4]);
      if (sun) {
        // Red and blinking while the guns are slow; cyan while the ship cools in shade.
        const hot = world.overheated;
        const color = hot || world.heat > 0.75 ? 'red' : world.shaded ? 'cyan' : 'orange';
        text(ctx, hot ? 'HOT!' : 'HEAT', HEAT_X, y, hot && world.time % 20 < 10 ? R.gold[7] : R[color][6]);
        bar(ctx, HEAT_X + 52, y - 1, HEAT_BAR, world.heat, color);
        gfx.rect(ctx, HEAT_X + 54 + Math.round(HEAT_BAR * SL.sun.HEAT.ready), y - 1, 2, 4, R.hull[7]);
      }
      if (world.lava) {
        // GLOW has a mark of its own, a tongue of flame, and a bar that runs out.
        const on = world.glow > 0;
        FLAME.forEach((line, j) => {
          for (let i = 0; i < line.length; i++) {
            if (line[i] === '#') gfx.rect(ctx, HEAT_X + i * 1.5, y - 2 + j * 1.5, 2, 2, on ? R.gold[6] : R.steel[3]);
          }
        });
        text(ctx, 'GLOW', HEAT_X + 16, y, on ? R.gold[7] : R.steel[4]);
        bar(ctx, HEAT_X + 66, y - 1, HEAT_BAR - 14, (world.glow || 0) / SL.lava.GLOW.steps, 'gold');
      }
      if (world.shield) {
        gfx.rect(ctx, at.shield - 30, BOTTOM + 3, 2, C.ui.height - BOTTOM - 6, R.steel[3]);
        MARK.forEach((line, j) => {
          for (let i = 0; i < line.length; i++) {
            if (line[i] === '#') gfx.rect(ctx, at.shield - 20 + i * 1.5, y - 1 + j * 1.5, 2, 2, R.hull[7]);
          }
        });
        text(ctx, 'SHIELD', at.shield, y, R.hull[7]);
      }
    }

    // The boss, or a mid boss on the field.
    function bossBar(ctx, info) {
      gfx.rect(ctx, W / 2 - 170, TOP + 2, 340, 38, R.night[0]);
      gfx.rect(ctx, W / 2 - 170, TOP + 40, 340, 1, R.steel[3]);
      text(ctx, info.name, (W - font.width(info.name, 2)) / 2, TOP + 5, R.red[6]);
      bar(ctx, W / 2 - 162, TOP + 22, 320, info.ratio, 'red');
    }

    return {
      draw(ctx, world, info) {
        top(ctx, world, info);
        bottom(ctx, world, !!(info && info.auto));
        if (info && info.boss) bossBar(ctx, info.boss);
      }
    };
  }

  SL.hud = { create, WEAPON_COLORS, MODULE_MODES, sectionX, BOMB_X, SCORE_END };
})(globalThis.SL || (globalThis.SL = {}));

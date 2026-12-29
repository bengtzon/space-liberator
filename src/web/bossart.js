// How the Tyrant Engine looks.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const art = SL.art;
  const gfx = SL.gfx;
  const CY = (C.play.top + C.play.bottom) / 2;
  const LEFT = 160;   // the body centre lies this far into the hull picture

  // The hull, painted once.
  function hull() {
    const p = art.painter(292, 482);
    p.poly([[58, 0], [292, 0], [292, 482], [58, 482], [92, 416], [68, 345], [68, 137], [92, 66]], 'violet', 0.34, { bevel: 0.3 });
    p.poly([[110, 30], [292, 30], [292, 452], [110, 452], [130, 390], [113, 342], [113, 140], [130, 92]], 'gun', 0.55);
    // Armour plates and rivets.
    for (let y = 44; y < 440; y += 58) {
      p.rect(174, y, 108, 50, 'violet', 0.44);
      for (const [x, dy] of [[180, 6], [272, 6], [180, 42], [272, 42]]) p.lamp(x, y + dy, 'steel');
      for (let k = 0; k < 4; k++) p.seam(196, y + 12 + k * 8, 258, y + 12 + k * 8, 'violet');
    }
    // Shoulders that carry the cannons and arms.
    for (const y of [88, 133, 349, 394]) p.rect(34, y - 12, 120, 24, 'gun', 0.5);
    // Drone hatches.
    for (const y of [13, 421]) {
      p.rect(52, y, 56, 48, 'steel', 0.4, { bevel: 0.35 });
      p.rect(60, y + 8, 40, 32, 'night', 0.2, { bevel: -0.2 });
    }
    // The tyrant's window and his invented emblem: an eye in a broken triangle.
    p.ellipse(198, 143, 34, 25, 'steel', 0.55);
    p.ellipse(198, 143, 28, 19, 'ember', 0.8, { bevel: -0.2 });
    p.ellipse(198, 139, 8, 10, 'night', 0.25);
    p.poly([[182, 162], [190, 148], [206, 148], [214, 162]], 'night', 0.3);
    p.lamp(194, 137, 'red');
    p.lamp(201, 137, 'red');
    p.poly([[196, 292], [238, 372], [154, 372]], 'gold', 0.55);
    p.poly([[196, 316], [220, 360], [172, 360]], 'gun', 0.3, { bevel: -0.2 });
    p.sphere(196, 345, 10, 'red', 0.65);
    // Warning stripes down the front.
    for (let y = 196; y < 346; y++) for (let x = 118; x < 132; x++) p.set(x, y, ((x + y) % 18) < 9 ? R.gold[5] : R.gun[1]);
    return p.outline();
  }

  function cannon(broken) {
    const p = art.painter(100, 52);
    if (broken) {
      p.poly([[44, 8], [60, 16], [52, 26], [68, 32], [50, 47], [90, 44], [92, 10]], 'gun', 0.3);
      p.lamp(58, 26, 'orange', true);
    } else {
      p.rect(3, 10, 44, 12, 'steel', 0.55);
      p.rect(3, 30, 44, 12, 'steel', 0.5);
      p.rect(0, 8, 9, 16, 'gun', 0.7);
      p.rect(0, 28, 9, 16, 'gun', 0.7);
      p.ellipse(63, 26, 29, 24, 'rust', 0.55);
      p.sphere(66, 26, 11, 'red', 0.6);
      p.seam(47, 10, 47, 42, 'rust');
    }
    return p.outline();
  }

  function claw() {
    const p = art.painter(68, 44);
    p.poly([[0, 4], [29, 1], [50, 13], [50, 18], [23, 12], [10, 14]], 'steel', 0.65);
    p.poly([[0, 40], [29, 43], [50, 31], [50, 26], [23, 32], [10, 30]], 'steel', 0.5);
    p.ellipse(50, 22, 16, 14, 'gun', 0.6);
    p.sphere(50, 22, 7, 'gold', 0.6);
    return p.outline();
  }

  function joint() {
    const p = art.painter(44, 44);
    p.sphere(22, 22, 20, 'gun', 0.6);
    p.sphere(22, 22, 12, 'gold', 0.55);
    p.sphere(22, 22, 5, 'red', 0.7);
    return p.outline();
  }

  function core(level) {
    const p = art.painter(62, 62);
    p.sphere(31, 31, 29, 'red', level);
    p.sphere(31, 31, 15, 'orange', level + 0.15);
    p.sphere(28, 28, 5, 'gold', 0.9);
    return p.outline();
  }

  function shutter() {
    const p = art.painter(72, 39);
    p.poly([[0, 39], [10, 8], [36, 0], [62, 8], [72, 39]], 'steel', 0.45, { bevel: 0.35 });
    p.seam(10, 23, 62, 23, 'steel');
    for (let x = 8; x < 64; x++) for (let y = 33; y < 38; y++) p.set(x, y, ((x + y) % 12) < 6 ? R.gold[5] : R.gun[1]);
    return p.outline();
  }

  function create() {
    const sprite = gfx.sprite;
    const body = sprite(hull());
    const guns = [sprite(cannon(false)), sprite(cannon(true))];
    const hand = sprite(claw());
    const knob = joint();
    const joints = [sprite(knob), sprite(art.silhouette(knob, R.hull[7]))];
    const cores = [sprite(core(0.45)), sprite(core(0.62))];
    const shut = shutter();
    const lids = [sprite(shut), sprite(art.flipV(shut))];
    const B = () => SL.boss;

    function link(ctx, x0, y0, x1, y1) {
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 18));
      for (let i = 1; i < n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        gfx.disc(ctx, x, y, 10, R.gun[1]);
        gfx.disc(ctx, x, y, 8, R.gun[4]);
        gfx.disc(ctx, x - 2, y - 3, 4, R.gun[6]);
      }
    }

    function partOf(boss, id) {
      return boss.parts.find(p => p.id === id);
    }

    function draw(ctx, world, time) {
      const boss = world.boss;
      const shakeX = boss.dying ? Math.round(Math.sin(time * 1.9) * 5) : 0;
      const x = Math.round(boss.x) + shakeX;
      // Plating carries the wall on above and below, to the edges of the field.
      for (let y = C.play.top; y < C.play.bottom; y += 30) {
        if (y > CY - 236 && y < CY + 206) continue;
        gfx.rect(ctx, x - 102, y, 236, 30, R.violet[2]);
        gfx.rect(ctx, x - 102, y, 236, 3, R.violet[4]);
        for (let px = x - 90; px < x + 120; px += 46) gfx.rect(ctx, px, y + 13, 4, 4, R.steel[5]);
      }
      ctx.drawImage(body, x - LEFT, CY - 241);

      // The core and its shutters.
      const c = partOf(boss, 'core');
      const open = boss.core.open;
      if (c.hp > 0) {
        gfx.glow(ctx, c.x, c.y, 54, R.red[4]);
        if (open > 0.6) gfx.glow(ctx, c.x, c.y, 76, R.orange[4]);
        gfx.blit(ctx, cores[c.flash > 2 || Math.floor(time / 14) % 2 ? 1 : 0], c.x, c.y);
      } else {
        gfx.disc(ctx, c.x, c.y, 30, R.night[0]);
        gfx.glow(ctx, c.x, c.y, 32, R.orange[3]);
      }
      const slide = Math.round(open * 32);
      ctx.drawImage(lids[0], Math.round(c.x - 36), CY - 37 - slide);
      ctx.drawImage(lids[1], Math.round(c.x - 36), CY - 1 + slide);

      for (const id of ['cannonTop', 'cannonLow']) {
        const p = partOf(boss, id);
        const img = guns[p.hp > 0 ? 0 : 1];
        if (p.flash > 2) ctx.globalAlpha = 0.6;
        gfx.blit(ctx, img, p.x - 8, p.y);
        ctx.globalAlpha = 1;
        if (p.hp > 0 && boss.phase === 1) {
          gfx.glow(ctx, p.x + 6, p.y, 20, R.red[4]);
          if (p.charging) gfx.glow(ctx, p.x - 52, p.y, 14 + time % 8, SL.art.BULLET.glow);
        }
      }
      if (boss.hatch) for (const y of [CY - 204, CY + 204]) gfx.glow(ctx, x - 80, y, 28, R.orange[4]);

      for (const claw of boss.claws) {
        const j = partOf(boss, claw.id);
        if (j.hp <= 0) {
          gfx.disc(ctx, j.x, j.y, 11, R.night[0]);
          continue;
        }
        link(ctx, x - 100, claw.restY, j.x, j.y);
        link(ctx, j.x, j.y, claw.x + 18, claw.y);
        gfx.blit(ctx, joints[j.flash > 2 ? 1 : 0], j.x, j.y);
        gfx.blit(ctx, hand, claw.x, claw.y);
        if (claw.mode === 'warn' && Math.floor(time / 5) % 2) {
          gfx.glow(ctx, claw.x, claw.y, 32, R.gold[4]);
          for (let px = 30; px < claw.x - 40; px += 28) {
            gfx.rect(ctx, px, claw.targetY - 24, 12, 3, R.gold[5]);
            gfx.rect(ctx, px, claw.targetY + 22, 12, 3, R.gold[5]);
          }
        }
      }

      const beam = boss.beam;
      if (beam) {
        const mouth = x - 125, y = Math.round(beam.y), half = B().BEAM_HALF;
        if (!B().beamActive(boss)) {
          const k = beam.t / B().WARN.beam;
          gfx.glow(ctx, mouth, y, 12 + Math.round(k * 4) * 8, R.red[5]);
          gfx.disc(ctx, mouth, y, 3 + k * 11, R.red[6]);
          // Dashed lines show where it will come.
          for (let px = 0; px < mouth; px += 30) {
            const shift = (time * 2) % 30;
            gfx.rect(ctx, px + shift, y - half, 14, 2, R.red[4]);
            gfx.rect(ctx, px + shift, y + half, 14, 2, R.red[4]);
          }
        } else {
          const wob = time % 4 < 2 ? 2 : 0;
          gfx.rect(ctx, 0, y - half - wob, mouth, half * 2 + wob * 2, R.red[3]);
          gfx.rect(ctx, 0, y - half + 5, mouth, half * 2 - 10, R.red[5]);
          gfx.rect(ctx, 0, y - 6, mouth, 12, R.gold[6]);
          gfx.rect(ctx, 0, y - 2, mouth, 4, R.hull[7]);
          gfx.glow(ctx, mouth, y, 48, R.red[5]);
        }
      }
    }

    // Damaged parts smoke, broken ones even more.
    function smoke(world, effects, clock) {
      const boss = world.boss;
      if (clock % 7) return;
      for (const p of boss.parts) {
        const hurt = p.hp > 0 && p.hp < p.maxHp / 2;
        if (p.hp <= 0 || hurt && clock % 21 === 0) effects.smoke(p.x + 8, p.y, 1, p.w * 0.6);
      }
    }

    return { draw, smoke };
  }

  SL.bossArt = { create };
})(globalThis.SL || (globalThis.SL = {}));

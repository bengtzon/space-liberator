// How the Tyrant Engine looks.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const art = SL.art;
  const gfx = SL.gfx;

  // The hull, painted once. Its centre x is at pixel 120.
  function hull() {
    const p = art.painter(220, 324);
    p.poly([[45, 0], [220, 0], [220, 324], [45, 324], [70, 280], [52, 232], [52, 92], [70, 44]], 'violet', 0.34, { bevel: 0.3 });
    p.poly([[84, 20], [220, 20], [220, 304], [84, 304], [100, 262], [86, 230], [86, 94], [100, 62]], 'gun', 0.55);
    // Armour plates and rivets.
    for (let y = 30; y < 300; y += 44) {
      p.rect(132, y, 76, 38, 'violet', 0.44);
      for (const [x, dy] of [[136, 4], [200, 4], [136, 32], [200, 32]]) p.lamp(x, y + dy, 'steel');
      for (let k = 0; k < 3; k++) p.seam(148, y + 12 + k * 7, 190, y + 12 + k * 7, 'violet');
    }
    // Shoulders that carry the cannons and arms.
    for (const y of [78, 108, 252, 282]) p.rect(26, y - 9, 90, 18, 'gun', 0.5);
    // Drone hatches.
    for (const y of [26, 298]) {
      p.rect(38, y, 42, 36, 'steel', 0.4, { bevel: 0.35 });
      p.rect(44, y + 6, 30, 24, 'night', 0.2, { bevel: -0.2 });
    }
    // The tyrant's window and his invented emblem: an eye in a broken triangle.
    p.ellipse(150, 96, 26, 18, 'steel', 0.55);
    p.ellipse(150, 96, 21, 13, 'ember', 0.8, { bevel: -0.2 });
    p.ellipse(150, 93, 6, 7, 'night', 0.25);
    p.poly([[138, 109], [144, 99], [156, 99], [162, 109]], 'night', 0.3);
    p.lamp(147, 92, 'red');
    p.lamp(152, 92, 'red');
    p.poly([[148, 196], [180, 250], [116, 250]], 'gold', 0.55);
    p.poly([[148, 212], [166, 242], [130, 242]], 'gun', 0.3, { bevel: -0.2 });
    p.sphere(148, 232, 7, 'red', 0.65);
    // Warning stripes down the front.
    for (let y = 130; y < 232; y++) for (let x = 90; x < 100; x++) p.set(x, y, ((x + y) % 14) < 7 ? R.gold[5] : R.gun[1]);
    return p.outline();
  }

  function cannon(broken) {
    const p = art.painter(76, 40);
    if (broken) {
      p.poly([[34, 6], [46, 12], [40, 20], [52, 24], [38, 36], [68, 34], [70, 8]], 'gun', 0.3);
      p.lamp(44, 20, 'orange', true);
    } else {
      p.rect(2, 8, 34, 9, 'steel', 0.55);
      p.rect(2, 23, 34, 9, 'steel', 0.5);
      p.rect(0, 6, 7, 13, 'gun', 0.7);
      p.rect(0, 21, 7, 13, 'gun', 0.7);
      p.ellipse(48, 20, 22, 18, 'rust', 0.55);
      p.sphere(50, 20, 8, 'red', 0.6);
      p.seam(36, 8, 36, 32, 'rust');
    }
    return p.outline();
  }

  function claw() {
    const p = art.painter(52, 34);
    p.poly([[0, 3], [22, 1], [38, 10], [38, 14], [18, 9], [8, 11]], 'steel', 0.65);
    p.poly([[0, 31], [22, 33], [38, 24], [38, 20], [18, 25], [8, 23]], 'steel', 0.5);
    p.ellipse(38, 17, 12, 11, 'gun', 0.6);
    p.sphere(38, 17, 5, 'gold', 0.6);
    return p.outline();
  }

  function joint(flash) {
    const p = art.painter(34, 34);
    p.sphere(17, 17, 15, 'gun', 0.6);
    p.sphere(17, 17, 9, 'gold', 0.55);
    p.sphere(17, 17, 4, 'red', 0.7);
    const img = p.outline();
    return flash ? art.silhouette(img, R.hull[7]) : img;
  }

  function core(level) {
    const p = art.painter(48, 48);
    p.sphere(24, 24, 22, 'red', level);
    p.sphere(24, 24, 11, 'orange', level + 0.15);
    p.sphere(22, 22, 4, 'gold', 0.9);
    return p.outline();
  }

  function shutter() {
    const p = art.painter(56, 30);
    p.poly([[0, 30], [8, 6], [28, 0], [48, 6], [56, 30]], 'steel', 0.45, { bevel: 0.35 });
    p.seam(8, 18, 48, 18, 'steel');
    for (let x = 6; x < 50; x++) for (let y = 25; y < 29; y++) p.set(x, y, ((x + y) % 10) < 5 ? R.gold[5] : R.gun[1]);
    return p.outline();
  }

  function create() {
    const sprite = gfx.sprite;
    const body = sprite(hull());
    const guns = [sprite(cannon(false)), sprite(cannon(true))];
    const hand = sprite(claw());
    const joints = [sprite(joint(false)), sprite(joint(true))];
    const cores = [sprite(core(0.45)), sprite(core(0.62))];
    const shut = shutter();
    const lids = [sprite(shut), sprite(art.flipV(shut))];
    const B = () => SL.boss;

    function link(ctx, x0, y0, x1, y1) {
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14));
      for (let i = 1; i < n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        gfx.disc(ctx, x, y, 7, R.gun[1]);
        gfx.disc(ctx, x, y, 6, R.gun[4]);
        gfx.disc(ctx, x - 1, y - 2, 3, R.gun[6]);
      }
    }

    function partOf(boss, id) {
      return boss.parts.find(p => p.id === id);
    }

    function draw(ctx, world, time) {
      const boss = world.boss;
      const shakeX = boss.dying ? Math.round(Math.sin(time * 1.9) * 4) : 0;
      const x = Math.round(boss.x) + shakeX;
      ctx.drawImage(body, x - 120, 18);

      // The core and its shutters.
      const c = partOf(boss, 'core');
      const open = boss.core.open;
      if (c.hp > 0) {
        gfx.glow(ctx, c.x, c.y, 40, R.red[4]);
        if (open > 0.6) gfx.glow(ctx, c.x, c.y, 56, R.orange[4]);
        gfx.blit(ctx, cores[c.flash > 2 || Math.floor(time / 14) % 2 ? 1 : 0], c.x, c.y);
      } else {
        gfx.disc(ctx, c.x, c.y, 22, R.night[0]);
        gfx.glow(ctx, c.x, c.y, 24, R.orange[3]);
      }
      const slide = Math.round(open * 24);
      ctx.drawImage(lids[0], Math.round(c.x - 28), 180 - 28 - slide);
      ctx.drawImage(lids[1], Math.round(c.x - 28), 180 - 1 + slide);

      for (const id of ['cannonTop', 'cannonLow']) {
        const p = partOf(boss, id);
        const img = guns[p.hp > 0 ? 0 : 1];
        if (p.flash > 2) ctx.globalAlpha = 0.6;
        gfx.blit(ctx, img, p.x - 6, p.y);
        ctx.globalAlpha = 1;
        if (p.hp > 0 && p.charging && boss.phase === 1) gfx.glow(ctx, p.x - 40, p.y, 10 + time % 8, SL.art.BULLET.glow);
      }
      if (boss.hatch) for (const y of [44, 316]) gfx.glow(ctx, x - 59, y, 20, R.orange[4]);

      for (const claw of boss.claws) {
        const j = partOf(boss, claw.id);
        if (j.hp <= 0) {
          gfx.disc(ctx, j.x, j.y, 8, R.night[0]);
          continue;
        }
        link(ctx, x - 76, claw.restY, j.x, j.y);
        link(ctx, j.x, j.y, claw.x + 14, claw.y);
        gfx.blit(ctx, joints[j.flash > 2 ? 1 : 0], j.x, j.y);
        gfx.blit(ctx, hand, claw.x, claw.y);
        if (claw.mode === 'warn') {
          if (Math.floor(time / 5) % 2) {
            gfx.glow(ctx, claw.x, claw.y, 24, R.gold[4]);
            for (let px = 20; px < claw.x - 30; px += 20) {
              gfx.rect(ctx, px, claw.targetY - 18, 8, 2, R.gold[5]);
              gfx.rect(ctx, px, claw.targetY + 17, 8, 2, R.gold[5]);
            }
          }
        }
      }

      const beam = boss.beam;
      if (beam) {
        const mouth = x - 96, y = Math.round(beam.y), half = B().BEAM_HALF;
        if (!B().beamActive(boss)) {
          const k = beam.t / B().WARN.beam;
          gfx.glow(ctx, mouth, y, 8 + Math.round(k * 4) * 6, R.red[5]);
          gfx.disc(ctx, mouth, y, 2 + k * 8, R.red[6]);
          // Dashed lines show where it will come.
          for (let px = 0; px < mouth; px += 22) {
            const shift = (time * 2) % 22;
            gfx.rect(ctx, px + shift, y - half, 10, 1, R.red[4]);
            gfx.rect(ctx, px + shift, y + half, 10, 1, R.red[4]);
          }
        } else {
          const wob = time % 4 < 2 ? 1 : 0;
          gfx.rect(ctx, 0, y - half - wob, mouth, half * 2 + wob * 2, R.red[3]);
          gfx.rect(ctx, 0, y - half + 4, mouth, half * 2 - 8, R.red[5]);
          gfx.rect(ctx, 0, y - 4, mouth, 8, R.gold[6]);
          gfx.rect(ctx, 0, y - 1, mouth, 2, R.hull[7]);
          gfx.glow(ctx, mouth, y, 36, R.red[5]);
        }
      }
    }

    // Damaged parts smoke, broken ones even more.
    function smoke(world, effects, clock) {
      const boss = world.boss;
      if (clock % 7) return;
      for (const p of boss.parts) {
        const hurt = p.hp > 0 && p.hp < p.maxHp / 2;
        if (p.hp <= 0 || hurt && clock % 21 === 0) effects.smoke(p.x + 6, p.y, 1, p.w * 0.6);
      }
    }

    function speech(ctx, screens, world) {
      const t = world.boss.taunt;
      if (!t || world.time >= t.until) return;
      const line = '"' + t.text + '"';
      const w = SL.font.width(line, 2) + 20;
      gfx.rect(ctx, (C.width - w) / 2, 292, w, 36, R.night[0]);
      gfx.rect(ctx, (C.width - w) / 2, 292, w, 1, R.red[4]);
      screens.center('AUTARCH ZHURR:', 298, R.red[6]);
      screens.center(line, 311, R.hull[7], 2);
    }

    return { draw, smoke, speech };
  }

  SL.bossArt = { create };
})(globalThis.SL || (globalThis.SL = {}));

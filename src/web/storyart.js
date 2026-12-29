// How the story looks: portraits, the radio box, briefings, victory scenes and results.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const art = SL.art;
  const gfx = SL.gfx;
  const font = SL.font;
  const W = C.width, H = C.height, CX = C.width / 2;

  const NAME_COLORS = { mira: R.teal[6], zhurr: R.red[6], kest: R.gold[6] };

  // ---- portraits, 48 x 48, two mouth positions ----------------------------

  function mira(open) {
    const p = art.painter(48, 48);
    p.rect(0, 0, 48, 48, 'deep', 0.6, { bevel: 0 });
    p.poly([[6, 48], [10, 38], [20, 34], [30, 34], [40, 38], [44, 48]], 'olive', 0.55);
    p.ellipse(25, 19, 15, 17, 'rust', 0.25);            // hair behind
    p.ellipse(24, 22, 11, 14, 'rust', 0.72, { bevel: 0.12 });
    p.poly([[11, 20], [13, 8], [24, 3], [36, 7], [38, 18], [30, 11], [18, 13], [13, 24]], 'rust', 0.3);
    p.rect(17, 20, 4, 3, 'night', 0.5, { bevel: 0 });
    p.rect(28, 20, 4, 3, 'night', 0.5, { bevel: 0 });
    p.set(18, 20, R.hull[7]);
    p.set(29, 20, R.hull[7]);
    p.line(16, 18, 21, 17, R.rust[2]);
    p.line(27, 17, 32, 18, R.rust[2]);
    p.line(24, 23, 23, 27, R.rust[3]);
    if (open) p.rect(21, 30, 7, 3, 'ember', 0.8, { bevel: 0 });
    else p.line(21, 31, 27, 31, R.rust[2]);
    // Headset.
    p.ellipse(12, 23, 3, 5, 'gun', 0.7);
    p.line(12, 27, 19, 34, R.gun[6]);
    p.lamp(20, 34, 'cyan', true);
    return p.img;
  }

  function zhurr(open) {
    const p = art.painter(48, 48);
    p.rect(0, 0, 48, 48, 'ember', 0.6, { bevel: 0 });
    // Far too tall a collar and hat.
    p.poly([[2, 48], [6, 24], [16, 36], [32, 36], [42, 24], [46, 48]], 'violet', 0.5);
    p.ellipse(24, 24, 10, 13, 'smoke', 0.8, { bevel: 0.12 });
    p.poly([[13, 15], [15, 0], [33, 0], [35, 15]], 'violet', 0.38);
    p.rect(12, 12, 24, 4, 'gold', 0.6);
    p.sphere(24, 6, 3, 'red', 0.7);
    p.line(16, 19, 22, 21, R.gun[0]);
    p.line(32, 19, 26, 21, R.gun[0]);
    p.rect(17, 22, 4, 2, 'red', 0.85, { bevel: 0 });
    p.rect(27, 22, 4, 2, 'red', 0.85, { bevel: 0 });
    p.line(24, 23, 24, 28, R.smoke[3]);
    // A thin curled moustache.
    p.line(24, 30, 15, 31, R.gun[1]);
    p.line(24, 30, 33, 31, R.gun[1]);
    p.line(15, 31, 13, 28, R.gun[1]);
    p.line(33, 31, 35, 28, R.gun[1]);
    if (open) p.rect(20, 32, 9, 4, 'ember', 0.5, { bevel: 0 });
    else p.line(21, 33, 27, 33, R.smoke[2]);
    return p.img;
  }

  function kest(open) {
    const p = art.painter(48, 48);
    p.rect(0, 0, 48, 48, 'dusk', 0.6, { bevel: 0 });
    p.poly([[5, 48], [9, 39], [19, 34], [30, 34], [40, 39], [44, 48]], 'orange', 0.55);
    p.ellipse(24, 22, 12, 14, 'gold', 0.72, { bevel: 0.12 });
    // Hair that has not seen a comb in a while.
    p.poly([[10, 20], [8, 9], [15, 11], [16, 2], [23, 8], [29, 1], [31, 9], [40, 6], [37, 14], [39, 22], [33, 13], [16, 14]], 'olive', 0.35);
    p.rect(17, 20, 4, 3, 'night', 0.5, { bevel: 0 });
    p.rect(28, 20, 4, 3, 'night', 0.5, { bevel: 0 });
    p.set(19, 20, R.hull[7]);
    p.set(30, 20, R.hull[7]);
    p.line(32, 15, 36, 25, R.gold[2]);                  // a scar
    p.line(24, 23, 25, 27, R.gold[3]);
    for (let x = 17; x < 32; x += 3) p.set(x, 33 + (x % 2), R.gold[2]);
    if (open) p.rect(20, 29, 9, 4, 'ember', 0.8, { bevel: 0 });
    else p.line(20, 30, 28, 29, R.gold[1]);
    p.line(12, 40, 20, 46, R.gun[5]);
    return p.img;
  }

  const PAINTERS = { mira, zhurr, kest };

  function create(ctx, screens, sprites) {
    const faces = {};
    const face = who => faces[who] || (faces[who] = [false, true].map(open => gfx.sprite(PAINTERS[who](open))));
    const worlds = {};
    const planet = bright => worlds[bright] || (worlds[bright] = SL.background.planet(144, bright));

    function portrait(who, x, y, scale, talking, time) {
      const img = face(who)[talking && Math.floor(time / 6) % 2 ? 1 : 0];
      gfx.rect(ctx, x - 3, y - 3, 48 * scale + 6, 48 * scale + 6, R.steel[2]);
      ctx.drawImage(img, x, y, 48 * scale, 48 * scale);
    }

    // A box in the upper left corner. It turns see-through when something is behind it.
    function radio(current, world, time) {
      if (!current) return;
      const x = 8, y = C.play.top + 46, w = 440;
      const lines = SL.story.wrap(current.text, 28);
      const h = Math.max(70, 26 + lines.length * 18);
      const behind = world && [world.ship, ...world.enemies, ...world.bullets]
        .some(o => o.x < x + w + 20 && o.y < y + h + 16 && o.y > y - 16);
      // The box thins out so the fight shows through; the words stay readable.
      ctx.globalAlpha = behind ? 0.3 : 0.88;
      gfx.rect(ctx, x, y, w, h, R.night[1]);
      gfx.rect(ctx, x, y, w, 2, R.teal[3]);
      gfx.rect(ctx, x, y + h - 2, w, 2, R.teal[2]);
      ctx.globalAlpha = behind ? 0.75 : 1;
      portrait(current.who, x + 8, y + 11, 1, current.shown < current.text.length, time);
      screens.text(SL.story.PEOPLE[current.who].name, x + 66, y + 7, NAME_COLORS[current.who]);
      let left = current.shown;
      lines.forEach((line, i) => {
        if (left > 0) screens.text(line.slice(0, left), x + 66, y + 27 + i * 18, R.hull[7]);
        left -= line.length + 1;
      });
      ctx.globalAlpha = 1;
    }

    // Lines of dialogue that appear one after another. t counts from the first.
    function dialogue(lines, t, y, time) {
      let start = 0;
      for (let i = 0; i < lines.length; i++) {
        const [who, say] = lines[i];
        const upper = say.toUpperCase();
        const shown = Math.max(0, Math.floor((t - start) * 0.9));
        if (t >= start) {
          const rowY = y + i * 62;
          portrait(who, 90, rowY, 1, shown < upper.length, time);
          screens.text(SL.story.PEOPLE[who].name, 152, rowY + 2, NAME_COLORS[who]);
          let left = shown;
          SL.story.wrap(upper, 58).forEach((line, k) => {
            if (left > 0) screens.text(line.slice(0, left), 152, rowY + 22 + k * 18, R.hull[7]);
            left -= line.length + 1;
          });
        }
        start += upper.length / 0.9 + 30;
      }
    }

    // A small map with the way the mission goes.
    function map(mission, x, y, time) {
      screens.box(x, y, 320, 150);
      if (mission === 0) {
        gfx.disc(ctx, x + 250, y + 92, 46, R.deep[3]);
        gfx.disc(ctx, x + 236, y + 80, 17, R.teal[2]);
        for (let i = 0; i < 60; i++) {
          const a = i / 60 * Math.PI * 2;
          gfx.rect(ctx, x + 250 + Math.cos(a) * 68, y + 92 + Math.sin(a) * 30, 4, 4, R.steel[4]);
        }
      } else {
        for (let i = 0; i < 9; i++) gfx.rect(ctx, x + 100 + i * 13, y + 112 - (i * 37) % 40, 10, 20 + (i * 37) % 40, R.smoke[2]);
        gfx.disc(ctx, x + 70, y + 34, 16, R.smoke[3]);
        gfx.disc(ctx, x + 90, y + 40, 20, R.smoke[2]);
        for (let i = 0; i < 4; i++) gfx.rect(ctx, x + 244 + i * 14, y + 84, 8, 48, R.olive[3]);
        gfx.rect(ctx, x + 238, y + 96, 66, 4, R.olive[5]);
      }
      // The route, drawn dot by dot, to a blinking target.
      const dots = Math.floor(time / 4) % 30;
      for (let i = 0; i < 22; i++) {
        if (i > dots) break;
        const k = i / 21;
        gfx.rect(ctx, x + 20 + k * 230, y + 40 + Math.sin(k * 3) * 46 + k * 16, 5, 5, R.gold[6]);
      }
      if (Math.floor(time / 15) % 2) gfx.glow(ctx, x + 256, y + 66, 22, R.red[5]);
      gfx.rect(ctx, x + 250, y + 64, 12, 4, R.red[6]);
      gfx.rect(ctx, x + 254, y + 60, 4, 12, R.red[6]);
      gfx.blit(ctx, sprites.ship, x + 34, y + 40);
    }

    function briefing(mission, t, settings, time) {
      const m = SL.story.MISSIONS[mission];
      screens.text('MISSION ' + (mission + 1), 70, 22, R.orange[6], 3);
      screens.text(m.title, 70, 52, R.hull[7], 5);
      screens.text(m.place, 70, 100, R.steel[6]);
      map(mission, 570, 20, time);
      screens.box(70, 184, W - 140, 58);
      screens.text(m.objective, 88, 196, R.gold[7]);
      screens.text(m.bonus, 88, 218, R.green[6]);
      dialogue(m.briefing, t, 262, time);
      if (settings && Math.floor(time / 30) % 2) {
        screens.center('PRESS ' + SL.keys.name(settings.keys.fire) + ' TO SKIP', 510, R.steel[5]);
      }
    }

    // Orune turns from dark to bright as the station breaks up.
    function freedOrbit(t) {
      const y = 215;
      gfx.blit(ctx, planet(false), CX, y);
      ctx.globalAlpha = SL.world.clamp((t - 40) / 180, 0, 1);
      gfx.blit(ctx, planet(true), CX, y);
      ctx.globalAlpha = 1;
      if (t > 60) gfx.glow(ctx, CX, y, 225, R.blue[1], Math.min(0.6, (t - 60) / 250));
      for (let i = 0; i < 40; i++) {
        const a = i * 2.4, d = 165 + (t * (0.35 + (i % 5) * 0.13)) % 390;
        const px = CX + Math.cos(a) * d * 1.3, py = y + Math.sin(a) * d * 0.7;
        if (t < 240 && i % 3 === 0 && (t + i * 7) % 40 < 8) gfx.glow(ctx, px, py, 22, R.orange[5]);
        gfx.rect(ctx, px, py, 4 + i % 3, 3 + i % 2, R.steel[2 + i % 3]);
      }
      // Zhurr's escape pod heads for the surface.
      if (t > 150 && t < 420) {
        const k = (t - 150) / 270;
        const px = CX + 40 + k * 70, py = 90 + k * 150;
        gfx.glow(ctx, px, py, Math.round(16 - k * 10), R.red[5]);
        gfx.disc(ctx, px, py, 5 - k * 4, R.gold[6]);
      }
    }

    // Dawn over the camp: the fences fall and the transports leave.
    function freedCamp(t) {
      for (let i = 0; i < 12; i++) {
        const band = i < 4 ? R.dusk[i + 2] : i < 8 ? R.ember[i - 2] : R.orange[Math.min(5, i - 7)];
        gfx.rect(ctx, 0, i * 26, W, 26, band);
      }
      const sun = 340 - Math.min(90, t * 0.3);
      gfx.glow(ctx, CX, sun, 150, R.orange[4]);
      gfx.disc(ctx, CX, sun, 46, R.gold[6]);
      gfx.rect(ctx, 0, 312, W, H - 312, R.night[1]);
      for (let x = 30; x < W; x += 64) {
        const fallen = t > 60 + x / 8;
        if (fallen) gfx.rect(ctx, x, 350, 46, 6, R.gun[3]);
        else {
          gfx.rect(ctx, x, 290, 6, 66, R.gun[3]);
          gfx.rect(ctx, x, 304, 64, 3, R.gun[3]);
          gfx.rect(ctx, x, 326, 64, 3, R.gun[3]);
        }
      }
      // The prisoners walk out, and some of them wave.
      for (let i = 0; i < 26; i++) {
        const px = ((i * 71) % 900) + 30 + Math.min(t, 400) * (0.1 + (i % 4) * 0.04);
        const py = 362 + (i % 3) * 9, step = Math.floor((t + i * 9) / 10) % 2;
        gfx.rect(ctx, px, py, 6, 6, R.rust[5]);
        gfx.rect(ctx, px - 1, py + 6, 8, 11, i % 3 ? R.orange[4] : R.teal[4]);
        gfx.rect(ctx, px + (step ? 0 : -1), py + 17, 3, 6, R.gun[5]);
        gfx.rect(ctx, px + (step ? 4 : 5), py + 17, 3, 6, R.gun[5]);
        if (i % 5 === 0 && step) gfx.rect(ctx, px + 7, py - 2, 3, 9, R.rust[5]);
      }
      for (let i = 0; i < 5; i++) {
        const k = t - i * 50;
        if (k < 0) continue;
        const px = 100 + i * 170 + k * 0.6, py = 360 - k * (0.55 + (i % 3) * 0.12);
        gfx.blit(ctx, sprites.transport[Math.floor(t / 10) % 2], px, py);
        gfx.glow(ctx, px - 40, py, 14, R.gold[4]);
      }
    }

    function victory(mission, t, lines, time) {
      if (mission === 0) freedOrbit(t);
      else freedCamp(t);
      ctx.globalAlpha = 0.82;
      gfx.rect(ctx, 0, 392, W, H - 392, R.night[0]);
      ctx.globalAlpha = 1;
      if (t > 30) screens.center('MISSION COMPLETE', 20, [R.hull[7], R.hull[7], R.cyan[7], R.cyan[6], R.cyan[5], R.cyan[4], R.cyan[3]], 6);
      // Two lines at a time fit under the picture.
      const page = Math.min(Math.ceil(lines.length / 2) - 1, Math.floor(t / 300));
      dialogue(lines.slice(page * 2, page * 2 + 2), t - 60 - page * 300 + (page ? 60 : 0), 404, time);
      if (t > C.flow.victoryGuard && Math.floor(time / 30) % 2) {
        screens.text('FIRE TO SKIP', W - 170, H - 22, R.steel[4]);
      }
    }

    function result(mission, world, t, settings, time) {
      const m = SL.story.MISSIONS[mission], bonus = world.bonus;
      const k = SL.world.clamp((t - 40) / 180, 0, 1);
      screens.center('MISSION ' + (mission + 1) + ' RESULT', 30, R.cyan[6], 5);
      screens.box(160, 90, W - 320, 340);
      const line = (label, value, row, color) => {
        screens.text(label, 186, row, color, 3);
        if (value !== '') screens.text(value, W - 186 - font.width(value, 3), row, color, 3);
      };
      line(m.title, 'DONE', 114, R.hull[7]);
      const got = world.goals[m.goal] || 0;
      line(m.goalName, got + '/' + m.goalTotal, 154, got === m.goalTotal ? R.green[6] : R.gold[5]);
      line('BONUS GOAL', String(Math.round(bonus.goalPoints * k)), 194, R.green[6]);
      line('SHIPS LEFT X' + bonus.lives, String(Math.round(bonus.lifePoints * k)), 234, R.teal[6]);
      line('PARTS BROKEN X' + bonus.parts, String(Math.round(bonus.partPoints * k)), 274, R.orange[6]);
      const before = world.score.points - bonus.lifePoints - bonus.partPoints - bonus.goalPoints;
      const total = before + Math.round((bonus.lifePoints + bonus.partPoints + bonus.goalPoints) * k);
      line('SCORE', String(total).padStart(7, '0'), 334, R.gold[7]);
      const next = SL.story.MISSIONS[mission + 1];
      if (m.ending) screens.center(m.ending, 385, Math.floor(time / 20) % 2 ? R.red[6] : R.gold[6], 4);
      else if (next) screens.center('NEXT: ' + next.title, 390, R.steel[6], 3);
      if (m.ending) screens.center('NEXT TIME: ZHURR\'S FLEET', 446, R.steel[5]);
      else screens.center('YOUR EQUIPMENT COMES WITH YOU', 446, R.steel[5]);
      if (t > 90) screens.center('PRESS ' + SL.keys.name(settings.keys.fire) + ' TO CONTINUE', 500, Math.floor(time / 30) % 2 ? R.steel[6] : R.steel[4]);
    }

    return { radio, briefing, victory, result, portrait };
  }

  SL.storyArt = { create, PAINTERS };
})(globalThis.SL || (globalThis.SL = {}));

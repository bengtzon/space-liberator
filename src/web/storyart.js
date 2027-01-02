// How the story looks: portraits, the radio box, briefings, victory scenes and results.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const art = SL.art;
  const gfx = SL.gfx;
  const font = SL.font;
  const W = C.ui.width, H = C.ui.height, CX = W / 2;
  const TOP = C.design.top;

  const NAME_COLORS = { mira: R.teal[6], zhurr: R.red[6], kest: R.gold[6], tavi: R.green[6], sill: R.violet[6], vesk: R.orange[6], quill: R.hull[5], grudd: R.rust[6], bellows: R.cyan[5] };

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

  // A diver with her mask pushed up and a wide grin.
  function tavi(open) {
    const p = art.painter(48, 48);
    p.rect(0, 0, 48, 48, 'deep', 0.7, { bevel: 0 });
    p.poly([[4, 48], [9, 38], [19, 34], [30, 34], [39, 38], [45, 48]], 'teal', 0.5);
    p.ellipse(24, 23, 13, 14, 'rust', 0.85, { bevel: 0.12 });
    // Short silver hair and a diving mask on the forehead.
    p.poly([[10, 22], [9, 10], [18, 4], [31, 4], [39, 11], [38, 22], [34, 12], [14, 12]], 'hull', 0.7);
    p.rect(12, 10, 24, 7, 'gun', 0.6);
    p.ellipse(18, 13, 5, 3, 'cyan', 0.7, { bevel: -0.2 });
    p.ellipse(30, 13, 5, 3, 'cyan', 0.7, { bevel: -0.2 });
    p.rect(17, 21, 4, 3, 'night', 0.5, { bevel: 0 });
    p.rect(28, 21, 4, 3, 'night', 0.5, { bevel: 0 });
    p.set(18, 21, R.hull[7]);
    p.set(29, 21, R.hull[7]);
    p.line(24, 24, 24, 27, R.rust[3]);
    if (open) p.rect(19, 30, 11, 5, 'ember', 0.8, { bevel: 0 });
    else p.line(19, 31, 29, 31, R.rust[2]);
    p.line(20, 30, 28, 30, R.hull[7]);
    p.line(8, 40, 16, 47, R.gold[5]);
    return p.img;
  }

  // The Matron: a high bun, half-moon glasses, a smile that does not move much.
  function sill(open) {
    const p = art.painter(48, 48);
    p.rect(0, 0, 48, 48, 'dusk', 0.7, { bevel: 0 });
    p.poly([[3, 48], [9, 36], [20, 33], [28, 33], [39, 36], [45, 48]], 'gun', 0.5);
    p.poly([[18, 33], [24, 42], [30, 33]], 'hull', 0.75);
    p.ellipse(24, 7, 9, 7, 'smoke', 0.6);
    p.ellipse(24, 23, 11, 13, 'hull', 0.72, { bevel: 0.12 });
    p.poly([[12, 24], [12, 12], [24, 8], [36, 12], [36, 24], [32, 14], [24, 13], [16, 14]], 'smoke', 0.6);
    p.line(16, 21, 22, 21, R.gold[5]);
    p.line(26, 21, 32, 21, R.gold[5]);
    p.line(22, 21, 26, 21, R.gold[3]);
    p.rect(18, 22, 3, 2, 'night', 0.4, { bevel: 0 });
    p.rect(28, 22, 3, 2, 'night', 0.4, { bevel: 0 });
    p.line(24, 24, 23, 28, R.hull[3]);
    if (open) p.rect(21, 31, 7, 2, 'ember', 0.5, { bevel: 0 });
    else {
      p.line(20, 31, 28, 31, R.red[2]);
      p.set(19, 30, R.red[2]);
      p.set(29, 30, R.red[2]);
    }
    p.sphere(24, 37, 2.5, 'gold', 0.8);
    return p.img;
  }

  // Proprietor Vesk: a tall white headcloth, a thin moustache, a very pleased smile and a
  // gold tooth, with the little hourglass that the hours are sold by.
  function vesk(open) {
    const p = art.painter(48, 48);
    p.rect(0, 0, 48, 48, 'rust', 0.6, { bevel: 0 });
    p.poly([[4, 48], [10, 37], [20, 33], [29, 33], [39, 37], [45, 48]], 'teal', 0.55);
    p.line(22, 34, 16, 47, R.gold[5]);
    p.line(27, 34, 33, 47, R.gold[5]);
    p.ellipse(24, 23, 11, 13, 'rust', 0.8, { bevel: 0.12 });
    p.ellipse(24, 9, 14, 9, 'hull', 0.8);
    p.rect(11, 12, 26, 4, 'violet', 0.6, { bevel: 0 });
    p.lamp(24, 12, 'gold', true);
    // Eyes shut in contentment.
    p.line(16, 21, 21, 20, R.rust[1]);
    p.line(27, 20, 32, 21, R.rust[1]);
    p.line(23, 23, 22, 27, R.rust[3]);
    p.line(15, 30, 22, 28, R.night[1]);
    p.line(26, 28, 33, 30, R.night[1]);
    if (open) p.rect(20, 31, 9, 4, 'ember', 0.6, { bevel: 0 });
    else p.line(19, 32, 29, 32, R.rust[1]);
    p.set(26, open ? 31 : 32, R.gold[7]);
    p.poly([[38, 36], [46, 36], [42, 41]], 'gold', 0.8);
    p.poly([[42, 41], [46, 46], [38, 46]], 'gold', 0.6);
    return p.img;
  }

  // A narrow, tidy head: flat hair, round spectacles with cold glass, a high collar.
  function quill(open) {
    const p = art.painter(48, 48);
    p.rect(0, 0, 48, 48, 'night', 0.7, { bevel: 0 });
    p.poly([[6, 48], [12, 39], [19, 35], [29, 35], [36, 39], [42, 48]], 'gun', 0.6);
    p.poly([[19, 35], [24, 44], [29, 35]], 'hull', 0.9);
    p.ellipse(24, 22, 10, 15, 'hull', 0.6, { bevel: 0.1 });
    p.poly([[14, 18], [13, 9], [20, 5], [31, 6], [36, 11], [34, 18], [31, 11], [18, 12]], 'smoke', 0.6);
    for (const x of [18, 30]) {
      p.ellipse(x, 21, 5, 5, 'gold', 0.8, { bevel: 0 });
      p.ellipse(x, 21, 3, 3, 'cyan', 0.8, { bevel: -0.2 });
    }
    p.line(22, 21, 26, 21, R.gold[5]);
    p.line(24, 24, 23, 29, R.hull[2]);
    if (open) p.rect(21, 32, 7, 3, 'night', 0.6, { bevel: 0 });
    else p.line(20, 33, 28, 33, R.hull[2]);
    return p.img;
  }

  // A broad, ruddy head: a great dark beard, a smith's cap and a heavy gold chain.
  function grudd(open) {
    const p = art.painter(48, 48);
    p.rect(0, 0, 48, 48, 'ember', 0.7, { bevel: 0 });
    p.rect(0, 34, 48, 14, 'ember', 0.85, { bevel: 0 });
    p.poly([[1, 48], [6, 37], [17, 32], [31, 32], [42, 37], [47, 48]], 'red', 0.46);
    p.ellipse(24, 21, 14, 14, 'rust', 0.76, { bevel: 0.14 });
    p.poly([[8, 14], [11, 4], [24, 1], [37, 4], [40, 14]], 'gun', 0.5);
    p.rect(7, 12, 34, 4, 'gold', 0.5);
    for (const x of [17, 31]) {
      p.line(x - 4, 18, x + 3, 19, R.smoke[1]);
      p.rect(x - 2, 21, 4, 3, 'night', 0.6, { bevel: 0 });
      p.set(x - 1, 21, R.gold[7]);
    }
    p.sphere(24, 26, 4, 'rust', 0.72);
    p.poly([[10, 25], [19, 29], [29, 29], [38, 25], [35, 39], [24, 46], [13, 39]], 'smoke', 0.36);
    for (const x of [17, 21, 27, 31]) p.line(x, 34, x + (x < 24 ? -1 : 1), 41, R.smoke[4]);
    if (open) p.rect(19, 30, 10, 5, 'night', 0.5, { bevel: 0 });
    else p.line(20, 31, 28, 31, R.rust[2]);
    for (let x = 10; x <= 38; x += 5) p.sphere(x, 44 - Math.abs(24 - x) / 4 + 2, 2, 'gold', 0.65);
    return p.img;
  }

  // A round, short-winded landlord: rosy cheeks, thin white hair, a tall hat, a high
  // collar and a great gold watch chain for counting breaths.
  function bellows(open) {
    const p = art.painter(48, 48);
    p.rect(0, 0, 48, 48, 'cyan', 0.62, { bevel: 0 });
    p.ellipse(9, 38, 12, 6, 'hull', 0.9, { bevel: 0 });
    p.poly([[1, 48], [5, 36], [16, 31], [32, 31], [43, 36], [47, 48]], 'violet', 0.48);
    p.poly([[17, 31], [31, 31], [24, 42]], 'hull', 0.86);
    p.ellipse(24, 22, 15, 13, 'rust', 0.88, { bevel: 0.14 });
    p.rect(13, 2, 22, 10, 'gun', 0.4);
    p.rect(8, 11, 32, 3, 'gun', 0.5);
    p.rect(13, 9, 22, 2, 'red', 0.6, { bevel: 0 });
    for (const x of [9, 39]) p.sphere(x, 20, 4, 'hull', 0.8);
    for (const x of [18, 30]) {
      p.line(x - 3, 17, x + 2, 16, R.hull[3]);
      p.rect(x - 1, 20, 3, 2, 'night', 0.6, { bevel: 0 });
    }
    for (const x of [13, 35]) p.sphere(x, 26, 3, 'red', 0.72);
    p.sphere(24, 25, 3.5, 'rust', 0.8);
    p.poly([[15, 29], [24, 27], [33, 29], [24, 31]], 'hull', 0.82);
    if (open) p.ellipse(24, 33, 4, 3, 'night', 0.5, { bevel: 0 });
    else p.line(21, 33, 27, 33, R.red[3]);
    for (let x = 14; x <= 34; x += 4) p.sphere(x, 43 + Math.abs(24 - x) / -5 + 2, 1.6, 'gold', 0.7);
    p.sphere(35, 43, 4, 'gold', 0.62);
    return p.img;
  }

  const PAINTERS = { mira, zhurr, kest, tavi, sill, vesk, quill, grudd, bellows };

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

    // A message that has stopped the game: a large portrait and large text.
    function pause(lines, t, settings, time) {
      ctx.globalAlpha = 0.62;
      gfx.rect(ctx, 0, 0, W, H, R.night[0]);
      ctx.globalAlpha = 1;
      // As many letters as fit beside the portrait (each is 18 pixels wide).
      const rows = lines.map(([who, say]) => [who, SL.story.wrap(say.toUpperCase(), Math.floor((W - 120 - 224) / 18))]);
      const height = rows.reduce((sum, [, text]) => sum + 40 + text.length * 30, 0) + 70;
      const x = 60, y = Math.round((H - height) / 2);
      screens.box(x, y, W - 120, height);
      const speaker = lines[0][0];
      portrait(speaker, x + 28, y + 28, 3, t < 60, time);
      let rowY = y + 24;
      for (const [who, text] of rows) {
        screens.text(SL.story.PEOPLE[who].name, x + 200, rowY, NAME_COLORS[who], 3);
        rowY += 30;
        for (const line of text) {
          screens.text(line, x + 200, rowY, R.hull[7], 3);
          rowY += 30;
        }
        rowY += 10;
      }
      if (t > C.flow.dialogGuard) {
        screens.center('PRESS ' + SL.keys.label(settings, 'fire') + (settings.padShown ? '' : ' OR ENTER') + ' TO CONTINUE', y + height - 30,
          Math.floor(time / 30) % 2 ? R.gold[7] : R.gold[5]);
      }
    }

    // How much that matters is in a box at height `at`, or on its way there: enemies and
    // shots, now and within the next second.
    function crowd(world, at, h) {
      const here = (x, y) => x * W / C.width < 578 && x > 0 && y * H / C.height > at - 12 && y * H / C.height < at + h + 12;
      let sum = 0;
      const weigh = (o, vx, vy, worth) => {
        for (let t = 0; t <= 60; t += 15) {
          if (!here(o.x + vx * t, o.y + vy * t)) continue;
          sum += t ? worth : worth * 2;
          return;
        }
      };
      for (const b of world.bullets || []) weigh(b, b.vx || 0, b.vy || 0, 2);
      for (const e of world.enemies || []) weigh(e, -2, 0, 1);
      // What a boss has marked to throw, and the line of a beam that is aimed this way.
      for (const m of world.boss && world.boss.marks || []) for (const [x, y, vx, vy] of m.shots) weigh({ x, y }, vx, vy, 1);
      for (const b of world.beams || []) {
        if (b.friendly) continue;
        for (let d = 0; d < SL.sun.BEAM.reach; d += 80) {
          if (!here(b.x + Math.cos(b.angle) * d, b.y + Math.sin(b.angle) * d)) continue;
          sum += 6;
          break;
        }
      }
      return sum;
    }

    // Where the radio box lies: at the top or at the bottom, whichever has least going on
    // when a line begins. During a line it moves at most once, so it does not jump.
    let low = false, spoken, moved = false;
    function radioPlace(world, h, hint, line) {
      const top = TOP + 46, bottom = C.design.bottom - h - (hint ? 46 : 8);
      const fresh = line !== spoken;
      if (fresh) {
        spoken = line;
        moved = false;
      }
      if (world && world.ship.alive) {
        const y = world.ship.y * H / C.height, x = world.ship.x * W / C.width;
        const inside = at => x < 578 + 60 && y > at - 34 && y < at + h + 34;
        const weight = at => (inside(at) ? 1000 : 0) + crowd(world, at, h);
        const here = weight(low ? bottom : top), there = weight(low ? top : bottom);
        if (fresh) {
          if (there < here) low = !low;
        } else if (!moved && (here >= 1000 && there < 1000 || here - there >= 6)) {
          low = !low;
          moved = line !== undefined;
        }
      }
      return low ? bottom : top;
    }

    // A box on the left, out of the ship's way. It turns see-through when something is
    // behind it.
    function radio(current, world, time, hint) {
      if (!current) return;
      const x = 8, w = 570;
      const lines = SL.story.wrap(current.text, 27);
      const h = Math.max(84, 36 + lines.length * 27);
      const y = radioPlace(world, h, hint, current);
      const behind = world && [world.ship, ...world.enemies, ...world.bullets]
        // Things on the field are placed in field pixels; the box is in text pixels.
        .some(o => o.x * W / C.width < x + w + 20 && o.y * H / C.height < y + h + 16 && o.y * H / C.height > y - 16);
      // The box thins out so the fight shows through; the words stay readable.
      // Against the bright sky of Solm it keeps a little more, so the words can be read.
      ctx.globalAlpha = !behind ? 0.88 : world && SL.sun.active(world) ? 0.45 : 0.18;
      gfx.rect(ctx, x, y, w, h, R.night[1]);
      gfx.rect(ctx, x, y, w, 2, R.teal[3]);
      gfx.rect(ctx, x, y + h - 2, w, 2, R.teal[2]);
      ctx.globalAlpha = behind ? 0.75 : 1;
      portrait(current.who, x + 8, y + 11, 1, current.shown < current.text.length, time);
      screens.text(SL.story.PEOPLE[current.who].name, x + 66, y + 8, NAME_COLORS[current.who]);
      let left = current.shown;
      lines.forEach((line, i) => {
        if (left > 0) screens.text(line.slice(0, left), x + 66, y + 30 + i * 27, R.hull[7], 3);
        left -= line.length + 1;
      });
      ctx.globalAlpha = 1;
    }

    // Lines of dialogue that appear one after another. t counts from the first. When they
    // are read aloud, `read` says how far the voice has come. If they do not all fit above
    // `bottom`, the oldest scroll away.
    function dialogue(lines, t, y, time, read, bottom) {
      let start = 0;
      const rows = [];
      for (let i = 0; i < lines.length; i++) {
        const [who, say] = lines[i];
        const upper = say.toUpperCase();
        const visible = read ? i < read.count : t >= start;
        const since = read ? (i < read.count - 1 ? Infinity : read.since) : t - start;
        if (visible) {
          const wrapped = SL.story.wrap(upper, 64);
          rows.push({ who, upper, wrapped, height: Math.max(50, 24 + wrapped.length * 18),
            shown: Math.max(0, Math.floor(since * 0.9)) });
        }
        start += upper.length / 0.9 + 30;
      }
      const height = () => rows.reduce((sum, row) => sum + row.height, 0);
      while (bottom && rows.length > 1 && y + height() > bottom) rows.shift();
      let rowY = y;
      for (const row of rows) {
        portrait(row.who, 90, rowY, 1, row.shown < row.upper.length, time);
        screens.text(SL.story.PEOPLE[row.who].name, 152, rowY + 2, NAME_COLORS[row.who]);
        let left = row.shown;
        row.wrapped.forEach((line, k) => {
          if (left > 0) screens.text(line.slice(0, left), 152, rowY + 22 + k * 18, R.hull[7]);
          left -= line.length + 1;
        });
        rowY += row.height;
      }
    }

    // A small map with the way the mission goes.
    function map(mission, x, y, time) {
      screens.box(x, y, 320, 150);
      const kind = SL.story.MISSIONS[mission].art;
      if (kind === 'deep') {
        gfx.rect(ctx, x + 4, y + 4, 312, 26, R.hull[4]);
        for (let i = 0; i < 20; i++) gfx.rect(ctx, x + 4 + i * 16, y + 30, 12, 6 + (i * 7) % 12, R.hull[3]);
        for (let i = 0; i < 16; i++) gfx.rect(ctx, x + 6 + i * 20, y + 144 - (i * 29) % 34, 14, 2 + (i * 29) % 34, R.deep[3]);
        gfx.disc(ctx, x + 256, y + 92, 20, R.olive[3]);
      } else if (kind === 'dunes') {
        gfx.rect(ctx, x + 4, y + 4, 312, 142, R.blue[4]);
        gfx.disc(ctx, x + 270, y + 30, 14, R.gold[6]);
        for (let i = 0; i < 6; i++) gfx.disc(ctx, x + 40 + i * 48, y + 150 - (i * 17) % 22, 34, i % 2 ? R.hull[5] : R.hull[6]);
        gfx.rect(ctx, x + 4, y + 132, 312, 14, R.hull[6]);
        for (const [dx, tone] of [[70, R.red[4]], [96, R.teal[4]], [122, R.orange[5]]]) {
          for (let k = 0; k < 18; k += 3) gfx.rect(ctx, x + dx - k / 2 - 3, y + 96 + k, k + 6, 3, tone);
        }
        gfx.rect(ctx, x + 252, y + 66, 14, 66, R.rust[3]);
        gfx.disc(ctx, x + 259, y + 62, 11, R.gold[4]);
      } else if (kind === 'forge') {
        gfx.rect(ctx, x + 4, y + 4, 312, 142, R.ember[3]);
        for (let i = 0; i < 13; i++) {
          const h = 24 + (i * 37) % 52;
          gfx.rect(ctx, x + 6 + i * 24, y + 118 - h, 20, h + 10, R.smoke[1]);
          gfx.rect(ctx, x + 6 + i * 24, y + 118 - h, 3, h + 10, R.smoke[3]);
        }
        gfx.rect(ctx, x + 4, y + 118, 312, 28, R.red[2]);
        gfx.rect(ctx, x + 4, y + 118, 312, 3, R.gold[5]);
        for (let i = 0; i < 9; i++) gfx.rect(ctx, x + 16 + i * 34, y + 128 + (i * 7) % 12, 18, 3, R.orange[4]);
        gfx.rect(ctx, x + 236, y + 40, 44, 78, R.smoke[3]);
        gfx.rect(ctx, x + 268, y + 16, 12, 24, R.smoke[3]);
        gfx.rect(ctx, x + 246, y + 78, 24, 22, R.orange[5]);
        for (let k = 0; k < 4; k++) gfx.rect(ctx, x + 248 + k * 6, y + 78, 2, 22, R.night[1]);
      } else if (kind === 'sky') {
        gfx.rect(ctx, x + 4, y + 4, 312, 142, R.blue[5]);
        for (let i = 0; i < 9; i++) gfx.disc(ctx, x + 30 + i * 32, y + 132 - (i * 13) % 14, 20, i % 2 ? R.hull[6] : R.hull[7]);
        gfx.rect(ctx, x + 4, y + 132, 312, 14, R.hull[6]);
        for (const [dx, dy, r, tone] of [[64, 44, 18, R.red[5]], [150, 36, 22, R.gold[5]], [248, 50, 26, R.violet[5]]]) {
          gfx.disc(ctx, x + dx, y + dy, r, tone);
          gfx.rect(ctx, x + dx - 9, y + dy + r, 1, 18, R.rust[2]);
          gfx.rect(ctx, x + dx + 8, y + dy + r, 1, 18, R.rust[2]);
          gfx.rect(ctx, x + dx - 18, y + dy + r + 16, 36, 8, R.rust[3]);
          gfx.rect(ctx, x + dx - 10, y + dy + r + 8, 10, 8, R.orange[5]);
        }
      } else if (kind === 'city') {
        for (let i = 0; i < 12; i++) {
          const h = 30 + (i * 41) % 60;
          gfx.rect(ctx, x + 12 + i * 25, y + 146 - h, 18, h, R.gun[3]);
          gfx.rect(ctx, x + 18 + i * 25, y + 152 - h, 5, 6, R.gold[5]);
        }
        gfx.disc(ctx, x + 256, y + 52, 30, R.gold[4]);
        gfx.disc(ctx, x + 256, y + 52, 24, R.hull[6]);
        gfx.rect(ctx, x + 254, y + 34, 4, 20, R.night[1]);
        gfx.rect(ctx, x + 254, y + 50, 16, 4, R.night[1]);
      } else if (kind === 'fleet') {
        for (let i = 0; i < 26; i++) gfx.disc(ctx, x + 70 + (i * 29) % 90, y + 14 + (i * 53) % 122, 2 + i % 4, R.rust[3 + i % 2]);
        for (const [dx, dy, w] of [[180, 30, 46], [196, 112, 58], [228, 56, 74]]) {
          gfx.rect(ctx, x + dx, y + dy, w, 12, R.steel[3]);
          gfx.rect(ctx, x + dx + w * 0.5, y + dy - 7, w * 0.25, 7, R.steel[2]);
          gfx.rect(ctx, x + dx + 6, y + dy + 4, w - 12, 2, R.gold[5]);
        }
      } else if (kind === 'orbit') {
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

    // settings is null in the demo, which tells the story only.
    function briefing(mission, t, settings, time, read) {
      const m = SL.story.MISSIONS[mission];
      screens.text('MISSION ' + (mission + 1), 70, 22, R.orange[6], 3);
      screens.text(m.title, 70, 52, R.hull[7], 5);
      screens.text(m.place, 70, 100, R.steel[6]);
      map(mission, 570, 20, time);
      screens.box(70, 184, W - 140, 58);
      screens.text(m.objective, 88, 196, R.gold[7]);
      screens.text(m.bonus, 88, 218, R.green[6]);
      // In the demo the coin box lies below, and nothing may lean against it.
      const lines = settings ? SL.story.briefingLines(mission, settings) : m.briefing;
      dialogue(lines, t, 250, time, read, settings ? 504 : 430);
      if (settings && Math.floor(time / 30) % 2) {
        screens.center('PRESS ' + SL.keys.label(settings, 'fire') + ' TO SKIP', 510, R.steel[5]);
      }
    }

    // The great dial of Horol slows and stops, and the windows of the city light up.
    function freedCity(t) {
      gfx.rect(ctx, 0, 0, W, H, R.night[1]);
      const cx = W / 2, cy = 180;
      gfx.disc(ctx, cx, cy, 130, R.rust[3]);
      gfx.disc(ctx, cx, cy, 116, t > 240 ? R.hull[5] : R.gold[5]);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        gfx.rect(ctx, cx + Math.cos(a) * 100 - 4, cy + Math.sin(a) * 100 - 4, 8, 8, R.night[1]);
      }
      // The hands run, ever slower, and then stand.
      const k = Math.min(240, t), turn = k * k / 480 - k;
      for (const [speed, length] of [[1 / 9, 90], [1 / 80, 60]]) {
        const a = -turn * speed - Math.PI / 2;
        for (let d = 0; d < length; d += 4) gfx.rect(ctx, cx + Math.cos(a) * d - 3, cy + Math.sin(a) * d - 3, 7, 7, R.night[1]);
      }
      for (let i = 0; i < 24; i++) {
        const h = 60 + (i * 47) % 130, x = i * 41;
        gfx.rect(ctx, x, 390 - h, 34, h, R.gun[2]);
        for (let y = 390 - h + 10; y < 380; y += 22) {
          if (t > 260 + (i * 31 + y) % 200) gfx.rect(ctx, x + 12, y, 9, 10, R.gold[6]);
        }
      }
    }

    // The mountain of Cindra: the great forge goes cold, and small fires are lit in the
    // houses below, one after another.
    function freedForge(t) {
      gfx.rect(ctx, 0, 0, W, H, R.night[1]);
      for (let y = 0; y < 200; y += 10) gfx.rect(ctx, 0, 190 + y, W, 10, R.ember[Math.min(5, Math.floor(y / 36))]);
      for (let x = 0; x < W; x += 12) {
        const h = Math.max(20, 210 - Math.abs(x - W / 2) * 0.55) + (x * 7) % 19;
        gfx.rect(ctx, x, 390 - h, 12, h, R.smoke[1]);
        gfx.rect(ctx, x, 390 - h, 12, 4, R.smoke[3]);
        gfx.rect(ctx, x, 390 - h, 3, h, R.smoke[2]);
      }
      // The forge on the top, whose fire dies.
      const cold = SL.world.clamp((t - 60) / 240, 0, 1);
      // Smoke that thins out as the fire goes.
      ctx.globalAlpha = 0.35 * (1 - cold) + 0.06;
      for (let i = 0; i < 5; i++) {
        const k = (t / 2 + i * 14) % 70;
        gfx.disc(ctx, W / 2 + 40 + k * 0.6 + Math.sin(i * 3 + t / 40) * 5, 62 - k * 0.6, 7 + Math.round(k / 6), R.smoke[4]);
      }
      ctx.globalAlpha = 1;
      gfx.blit(ctx, SL.kit.pic(gfx, 'greatforge', 150, 134, p => {
        p.poly([[100, 6], [122, 6], [126, 70], [96, 70]], 'smoke', 0.46);
        p.rect(96, 4, 30, 9, 'rust', 0.5);
        p.rect(98, 36, 27, 6, 'rust', 0.46);
        p.poly([[6, 74], [40, 40], [74, 60], [108, 46], [144, 74]], 'rust', 0.34);
        p.rect(10, 72, 130, 60, 'smoke', 0.42);
        p.rect(4, 70, 142, 8, 'rust', 0.5);
        for (let k = 22; k < 130; k += 30) {
          p.ellipse(k + 8, 94, 10, 10, 'gun', 0.3);
          p.rect(k - 2, 94, 20, 32, 'gun', 0.3);
        }
        for (let k = 14; k < 140; k += 20) p.sphere(k, 80, 2.5, 'gold', 0.6);
        for (const x of [10, 136]) p.rect(x, 78, 6, 54, 'smoke', 0.6);
        SL.kit.wear(p, 150, 132, 'smoke', 61);
      }), W / 2, 122);
      // The four mouths of the forge go dark one by one.
      for (let k = 0; k < 4; k++) {
        const x = W / 2 - 75 + 22 + k * 30;
        if (cold > (k + 1) / 5) continue;
        gfx.disc(ctx, x + 8, 149, 7, R.orange[5]);
        gfx.rect(ctx, x + 1, 149, 15, 30, R.orange[4]);
        gfx.rect(ctx, x + 5, 156, 7, 23, R.gold[6]);
      }
      if (cold < 1) gfx.glow(ctx, W / 2, 160, 100, R.orange[3], 1 - cold);
      for (let i = 0; i < 36; i++) {
        const x = 30 + (i * 263) % (W - 60), y = 330 + (i * 53) % 56;
        gfx.rect(ctx, x - 9, y - 12, 18, 14, R.gun[3]);
        for (let k = 0; k < 8; k += 2) gfx.rect(ctx, x - 11 + k * 1.4, y - 14 - k, 22 - k * 2.8, 2, R.rust[3]);
        if (t <= 200 + (i * 37) % 300) continue;
        gfx.rect(ctx, x - 3, y - 8, 7, 8, R.gold[6]);
        gfx.glow(ctx, x, y - 4, 14, R.gold[4], 0.6);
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

    // Orune in full light, the fleet in pieces and fireworks over it all.
    function freedFleet(t) {
      const y = 215;
      gfx.glow(ctx, CX, y, 225, R.blue[2]);
      gfx.blit(ctx, planet(true), CX, y);
      for (let i = 0; i < 46; i++) {
        const side = i % 2 ? 1 : -1;
        const px = CX + side * (170 + (i * 67) % 300) + side * t * 0.06 * (1 + i % 3);
        const py = 60 + (i * 83) % 320 + Math.sin(t / 70 + i) * 8;
        gfx.rect(ctx, px, py, 6 + i % 9 * 3, 4 + i % 4 * 2, R.steel[2 + i % 3]);
        gfx.rect(ctx, px, py, 6 + i % 9 * 3, 1, R.steel[5]);
      }
      const colors = [R.gold[6], R.cyan[6], R.green[6], R.red[6], R.violet[6]];
      for (let n = 0; n < 6; n++) {
        const k = (t + n * 37) % 130, round = Math.floor((t + n * 37) / 130);
        if (t < 90 || k > 60) continue;
        const px = 90 + ((round * 211 + n * 163) % (W - 180)), py = 70 + ((round * 97 + n * 59) % 220);
        for (let i = 0; i < 18; i++) {
          const a = i / 18 * Math.PI * 2;
          gfx.rect(ctx, px + Math.cos(a) * k, py + Math.sin(a) * k + k * k / 180, k < 40 ? 4 : 2, k < 40 ? 4 : 2, colors[(n + round) % colors.length]);
        }
      }
    }

    // Light comes back to the city under the ice, one window at a time.
    function freedSea(t) {
      for (let i = 0; i < 16; i++) gfx.rect(ctx, 0, i * 26, W, 26, i < 3 ? R.cyan[6 - i] : i < 8 ? R.teal[Math.max(1, 6 - (i - 2))] : R.deep[2]);
      for (let i = 0; i < 7; i++) gfx.glow(ctx, 90 + i * 140 + Math.sin(t / 90 + i) * 20, 40, 90, R.cyan[4]);
      for (let i = 0; i < 10; i++) {
        const x = i * 98 + 10, h = 90 + (i * 57) % 110, top = 392 - h;
        gfx.rect(ctx, x, top, 74, h, R.night[2]);
        gfx.disc(ctx, x + 37, top, 37, R.night[2]);
        for (let k = 0; k < 12; k++) {
          const lit = t > 40 + ((i * 13 + k * 31) % 260);
          gfx.rect(ctx, x + 10 + (k % 3) * 22, top + 6 + (k >> 2) * 22 + (k % 2) * 4, 8, 11, lit ? R.gold[5 + (k % 2)] : R.night[1]);
        }
      }
      // Bubbles, like a song going up.
      for (let i = 0; i < 40; i++) {
        const px = (i * 127) % W + Math.sin(t / 30 + i) * 14, py = 392 - ((t * (0.6 + (i % 4) * 0.25) + i * 53) % 400);
        gfx.disc(ctx, px, py, 2 + i % 4, R.cyan[6]);
        gfx.disc(ctx, px - 1, py - 1, 1, R.hull[7]);
      }
    }

    // Solm after noon: a gentle sun, cloth raised over every street and water carried.
    function freedDunes(t) {
      for (let i = 0; i < 16; i++) gfx.rect(ctx, 0, i * 26, W, 26, i < 4 ? R.violet[3 + (i >> 1)] : i < 9 ? R.blue[Math.min(5, i - 2)] : R.gold[4]);
      gfx.glow(ctx, 720, 130 + Math.min(110, t / 5), 60, R.gold[5]);
      gfx.disc(ctx, 720, 130 + Math.min(110, t / 5), 28, R.gold[6]);
      for (let i = 0; i < 8; i++) gfx.disc(ctx, i * 140 + 30, 430 - (i * 31) % 40, 110, i % 2 ? R.hull[5] : R.hull[6]);
      gfx.rect(ctx, 0, 350, W, 42, R.hull[6]);
      const cloth = [R.red[4], R.teal[4], R.orange[5], R.violet[5]];
      for (let i = 0; i < 12; i++) {
        const x = 30 + i * 80 + (i * 37) % 30, h = 40 + (i * 23) % 36, up = Math.min(h, Math.max(0, (t - i * 14) / 2));
        gfx.rect(ctx, x - 1, 356 - h, 3, h, R.rust[2]);
        for (let k = 0; k < up; k += 4) gfx.rect(ctx, x - k * 0.8, 356 - h + k, k * 1.6 + 4, 4, cloth[i % 4]);
      }
      // People walking out into the open.
      for (let i = 0; i < 14; i++) {
        const x = (i * 71 + t * (0.3 + i % 3 * 0.1)) % W, y = 366 + i % 3 * 8;
        gfx.rect(ctx, x, y - 14, 6, 14, R.night[1]);
        gfx.disc(ctx, x + 3, y - 18, 4, R.night[1]);
      }
    }

    // Windfall free: the sunken cities rise out of the clouds on full balloons.
    function freedSky(t) {
      SL.windArt.victory(gfx, ctx, t, W, H);
    }

    function victory(mission, t, lines, time, script) {
      const kind = SL.story.MISSIONS[mission].art;
      if (kind === 'orbit') freedOrbit(t);
      else if (kind === 'fleet') freedFleet(t);
      else if (kind === 'deep') freedSea(t);
      else if (kind === 'dunes') freedDunes(t);
      else if (kind === 'city') freedCity(t);
      else if (kind === 'forge') freedForge(t);
      else if (kind === 'sky') freedSky(t);
      else freedCamp(t);
      ctx.globalAlpha = 0.82;
      gfx.rect(ctx, 0, 392, W, H - 392, R.night[0]);
      ctx.globalAlpha = 1;
      if (t > 30) screens.center('MISSION COMPLETE', 20, [R.hull[7], R.hull[7], R.cyan[7], R.cyan[6], R.cyan[5], R.cyan[4], R.cyan[3]], 6);
      // Two lines at a time fit under the picture.
      // When they are read aloud, the pages follow the voice.
      const at = script ? Math.max(0, script.count - 1) : null;
      const page = Math.min(Math.ceil(lines.length / 2) - 1, at === null ? Math.floor(t / 300) : Math.floor(at / 2));
      const read = script && { count: script.count - page * 2, since: script.since };
      dialogue(lines.slice(page * 2, page * 2 + 2), t - 60 - page * 300 + (page ? 60 : 0), 404, time, read);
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
      if (m.ending) screens.center(m.nextTime || '', 446, R.steel[5]);
      else screens.center('YOUR EQUIPMENT COMES WITH YOU', 446, R.steel[5]);
      if (t > 90) screens.center('PRESS ' + SL.keys.label(settings, 'fire') + ' TO CONTINUE', 500, Math.floor(time / 30) % 2 ? R.steel[6] : R.steel[4]);
    }

    return { radio, radioPlace, pause, briefing, victory, result, portrait };
  }

  SL.storyArt = { create, PAINTERS };
})(globalThis.SL || (globalThis.SL = {}));

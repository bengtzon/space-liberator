// Full screens: title, coin, countdown, game over, victory, scores and the [I] pages.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;
  const font = SL.font;
  const K = () => SL.keys;
  const INK = SL.art.BASE.outline;

  const COOL = [R.hull[7], R.hull[7], R.cyan[7], R.cyan[6], R.cyan[5], R.cyan[4], R.cyan[3]];
  const WARM = [R.gold[7], R.gold[6], R.gold[5], R.orange[6], R.orange[5], R.orange[4], R.red[4]];

  const STORY = [
    ['AUTARCH ZHURR HAS SEIZED', 'THE CINDER RING STATION.'],
    ['THE PLANET ORUNE IS SEALED', 'BEHIND HIS WAR MACHINES.'],
    ['FLY THE SKYLARK.', 'BREAK THE BLOCKADE.']
  ];

  function create(ctx, sprites) {
    const worlds = [SL.background.planet(96, false), SL.background.planet(96, true)];
    function text(str, x, y, color, scale) {
      font.draw(ctx, str, x, y, color, scale, INK);
    }
    function center(str, y, color, scale, cx) {
      text(str, (cx === undefined ? C.width / 2 : cx) - font.width(str, scale) / 2, y, color, scale);
    }
    function box(x, y, w, h) {
      gfx.rect(ctx, x, y, w, h, R.night[1]);
      gfx.rect(ctx, x, y, w, 2, R.steel[4]);
      gfx.rect(ctx, x, y + h - 2, w, 2, R.steel[1]);
      gfx.rect(ctx, x, y, 2, h, R.steel[3]);
      gfx.rect(ctx, x + w - 2, y, 2, h, R.steel[1]);
    }
    const key = (settings, action) => K().name(settings.keys[action]);

    function logo(y) {
      center('SPACE', y, COOL, 7);
      center('LIBERATOR', y + 58, WARM, 7);
      gfx.rect(ctx, 134, y + 114, 372, 2, R.steel[2]);
      gfx.rect(ctx, 224, y + 114, 192, 2, R.steel[5]);
    }

    function title(flow, time) {
      const t = flow.demo.timer, total = C.flow.demoTitleSteps;
      logo(48);
      const page = Math.min(STORY.length - 1, Math.floor(t / (total / STORY.length)));
      STORY[page].forEach((line, i) => center(line, 182 + i * 20, R.hull[6], 2));
      // The ship glides past under the story.
      const x = -40 + (t / total) * (C.width + 80);
      return { x, y: 252 + Math.sin(t / 30) * 8 };
    }

    // Lies on top of every demo scene.
    function demoOverlay(flow, time) {
      const phase = (time % 100) / 100;
      const color = phase < 0.35 ? R.gold[7] : phase < 0.5 ? R.gold[5] : phase < 0.85 ? R.orange[5] : R.gold[5];
      // A dim band keeps the text readable over the demo's walls.
      ctx.globalAlpha = 0.8;
      gfx.rect(ctx, 168, 282, 304, 44, R.night[0]);
      ctx.globalAlpha = 1;
      center('INSERT [C]OIN TO PLAY', 288, color, 2);
      center('[I] INSTRUCTIONS & SETTINGS', 314, R.steel[5]);
    }

    function coin(flow) {
      const t = flow.timer;
      const cx = C.width / 2;
      box(cx - 80, 100, 160, 150);
      box(cx - 44, 160, 88, 70);
      gfx.rect(ctx, cx - 5, 172, 10, 42, R.night[0]);
      gfx.rect(ctx, cx - 7, 172, 2, 42, R.steel[6]);
      const accepted = t >= 66;
      for (const x of [cx - 64, cx + 56]) {
        gfx.rect(ctx, x, 116, 8, 8, accepted ? R.gold[6] : R.red[2]);
        if (accepted) gfx.glow(ctx, x + 4, 120, 18, R.gold[4]);
      }
      center('1 COIN  1 PLAY', 236, R.orange[5]);
      const edge = (y, h) => {
        gfx.rect(ctx, cx - 3, y, 6, h, R.gold[5]);
        gfx.rect(ctx, cx - 3, y, 2, h, R.gold[7]);
        gfx.rect(ctx, cx + 1, y, 2, h, R.gold[2]);
      };
      if (t < 45) {
        // Falls towards the slot, turning as it goes.
        const k = t / 45;
        const y = 40 + k * k * 132;
        const w = Math.max(6, Math.round(Math.abs(Math.cos(t / 6 * (1 - k))) * 40));
        if (k < 0.8) ctx.drawImage(sprites.coin[0], Math.round(cx - w / 2), Math.round(y), w, 40);
        else edge(Math.round(y), 40);
      } else if (t < 58) {
        const sink = Math.floor((t - 45) / 13 * 40);
        edge(172 + sink, 42 - sink);
        for (let i = 0; i < 8; i++) gfx.rect(ctx, cx + (i - 3.5) * (t - 43), 172 - Math.abs(i - 3.5) * 3, 3, 3, R.gold[7]);
      }
      if (accepted) center('CREDIT 1', 266, R.gold[7], 3);
      else center('INSERTING COIN', 272, R.steel[5]);
    }

    function countdown(world, settings) {
      const t = world.time;
      const n = 3 - Math.floor(t / 60);
      const pop = t % 60 < 8;
      center(String(n), pop ? 104 : 110, WARM, pop ? 13 : 11);
      center('GET READY', 214, R.cyan[6], 3);
      const k = a => key(settings, a);
      center('FIRE ' + k('fire') + '   MODULE ' + k('module') + '   BOMB ' + k('bomb') + '   [I] HELP', 252, R.steel[5]);
    }

    function paused() {
      box(220, 140, 200, 70);
      center('PAUSED', 154, R.hull[7], 3);
      center('[P] RESUME   [I] SETTINGS', 188, R.steel[5]);
    }

    const digits = n => String(n).padStart(7, '0');

    function table(list, y, highlight) {
      list.forEach((e, i) => {
        const color = i === highlight ? R.gold[7] : i < 3 ? R.cyan[6] : R.hull[5];
        const row = y + i * 17;
        text(String(i + 1).padStart(2, ' '), 222, row, color, 2);
        text(e.name, 270, row, color, 2);
        text(digits(e.score), 418 - font.width(digits(e.score), 2), row, color, 2);
      });
    }

    function gameOver(flow, time) {
      const world = flow.world;
      center(world.won ? 'WORLD LIBERATED' : 'GAME OVER', 16, world.won ? COOL : WARM, 5);
      center('YOUR SCORE  ' + digits(world.score.points), 64, R.hull[7], 2);
      center('TOP TEN', 92, R.orange[5], 2);
      table(flow.scores, 116, flow.rank);
      center('PRESS [C] TO PLAY AGAIN', 300, Math.floor(time / 30) % 2 ? R.orange[5] : R.gold[7], 2);
      center(String(SL.flow.gameOverSeconds(flow)), 332, R.steel[3]);
    }

    // The top ten between demo scenes.
    function scores(flow) {
      center('LIBERATORS OF ORUNE', 40, COOL, 4);
      table(flow.scores, 96, -1);
    }

    function entry(flow, time) {
      const e = flow.entry;
      center('A NEW HERO!', 46, WARM, 5);
      center('SCORE  ' + digits(flow.world.score.points), 104, R.hull[7], 3);
      center('ENTER YOUR INITIALS', 150, R.cyan[6], 2);
      for (let i = 0; i < 3; i++) {
        const x = 256 + i * 52;
        const on = i === e.at;
        box(x - 6, 178, 40, 56);
        const letter = SL.highscores.LETTERS[e.letters[i]];
        text(letter === ' ' ? '_' : letter, x + 2, 192, on ? R.gold[7] : R.hull[6], 5);
        if (on && Math.floor(time / 15) % 2) gfx.rect(ctx, x, 238, 28, 3, R.gold[6]);
      }
      center('UP/DOWN LETTER   LEFT/RIGHT MOVE   ' + key(flow.settings, 'fire') + ' OR ENTER CONFIRM', 264, R.steel[5]);
      center(String(Math.max(0, Math.ceil((C.flow.entrySteps - flow.timer) / 60))), 300, R.steel[3], 2);
    }

    // Orune turns from dark to bright as the station breaks up.
    function victory(flow) {
      const t = flow.timer, bonus = flow.world.bonus;
      const y = 190;
      gfx.blit(ctx, worlds[0], 320, y);
      ctx.globalAlpha = SL.world.clamp((t - 40) / 180, 0, 1);
      gfx.blit(ctx, worlds[1], 320, y);
      ctx.globalAlpha = 1;
      if (t > 60) gfx.glow(ctx, 320, y, 150, R.blue[1], Math.min(0.6, (t - 60) / 250));
      // Pieces of the blockade drift apart.
      for (let i = 0; i < 40; i++) {
        const a = i * 2.4, d = 110 + (t * (0.25 + (i % 5) * 0.09)) % 260;
        const px = 320 + Math.cos(a) * d * 1.3, py = y + Math.sin(a) * d * 0.7;
        if (t < 240 && i % 3 === 0 && (t + i * 7) % 40 < 8) gfx.glow(ctx, px, py, 16, R.orange[5]);
        gfx.rect(ctx, px, py, 3 + i % 3, 2 + i % 2, R.steel[2 + i % 3]);
      }
      gfx.blit(ctx, sprites.ship, -40 + t * 1.4, 310 - Math.sin(t / 50) * 14);
      if (t > 90) center('WORLD LIBERATED', 30, COOL, 6);
      if (t > 180) center('ORUNE IS FREE. AUTARCH ZHURR HAS FALLEN.', 82, R.hull[7], 2);
      if (t > 280 && bonus) {
        const k = SL.world.clamp((t - 300) / 180, 0, 1);
        box(150, 262, 340, 78);
        const line = (label, value, row, color) => {
          text(label, 168, row, color, 2);
          text(value, 472 - font.width(value, 2), row, color, 2);
        };
        line('SHIPS LEFT X' + bonus.lives, String(Math.round(bonus.lifePoints * k)), 272, R.green[6]);
        line('PARTS BROKEN X' + bonus.parts, String(Math.round(bonus.partPoints * k)), 292, R.orange[6]);
        const before = flow.world.score.points - bonus.lifePoints - bonus.partPoints;
        line('TOTAL', digits(before + Math.round((bonus.lifePoints + bonus.partPoints) * k)), 316, R.gold[7]);
      }
    }

    // The [I] screen.
    function menu(flow, time) {
      const m = flow.menu, settings = flow.settings;
      gfx.rect(ctx, 0, 0, C.width, C.height, R.night[0]);
      box(40, 16, 560, 328);
      const rows = SL.menu.rows(m.page);
      const current = rows[m.row];
      const pageLine = '<  ' + SL.menu.PAGES[m.page] + '  >';
      center(pageLine, 28, current === 'page' ? R.gold[7] : R.hull[6], 2);
      gfx.rect(ctx, 60, 48, 520, 1, R.steel[2]);
      if (m.page === 0) settingsPage(m, settings, rows, current);
      else if (m.page === 1) howTo(settings, time);
      else if (m.page === 2) arsenal(time);
      else enemies(time);
      center('UP/DOWN SELECT   LEFT/RIGHT CHANGE   ENTER CHOOSE   [I]/ESC CLOSE', 330, R.steel[4]);
    }

    function settingsPage(m, settings, rows, current) {
      let y = 56;
      const row = (id, label, value) => {
        const on = current === id;
        if (on) gfx.rect(ctx, 130, y - 3, 380, 13, R.blue[1]);
        text(label, 144, y, on ? R.gold[7] : R.hull[5]);
        if (value !== undefined) text(value, 496 - font.width(value), y, on ? R.gold[7] : R.cyan[6]);
        y += 15;
      };
      const slider = v => '='.repeat(v) + '.'.repeat(10 - v) + ' ' + String(v).padStart(2, ' ');
      row('music', 'MUSIC VOLUME', slider(settings.music));
      row('sound', 'SOUND VOLUME', slider(settings.sound));
      row('shake', 'SCREEN SHAKE', settings.shake ? 'ON' : 'OFF');
      const id = K().layoutOf(settings.keys);
      row('layout', 'KEY LAYOUT', id === 'custom' ? 'CUSTOM' : K().LAYOUTS[id].name);
      y += 4;
      for (const a of K().ACTIONS) {
        const waiting = m.waiting === a;
        row('key:' + a, K().ACTION_NAMES[a], waiting ? '- PRESS A KEY -' : K().name(settings.keys[a]));
      }
      y += 4;
      row('reset', 'RESET TO DEFAULTS');
      row('close', 'CLOSE');
      if (m.message) center(m.message, 314, R.orange[6]);
    }

    function howTo(settings, time) {
      const k = a => key(settings, a);
      const lines = [
        ['MOVE', k('up') + ' ' + k('left') + ' ' + k('down') + ' ' + k('right')],
        ['SHOOT', 'PRESS ' + k('fire') + '. YOUR WEAPON FIRES WITH IT.'],
        ['CHARGE', 'HOLD ' + k('fire') + ' FOR 1.2 SECONDS, THEN LET GO.'],
        ['MODULE', k('module') + ' CHANGES HOW YOUR MODULE BEHAVES.'],
        ['NOVA BOMB', k('bomb') + ' CLEARS SHOTS AND HURTS EVERYTHING.'],
        ['SYSTEM', '[C] COIN  [P]/ESC PAUSE  [M] SOUND  [F] FULL SCREEN']
      ];
      lines.forEach(([a, b], i) => {
        text(a, 66, 62 + i * 22, R.gold[6]);
        text(b, 150, 62 + i * 22, R.hull[6]);
      });
      gfx.rect(ctx, 60, 196, 520, 1, R.steel[2]);
      const notes = [
        'ONE HIT COSTS A LIFE. ONLY THE CENTRE OF YOUR SHIP CAN BE HIT.',
        'WALLS, CRATES, GATES, ENEMIES AND PINK SHOTS ALL HURT.',
        'LOSE A LIFE AND YOU RETURN TO THE LAST CHECKPOINT.',
        'QUICK KILLS MULTIPLY YOUR SCORE UP TO 8 TIMES.',
        'EXTRA LIFE AT 20000 AND THEN EVERY 50000.'
      ];
      notes.forEach((n, i) => center(n, 208 + i * 15, R.steel[6]));
      gfx.blit(ctx, sprites.ship, 320, 302);
      gfx.blit(ctx, sprites.bullet[Math.floor(time / 6) % 2], 420, 302);
      text('ENEMY SHOT', 432, 298, R.steel[5]);
    }

    function arsenal(time) {
      const entry = (img, x, y, name, desc, color) => {
        gfx.blit(ctx, img, x, y);
        text(name, x + 26, y - 9, color);
        text(desc, x + 26, y + 3, R.steel[6]);
      };
      const f = Math.floor(time / 12) % 2;
      center('WEAPONS - SAME COLOUR AGAIN RAISES THE LEVEL, MAX 3', 58, R.hull[5]);
      entry(sprites.items.laser[f], 76, 82, 'LASER', 'BOUNCES. GOOD IN TIGHT PASSAGES.', R.blue[6]);
      entry(sprites.items.missile[f], 340, 82, 'MISSILES', 'SEEK FAST, SCATTERED FOES.', R.green[6]);
      entry(sprites.items.spread[f], 76, 112, 'SPREAD', 'SHREDS SWARMS UP CLOSE.', R.gold[6]);
      entry(sprites.items.beam[f], 340, 112, 'BEAM', 'PIERCES ROWS AND ARMOUR.', R.red[6]);
      center('POWER MODULES - ONE AT A TIME', 138, R.hull[5]);
      entry(sprites.orbiter[Math.floor(time / 5) % 4], 76, 164, 'ORBITER', 'CIRCLES YOU. CLOSE OR WIDE.', R.orange[6]);
      entry(sprites.aegis[f], 340, 166, 'AEGIS', 'A SHIELD, FRONT OR REAR.', R.blue[6]);
      entry(sprites.hunterModule[f], 76, 200, 'HUNTER', 'FLIES AND SHOOTS BY ITSELF.', R.green[6]);
      text('MODULES BLOCK SHOTS, NOT BEAMS.', 340, 196, R.steel[6]);
      center('ITEMS - CARRIERS DROP THEM', 224, R.hull[5]);
      entry(sprites.items.speed[f], 76, 252, 'SPEED', 'FASTER, UP TO 3 STEPS.', R.orange[6]);
      entry(sprites.items.shield[f], 340, 252, 'SHIELD', 'TAKES ONE HIT.', R.cyan[6]);
      entry(sprites.items.bomb[f], 76, 290, 'NOVA CHARGE', 'ONE MORE SMART BOMB.', R.violet[6]);
      text('THE WEAPON ITEM CHANGES COLOUR:', 340, 282, R.steel[6]);
      text('WAIT FOR THE ONE YOU WANT.', 340, 294, R.steel[6]);
    }

    function enemies(time) {
      const t = Math.floor(time / 8);
      const list = [
        [sprites.drone[t % 4], 'DRONE', 'FLIES IN WAVES.'],
        [sprites.hunter[t % 2], 'HUNTER', 'AIMS, FLASHES, DASHES.'],
        [sprites.turretBase[0], 'TURRET', 'FLOOR AND CEILING GUN.'],
        [sprites.guard[t % 2], 'GUARD', 'FULL CHARGE OR BEAM.'],
        [sprites.miner[t % 4], 'MINER', 'LAYS MINES.'],
        [sprites.carrier[t % 4], 'CARRIER', 'UNARMED. DROPS ITEMS.'],
        [sprites.splitter[t % 4], 'SPLITTER', 'BURSTS INTO TWO SHARDS.'],
        [sprites.raider[t % 2], 'RAIDER', 'COMES FROM BEHIND.']
      ];
      list.forEach(([img, name, desc], i) => {
        const x = i % 2 ? 340 : 80, y = 82 + Math.floor(i / 2) * 50;
        gfx.blit(ctx, img, x, y);
        text(name, x + 30, y - 9, R.gold[6]);
        text(desc, x + 30, y + 3, R.steel[6]);
      });
      text('THE FOREMAN', 150, 292, R.orange[6], 2);
      text('A HEAVY LOADER HALF WAY IN.', 150, 312, R.steel[6]);
      ctx.drawImage(sprites.foreman[0], 70, 276, 46, 48);
    }

    return { STORY, text, center, box, logo, title, demoOverlay, coin, countdown, paused, gameOver, scores, entry, victory, menu };
  }

  SL.screens = { create };
})(globalThis.SL || (globalThis.SL = {}));

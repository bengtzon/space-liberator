// Full screens: title, coin, mission select, countdown, game over, scores, initials and
// the [I] pages. All text is at least twice the size of the font, to stay readable.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const R = SL.art.RAMPS;
  const gfx = SL.gfx;
  const font = SL.font;
  const W = C.ui.width, H = C.ui.height, CX = W / 2;
  const INK = SL.art.BASE.outline;

  const COOL = [R.hull[7], R.hull[7], R.cyan[7], R.cyan[6], R.cyan[5], R.cyan[4], R.cyan[3]];
  const WARM = [R.gold[7], R.gold[6], R.gold[5], R.orange[6], R.orange[5], R.orange[4], R.red[4]];

  const STORY = [
    ['AUTARCH ZHURR HAS SEIZED', 'THE CINDER RING STATION.'],
    ['THE PLANET ORUNE IS SEALED', 'BEHIND HIS WAR MACHINES.'],
    ['FLY THE SKYLARK.', 'SET ORUNE FREE.']
  ];

  function create(ctx, sprites) {
    function text(str, x, y, color, scale) {
      font.draw(ctx, str, x, y, color, scale || 2, INK);
    }
    function center(str, y, color, scale, cx) {
      scale = scale || 2;
      text(str, (cx === undefined ? CX : cx) - font.width(str, scale) / 2, y, color, scale);
    }
    function box(x, y, w, h) {
      gfx.rect(ctx, x, y, w, h, R.night[1]);
      gfx.rect(ctx, x, y, w, 3, R.steel[4]);
      gfx.rect(ctx, x, y + h - 3, w, 3, R.steel[1]);
      gfx.rect(ctx, x, y, 3, h, R.steel[3]);
      gfx.rect(ctx, x + w - 3, y, 3, h, R.steel[1]);
    }
    const key = (settings, action) => SL.keys.label(settings, action);
    // The joystick button to name, or null when the keyboard was last used.
    const pad = settings => settings.padShown;
    const digits = n => String(n).padStart(7, '0');

    function logo(y) {
      center('SPACE', y, COOL, 10);
      center('LIBERATOR', y + 84, WARM, 10);
      gfx.rect(ctx, CX - 270, y + 164, 540, 3, R.steel[2]);
      gfx.rect(ctx, CX - 140, y + 164, 280, 3, R.steel[5]);
    }

    // Returns where the ship flies past under the story.
    function title(flow) {
      const t = flow.demo.timer, total = C.flow.demoTitleSteps;
      logo(64);
      const page = Math.min(STORY.length - 1, Math.floor(t / (total / STORY.length)));
      STORY[page].forEach((line, i) => center(line, 262 + i * 30, R.hull[6], 3));
      text('V' + SL.VERSION, 8, H - 22, R.steel[3]);
      return { x: -50 + (t / total) * (W + 100), y: 372 + Math.sin(t / 30) * 12 };
    }

    // The browser may not start the sound for a joystick. The game does not wait.
    function needSound(flow, y) {
      if (flow.needSound) center('PRESS ANY KEY FOR SOUND', y, R.orange[6]);
    }

    // Lies on top of every demo scene.
    function demoOverlay(flow, time) {
      const phase = (time % 100) / 100;
      const color = phase < 0.35 ? R.gold[7] : phase < 0.5 ? R.gold[5] : phase < 0.85 ? R.orange[5] : R.gold[5];
      // A dim band keeps the text readable over the demo's walls.
      ctx.globalAlpha = 0.8;
      gfx.rect(ctx, CX - 260, H - 108, 520, 70, R.night[0]);
      ctx.globalAlpha = 1;
      const stick = pad(flow.settings);
      center(stick ? 'PRESS ' + stick.fire + ' TO PLAY' : 'INSERT [C]OIN TO PLAY', H - 100, color, 3);
      center(stick ? 'SETTINGS: HOLD ' + stick.auto + ' IN A GAME, THEN ' + stick.module : '[I] INSTRUCTIONS & SETTINGS', H - 60, R.steel[5]);
      if (flow.demo.phase === 'title') needSound(flow, H - 130);
    }

    function coin(flow) {
      const t = flow.timer;
      box(CX - 120, 150, 240, 225);
      box(CX - 66, 240, 132, 105);
      gfx.rect(ctx, CX - 8, 258, 15, 63, R.night[0]);
      gfx.rect(ctx, CX - 11, 258, 3, 63, R.steel[6]);
      const accepted = t >= 66;
      for (const x of [CX - 96, CX + 84]) {
        gfx.rect(ctx, x, 174, 12, 12, accepted ? R.gold[6] : R.red[2]);
        if (accepted) gfx.glow(ctx, x + 6, 180, 27, R.gold[4]);
      }
      center('1 COIN  1 PLAY', 354, R.orange[5]);
      const edge = (y, h) => {
        gfx.rect(ctx, CX - 5, y, 9, h, R.gold[5]);
        gfx.rect(ctx, CX - 5, y, 3, h, R.gold[7]);
        gfx.rect(ctx, CX + 1, y, 3, h, R.gold[2]);
      };
      if (t < 45) {
        // Falls towards the slot, turning as it goes.
        const k = t / 45;
        const y = 60 + k * k * 198;
        const w = Math.max(9, Math.round(Math.abs(Math.cos(t / 6 * (1 - k))) * 60));
        if (k < 0.8) ctx.drawImage(sprites.coin[0], Math.round(CX - w / 2), Math.round(y), w, 60);
        else edge(Math.round(y), 60);
      } else if (t < 58) {
        const sink = Math.floor((t - 45) / 13 * 60);
        edge(258 + sink, 63 - sink);
        for (let i = 0; i < 8; i++) gfx.rect(ctx, CX + (i - 3.5) * (t - 43) * 1.5, 258 - Math.abs(i - 3.5) * 5, 4, 4, R.gold[7]);
      }
      if (accepted) center('CREDIT 1', 396, R.gold[7], 4);
      else center('INSERTING COIN', 405, R.steel[5]);
    }

    // A planet on the map: chained and grey while a tyrant holds it, bright once free.
    // A small planet. Its own colours once it is free, grey under a blockade before,
    // and dark while nobody has found it.
    function globe(x, y, w, known, free, time) {
      const sea = free ? R[w.colors[0]] : known ? R.smoke : R.night;
      const land = free ? R[w.colors[1]] : known ? R[w.colors[0]] : R.night;
      if (free) gfx.glow(ctx, x, y, 46, sea[3]);
      gfx.disc(ctx, x, y, 30, sea[2]);
      gfx.disc(ctx, x - 4, y - 4, 23, sea[3]);
      if (!known) return;
      for (let i = 0; i < 9; i++) {
        const px = x - 19 + (i * 16) % 38, py = y - 19 + (i * 25) % 38;
        if (w.id === 'veyra') gfx.rect(ctx, px - 5, py, 11 - i, 2, free ? R.hull[7] : R.hull[4]);
        else gfx.disc(ctx, px, py, 3 + i % 3, land[3 + i % 2]);
      }
      if (free) return;
      // The blockade, turning slowly.
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * Math.PI * 2 + time / 120;
        gfx.rect(ctx, x + Math.cos(a) * 43 - 2, y + Math.sin(a) * 15 - 2, 4, 4, R.red[Math.sin(a) > 0 ? 5 : 3]);
      }
    }

    // The world map: what has been freed, what remains, and where to go next.
    function select(flow, time) {
      center('WORLDS OF THE CROWN', 26, COOL, 4);
      const reached = flow.progress.reached;
      const freed = i => i < reached || !!flow.progress.all;
      const worlds = SL.story.WORLDS;
      const known = (w, n) => n === 0 || w.missions.length > 0 && reached >= w.missions[0];
      const free = w => w.later.length === 0 && w.missions.every(freed);
      const chosen = Math.max(0, worlds.findIndex(w => w.missions.includes(flow.choice)));
      // All nine worlds in a row, and below it the missions of the chosen one.
      worlds.forEach((w, n) => {
        const x = 66 + n * 103.5;
        if (n === chosen) gfx.rect(ctx, x - 50, 72, 100, 126, R.blue[1]);
        globe(x, 126, w, known(w, n), free(w), time);
        center(known(w, n) ? w.name : '???', 176, n === chosen ? R.gold[7] : known(w, n) ? R.hull[6] : R.steel[3], 2, x);
      });
      const w = worlds[chosen], seen = known(w, chosen);
      box(130, 212, W - 260, 222);
      text(seen ? w.name : '???', 152, 226, R.hull[7], 4);
      const state = free(w) ? 'FREE' : seen ? 'HELD BY ' + w.tyrant : 'NOT YET FOUND';
      text(state, W - 152 - font.width(state, 2), 234, free(w) ? R.green[6] : R.red[5]);
      const first = SL.story.firstNumber(chosen);
      let y = 272;
      w.missions.forEach((i, k) => {
        const m = SL.story.MISSIONS[i];
        if (!m) return;
        const on = i === flow.choice, open = i <= reached;
        if (on) {
          gfx.rect(ctx, 138, y - 6, W - 276, 48, R.blue[1]);
          text('>', 146, y + 6, Math.floor(time / 12) % 2 ? R.gold[7] : R.gold[5], 3);
        }
        text((first + k) + '. ' + (open ? m.title : '???'), 172, y, on ? R.gold[7] : open ? R.hull[6] : R.steel[3], 3);
        text(freed(i) ? 'LIBERATED' : open ? 'WAITING FOR YOU' : 'LOCKED', 172, y + 26, freed(i) ? R.green[6] : open ? R.orange[6] : R.steel[3]);
        y += 52;
      });
      w.later.forEach((title, k) => {
        text((first + w.missions.length + k) + '. ' + (seen ? title : '???') + ' - NOT YET', 172, y, R.steel[3]);
        y += 26;
      });
      center(flow.choice === 0 ? 'THIS RUN COUNTS FOR THE TOP TEN' : 'PRACTICE - NOT ON THE TOP TEN', 448, flow.choice === 0 ? R.green[6] : R.orange[6]);
      center(pad(flow.settings) ? 'STICK CHOOSES   ' + key(flow.settings, 'fire') + ' STARTS'
        : 'ARROWS CHOOSE   ' + key(flow.settings, 'fire') + ' OR ENTER START', 478, R.steel[5]);
      center(String(Math.max(0, Math.ceil((C.flow.selectSteps - flow.timer) / 60))), 508, R.steel[3]);
    }

    function countdown(world, settings) {
      const t = world.time;
      const n = 3 - Math.floor(t / 60);
      const pop = t % 60 < 8;
      center(String(n), pop ? 148 : 158, WARM, pop ? 19 : 16);
      center('GET READY', 300, R.cyan[6], 4);
      const k = a => key(settings, a);
      const help = pad(settings) ? 'HOLD ' + k('auto') + ' PAUSE' : '[I] HELP';
      center('FIRE ' + k('fire') + '   MODULE ' + k('module') + '   BOMB ' + k('bomb') + '   ' + help, 350, R.steel[5]);
    }

    function paused(settings) {
      const stick = pad(settings);
      box(CX - 230, 210, 460, 110);
      center('PAUSED', 232, R.hull[7], 5);
      center(stick ? stick.fire + ' RESUME   ' + stick.module + ' SETTINGS' : '[P] RESUME   [I] SETTINGS', 286, R.steel[5]);
    }

    function table(list, y, highlight) {
      list.forEach((e, i) => {
        const color = i === highlight ? R.gold[7] : i < 3 ? R.cyan[6] : R.hull[5];
        const row = y + i * 25;
        text(String(i + 1).padStart(2, ' '), CX - 150, row, color, 3);
        text(e.name, CX - 76, row, color, 3);
        text(digits(e.score), CX + 150 - font.width(digits(e.score), 3), row, color, 3);
      });
    }

    function gameOver(flow, time) {
      const world = flow.world;
      const win = SL.story.MISSIONS[world.mission].winTitle || 'MISSION COMPLETE';
      center(world.won ? win : 'GAME OVER', 22, world.won ? COOL : WARM, 7);
      center('YOUR SCORE  ' + digits(world.score.points), 92, R.hull[7], 3);
      if (flow.startMission > 0) center('PRACTICE RUN - NOT ON THE TOP TEN', 124, R.orange[6]);
      center('TOP TEN', 154, R.orange[5], 3);
      table(flow.scores, 188, flow.rank);
      center('PRESS ' + (pad(flow.settings) ? key(flow.settings, 'fire') : '[C]') + ' TO PLAY AGAIN', 456, Math.floor(time / 30) % 2 ? R.orange[5] : R.gold[7], 3);
      center(String(SL.flow.gameOverSeconds(flow)), 500, R.steel[3]);
    }

    // The top ten between demo scenes.
    function scores(flow) {
      center('LIBERATORS OF ORUNE', 56, COOL, 6);
      table(flow.scores, 138, -1);
    }

    function entry(flow, time) {
      const e = flow.entry;
      center('A NEW HERO!', 68, WARM, 7);
      center('SCORE  ' + digits(flow.world.score.points), 152, R.hull[7], 4);
      center('ENTER YOUR INITIALS', 222, R.cyan[6], 3);
      for (let i = 0; i < 3; i++) {
        const x = CX - 100 + i * 76;
        const on = i === e.at;
        box(x, 264, 60, 80);
        const letter = SL.highscores.LETTERS[e.letters[i]];
        text(letter === ' ' ? '_' : letter, x + 12, 280, on ? R.gold[7] : R.hull[6], 7);
        if (on && Math.floor(time / 15) % 2) gfx.rect(ctx, x + 9, 352, 42, 5, R.gold[6]);
      }
      center(pad(flow.settings) ? 'STICK UP/DOWN LETTER   LEFT/RIGHT MOVE   ' + key(flow.settings, 'fire') + ' OK'
        : 'UP/DOWN LETTER   LEFT/RIGHT MOVE   ' + key(flow.settings, 'fire') + ' OR ENTER OK', 392, R.steel[5]);
      center(String(Math.max(0, Math.ceil((C.flow.entrySteps - flow.timer) / 60))), 450, R.steel[3], 3);
    }

    // ---- the [I] screen -----------------------------------------------------

    function menu(flow, time) {
      const m = flow.menu, settings = flow.settings;
      gfx.rect(ctx, 0, 0, W, H, R.night[0]);
      box(30, 12, W - 60, H - 24);
      const rows = SL.menu.rows(m.page);
      const current = rows[m.row];
      center('<  ' + SL.menu.PAGES[m.page] + '  >', 26, current === 'page' ? R.gold[7] : R.hull[6], 3);
      gfx.rect(ctx, 60, 56, W - 120, 2, R.steel[2]);
      if (m.page === 0) settingsPage(m, settings, current);
      else if (m.page === 1) howTo(settings, time);
      else if (m.page === 2) arsenal(time);
      else if (m.page === 3) enemies(time);
      else if (m.page === 4) farEnemies(time);
      else joystickPage(m, settings, current);
      const stick = pad(settings);
      center(stick ? 'STICK SELECT AND CHANGE   ' + stick.fire + ' CHOOSE   ' + stick.module + ' CLOSE'
        : 'UP/DOWN SELECT  LEFT/RIGHT CHANGE  ENTER CHOOSE  [I]/ESC CLOSE', H - 34, R.steel[4]);
    }

    function joystickPage(m, settings, current) {
      const info = settings.padInfo;
      const id = info ? String(info.id).replace(/\s*\(.*$/, '').toUpperCase().slice(0, 40) : '';
      center(info ? 'CONNECTED: ' + id : 'NOT CONNECTED - PLUG IN AND PRESS A BUTTON', 70,
        info ? R.green[6] : R.orange[6]);
      text('ACTION', 140, 102, R.steel[5]);
      text('FIRST', 480, 102, R.steel[5]);
      text('SECOND', 660, 102, R.steel[5]);
      const map = SL.pad.mapFor(info, settings.pad);
      const down = settings.padDown || [];
      let y = 128;
      for (const a of SL.keys.ACTIONS) {
        const on = current === 'pad:' + a;
        if (on) gfx.rect(ctx, 126, y - 3, W - 252, 21, R.blue[1]);
        text(SL.keys.ACTION_NAMES[a], 140, y, on ? R.gold[7] : R.hull[5]);
        map[a].forEach((code, i) => {
          const x = 480 + i * 180, chosen = on && m.slot === i;
          if (chosen) gfx.rect(ctx, x - 8, y - 3, 160, 21, R.blue[3]);
          const name = chosen && m.waiting ? '- PRESS -' : SL.pad.codeName(code);
          // Lit while it is pushed, to try the joystick out.
          text(name, x, y, code && down.includes(code) ? R.green[7] : chosen ? R.gold[7] : R.cyan[6]);
        });
        y += 24;
      }
      for (const [row, label] of [['padReset', 'RESET JOYSTICK TO DEFAULTS'], ['close', 'CLOSE']]) {
        y += 4;
        if (current === row) gfx.rect(ctx, 126, y - 3, W - 252, 21, R.blue[1]);
        text(label, 140, y, current === row ? R.gold[7] : R.hull[5]);
        y += 22;
      }
      center('LEFT/RIGHT PICKS FIRST OR SECOND. BUTTONS LIGHT UP WHEN PUSHED.', y + 14, R.steel[5]);
      if (m.message) center(m.message, H - 58, R.orange[6]);
    }

    function settingsPage(m, settings, current) {
      let y = 66;
      const row = (id, label, value) => {
        const on = current === id;
        if (on) gfx.rect(ctx, 190, y - 3, W - 380, 19, R.blue[1]);
        text(label, 204, y, on ? R.gold[7] : R.hull[5]);
        if (value !== undefined) text(value, W - 204 - font.width(value, 2), y, on ? R.gold[7] : R.cyan[6]);
        y += 20;
      };
      const slider = v => '='.repeat(v) + '.'.repeat(10 - v) + ' ' + String(v).padStart(2, ' ');
      const onOff = v => (v ? 'ON' : 'OFF');
      row('music', 'MUSIC VOLUME', slider(settings.music));
      row('sound', 'SOUND VOLUME', slider(settings.sound));
      row('shake', 'SCREEN SHAKE', onOff(settings.shake));
      row('radio', 'RADIO', { pause: 'PAUSE', nopause: 'NO PAUSE', off: 'OFF' }[settings.radio]);
      row('voices', 'VOICES', onOff(settings.voices));
      row('voice', 'VOICE VOLUME', slider(settings.voice));
      row('autofire', 'AUTOFIRE', onOff(settings.autofire));
      const id = SL.keys.layoutOf(settings.keys);
      row('layout', 'KEY LAYOUT', id === 'custom' ? 'CUSTOM' : SL.keys.LAYOUTS[id].name);
      for (const a of SL.keys.ACTIONS) {
        const name = SL.keys.name(settings.keys[a]);
        row('key:' + a, SL.keys.ACTION_NAMES[a], m.waiting === a ? '- PRESS A KEY -' : name);
      }
      row('reset', 'RESET TO DEFAULTS');
      row('progress', 'RESET MISSION PROGRESS');
      row('close', 'CLOSE');
      if (m.message) center(m.message, H - 58, R.orange[6]);
    }

    function howTo(settings, time) {
      const k = a => key(settings, a);
      const lines = [
        ['MOVE', pad(settings) ? 'THE STICK' : k('up') + ' ' + k('left') + ' ' + k('down') + ' ' + k('right')],
        ['AUTOFIRE', k('auto') + ' SWITCHES IT ON AND OFF.'],
        ['CHARGE', 'HOLD ' + k('fire') + ' 1.2 S, LET GO. AUTOFIRE OFF: TAP TO SHOOT.'],
        ['MODULE', k('module') + ' CHANGES HOW YOUR MODULE BEHAVES.'],
        ['NOVA BOMB', k('bomb') + ' CLEARS SHOTS AND HURTS ALL.'],
        ['SYSTEM', pad(settings) ? 'HOLD ' + k('auto') + ' TO PAUSE. ' + k('fire') + ' RESUMES.' : '[C] COIN  [P]/ESC PAUSE  [M] SOUND'],
        ['SCREEN', 'FULL SCREEN: F11']
      ];
      lines.forEach(([a, b], i) => {
        text(a, 70, 76 + i * 30, R.gold[6]);
        text(b, 250, 76 + i * 30, R.hull[6]);
      });
      gfx.rect(ctx, 60, 292, W - 120, 2, R.steel[2]);
      const notes = [
        'ONE HIT COSTS A LIFE. ONLY THE CENTRE OF YOUR SHIP CAN BE HIT.',
        'WALLS, ENEMIES, PINK SHOTS, LIGHTNING AND DEBRIS ALL HURT.',
        'SPARKS MEAN A HIT COUNTS. A DULL CLANK MEANS IT DOES NOT.',
        'LOSE A LIFE AND YOU RETURN TO THE LAST CHECKPOINT.',
        'EXTRA LIFE AT ' + C.score.firstExtraLife + ', THEN EVERY ' + C.score.extraLifeEvery + ', ' + C.score.maxExtraLives + ' AT MOST.'
      ];
      notes.forEach((n, i) => center(n, 308 + i * 24, R.steel[6]));
      gfx.blit(ctx, sprites.ship, 360, 452);
      gfx.blit(ctx, sprites.bullet[Math.floor(time / 6) % 2], 540, 452);
      text('ENEMY SHOT', 556, 446, R.steel[5]);
    }

    function entry2(img, x, y, name, desc, color) {
      gfx.blit(ctx, img, x, y);
      text(name, x + 30, y - 16, color);
      text(desc, x + 30, y + 3, R.steel[6]);
    }

    function arsenal(time) {
      const f = Math.floor(time / 12) % 2;
      center('WEAPONS - SAME KIND AGAIN RAISES THE LEVEL, UP TO 3', 70, R.hull[5]);
      entry2(sprites.items.laser[f], 80, 112, 'LASER', 'BOUNCES OFF WALLS.', R.blue[6]);
      entry2(sprites.items.missile[f], 500, 112, 'MISSILES', 'SEEK SCATTERED FOES.', R.green[6]);
      entry2(sprites.items.spread[f], 80, 154, 'SPREAD', 'SHREDS SWARMS.', R.gold[6]);
      entry2(sprites.items.beam[f], 500, 154, 'BEAM', 'PIERCES ARMOUR.', R.red[6]);
      entry2(sprites.items.arc[f], 80, 196, 'ARC (MISSION 3 ON)', 'LEAPS BETWEEN FOES.', R.violet[6]);
      center('POWER MODULES - ONE AT A TIME. THEY BLOCK SHOTS, NOT BEAMS.', 230, R.hull[5]);
      entry2(sprites.orbiter[Math.floor(time / 5) % 4], 80, 272, 'ORBITER', 'CIRCLES: CLOSE OR WIDE.', R.orange[6]);
      entry2(sprites.aegis[f], 500, 272, 'AEGIS', 'SHIELD: FRONT OR REAR.', R.blue[6]);
      entry2(sprites.hunterModule[f], 80, 314, 'HUNTER', 'FLIES AND SHOOTS ITSELF.', R.green[6]);
      center('ITEMS - CARRIERS DROP THEM. THE RING SHOWS WHEN THEY CHANGE.', 352, R.hull[5]);
      entry2(sprites.items.speed[f], 80, 394, 'SPEED', 'FASTER, UP TO 4 STEPS.', R.orange[6]);
      entry2(sprites.items.shield[f], 500, 394, 'SHIELD', 'TAKES ONE HIT.', R.cyan[6]);
      entry2(sprites.items.bomb[f], 80, 436, 'NOVA CHARGE', 'ONE MORE SMART BOMB.', R.violet[6]);
    }

    function enemies(time) {
      const t = Math.floor(time / 8);
      const list = [
        [sprites.drone[t % 4], 'DRONE', 'FLIES IN WAVES.'],
        [sprites.hunter[t % 2], 'HUNTER', 'AIMS, THEN DASHES.'],
        [sprites.turretBase[0], 'TURRET', 'FIXED GUN.'],
        [sprites.guard[t % 2], 'GUARD', 'FULL CHARGE OR BEAM.'],
        [sprites.miner[t % 4], 'MINER', 'LAYS MINES.'],
        [sprites.carrier[t % 4], 'CARRIER', 'UNARMED. DROPS ITEMS.'],
        [sprites.splitter[t % 4], 'SPLITTER', 'BURSTS INTO SHARDS.'],
        [sprites.raider[t % 2], 'RAIDER', 'COMES FROM BEHIND.'],
        [sprites.kite[t % 3], 'KITE', 'SWOOPS AND SHOOTS.'],
        [sprites.sparker[t % 2], 'SPARKER', 'THROWS RINGS OF SHOTS.'],
        [sprites.walker[t % 4], 'WALKER', 'LOBS SHELLS.'],
        [sprites.siloBase[0], 'SILO', 'ROCKETS. SHOOT THEM DOWN.'],
        [sprites.borerUp[t % 2], 'BORER', 'BURSTS FROM THE ROCK.']
      ];
      list.forEach(([img, name, desc], i) => {
        const x = i % 2 ? 530 : 90, y = 88 + Math.floor(i / 2) * 56;
        gfx.blit(ctx, img, x, y);
        text(name, x + 40, y - 16, R.gold[6]);
        text(desc, x + 40, y + 3, R.steel[6]);
      });
      text('LARGE MACHINES HAVE A HEALTH BAR.', 530, 424, R.orange[6]);
      text('LOOK FOR THE GLOW.', 530, 446, R.orange[6]);
    }

    // Who waits in missions 3 and 4.
    function farEnemies(time) {
      const t = Math.floor(time / 8);
      const list = [
        [sprites.rock[t % 4], 'ASTEROID', 'BREAKS IN TWO.'],
        [sprites.dart[t % 2], 'DART', 'FLIES IN WEDGES.'],
        [sprites.cannon[0], 'HULL GUN', 'DASHED LINES, THEN A BEAM.'],
        [sprites.bulwark[t % 3], 'SHIELD BEARER', 'BREAK IT FIRST.'],
        [sprites.jelly[t % 4], 'JELLY', 'PULSES UP, SINKS.'],
        [sprites.angler[t % 2], 'ANGLER', 'LURKS, THEN LUNGES.'],
        [sprites.eel[t % 4], 'MORAY', 'A LINE, THEN A RUSH.'],
        [sprites.urchin[t % 2], 'URCHIN', 'BURSTS IF YOU COME NEAR.'],
        [sprites.diver[t % 2], 'DIVER', 'FIRES A TORPEDO.'],
        [sprites.vent[t % 2], 'VENT', 'BUBBLES, THEN BOILING.']
      ];
      list.forEach(([img, name, desc], i) => {
        const x = i % 2 ? 560 : 100, y = 100 + Math.floor(i / 2) * 76;
        // The long ones are shown smaller.
        const k = img.width > 70 ? 0.5 : 1;
        ctx.drawImage(img, x - img.width * k / 2, y - img.height * k / 2, img.width * k, img.height * k);
        text(name, x + 48, y - 16, R.gold[6]);
        text(desc, x + 48, y + 3, R.steel[6]);
      });
    }

    return { STORY, text, center, box, title, needSound, demoOverlay, coin, select, countdown, paused, gameOver, scores, entry, menu };
  }

  SL.screens = { create };
})(globalThis.SL || (globalThis.SL = {}));

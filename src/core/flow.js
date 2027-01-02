// Arcade flow:
// demo -> coin -> (mission select) -> briefing -> playing (with countdown)
//   won:  victory scene -> result -> next briefing, or after the last mission the scores
//   lost: game over
// then initials for a top ten score -> score screen -> demo.
// The [I] screen and pause lie on top of it.
// input holds the game keys, one-shot coin / pause / menu, and codes pressed this step.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const F = C.flow;

  // What the demo shows, in order. Play segments are real games with the autopilot.
  const TITLE = { phase: 'title', steps: F.demoTitleSteps };
  const SCORES = { phase: 'scores', steps: F.demoScoreSteps };
  const story = mission => ({ phase: 'story', steps: F.demoStorySteps, mission });
  const play = (opts, steps) => ({ phase: 'play', steps: steps || F.demoPlaySteps, opts });
  const DEMO = [
    TITLE,
    play({ section: 0, seconds: 18, weapon: 'spread', weaponLevel: 2, module: 'orbiter' }),
    story(0),
    play({ section: 1, seconds: 8, weapon: 'laser', weaponLevel: 3, module: 'hunter' }),
    SCORES,
    play({ mission: 1, section: 1, seconds: 4, weapon: 'missile', weaponLevel: 3, module: 'aegis' }),
    TITLE,
    play({ mission: 1, section: 2, seconds: 30, weapon: 'beam', weaponLevel: 2, module: 'orbiter' }),
    story(1),
    play({ mission: 1, bossPhase: 1, weapon: 'spread', weaponLevel: 3, module: 'hunter' }, 11 * 60),
    SCORES,
    play({ bossPhase: 1, weapon: 'beam', weaponLevel: 3, module: 'orbiter' }, 11 * 60),
    TITLE,
    play({ mission: 2, section: 0, seconds: 12, weapon: 'arc', weaponLevel: 2, module: 'orbiter' }),
    story(2),
    play({ mission: 2, section: 2, seconds: 30, weapon: 'arc', weaponLevel: 3, module: 'hunter' }),
    SCORES,
    play({ mission: 3, section: 0, seconds: 14, weapon: 'spread', weaponLevel: 3, module: 'orbiter' }),
    story(3),
    play({ mission: 4, section: 0, seconds: 16, weapon: 'laser', weaponLevel: 3, module: 'hunter' }),
    story(4),
    play({ mission: 5, section: 0, seconds: 18, weapon: 'missile', weaponLevel: 3, module: 'aegis' }),
    story(5),
    play({ mission: 6, section: 0, seconds: 20, weapon: 'spread', weaponLevel: 3, module: 'orbiter' }),
    story(6),
    play({ mission: 7, section: 0, seconds: 30, weapon: 'laser', weaponLevel: 3, module: 'hunter' }),
    story(7)
  ];

  // The demo tells and shows no more than the player has come to: no briefing and no boss
  // of a mission further on.
  function hidden(flow, scene) {
    const reached = flow.progress.reached;
    if (scene.phase === 'story') return scene.mission > reached;
    return scene.phase === 'play' && !!scene.opts.bossPhase && (scene.opts.mission || 0) > reached;
  }

  // In a mission not yet reached the demo leaves before a boss of any size comes in.
  function tooFar(flow, world) {
    return !!world && world.mission > flow.progress.reached &&
      (!!world.boss || world.enemies.some(e => SL.enemies.types[e.type].title));
  }

  function createFlow(seed, deps) {
    deps = deps || {};
    const flow = {
      state: 'demo', timer: 0, time: 0, seed: seed >>> 0, games: 0, paused: false,
      world: null, demo: null, menu: null, menuPaused: false, events: [],
      store: deps.store || null, settings: null, scores: null, progress: null,
      recording: null, lastReplay: null, entry: null, rank: -1,
      dialog: null, resume: 0,     // a message that has stopped the game, and the count after it
      mission: 0, startMission: 0, choice: 0
    };
    const load = key => flow.store && flow.store.load(key);
    flow.settings = SL.settings.sanitize(load('settings'));
    flow.scores = SL.highscores.sanitize(load(SL.highscores.KEY));
    flow.progress = SL.settings.progress(load('progress'));
    flow.demo = createDemo();
    return flow;
  }

  function createDemo() {
    return { index: 0, phase: DEMO[0].phase, timer: 0, round: 0, mission: 0, world: null, bot: null };
  }

  function enter(flow, state) {
    flow.state = state;
    flow.timer = 0;
    flow.paused = false;
  }

  function emit(flow, type, data) {
    const event = data || {};
    event.type = type;
    flow.events.push(event);
  }

  // Demo events are marked so that sound can treat them differently.
  function forward(flow, world, demo) {
    for (const e of world.events) flow.events.push(demo ? Object.assign({ demo: true }, e) : Object.assign({}, e));
  }

  function insertCoin(flow) {
    enter(flow, 'coin');
    flow.world = null;
    emit(flow, 'coinStart');
  }

  const confirms = (flow, code) => code === flow.settings.keys.fire || code === 'Enter' || code === 'Space' ||
    code === 'PadFire';
  const has = (input, code) => (input.codes || []).includes(code);
  const PAD_DIRECTIONS = { PadUp: 'up', PadDown: 'down', PadLeft: 'left', PadRight: 'right' };
  // In the [I] screen the joystick stands in for these keys.
  const PAD_MENU = { PadUp: 'ArrowUp', PadDown: 'ArrowDown', PadLeft: 'ArrowLeft', PadRight: 'ArrowRight',
    PadFire: 'Enter', PadModule: 'Escape' };

  function showBriefing(flow, mission) {
    flow.mission = mission;
    enter(flow, 'briefing');
    emit(flow, 'sceneReset');
  }

  // A new game begins with the mission chosen; only games from the first count.
  function newGame(flow, mission) {
    flow.startMission = mission;
    flow.world = null;
    flow.rank = -1;
    flow.games++;
    flow.recording = SL.replay.createRecording();
    showBriefing(flow, mission);
  }

  function startMission(flow) {
    const carry = flow.world && flow.world.won ? SL.world.carryOf(flow.world) : null;
    const seed = (flow.seed + flow.games * 7919 + flow.mission * 104729) >>> 0;
    const opts = { countdown: F.countdownSteps, campaign: true, mission: flow.mission };
    if (carry) opts.carry = carry;
    enter(flow, 'playing');
    flow.dialog = null;
    flow.resume = 0;
    flow.swallowFire = false;
    flow.swallowModule = false;
    flow.world = SL.world.create(seed, opts);
    SL.replay.startRun(flow.recording, seed, opts);
    emit(flow, 'sceneReset');
    emit(flow, 'count', { value: 3 });
  }

  function showScores(flow) {
    enter(flow, 'gameover');
    emit(flow, 'sceneReset');
    emit(flow, 'gameOverScreen');
  }

  // When the game is over, won or lost.
  function afterGame(flow) {
    if (flow.startMission === 0 && SL.highscores.qualifies(flow.scores, flow.world.score.points)) {
      enter(flow, 'entry');
      flow.entry = { letters: [0, 0, 0], at: 0 };
      emit(flow, 'sceneReset');
    } else showScores(flow);
  }

  function saveRecording(flow) {
    flow.recording.score = flow.world.score.points;
    flow.lastReplay = flow.recording;
    if (flow.store) flow.store.save('replay', flow.recording);
  }

  function missionWon(flow) {
    saveRecording(flow);
    const next = flow.mission + 1;
    const further = next < SL.missions.length && next > flow.progress.reached;
    const last = next === SL.missions.length && !flow.progress.all;
    if (further) flow.progress.reached = next;
    if (last) {
      flow.progress.all = true;
      flow.progress.count = SL.missions.length;
    }
    if ((further || last) && flow.store) flow.store.save('progress', flow.progress);
    enter(flow, 'victory');
    emit(flow, 'sceneReset');
  }

  function afterResult(flow) {
    if (flow.mission + 1 < SL.missions.length) showBriefing(flow, flow.mission + 1);
    else afterGame(flow);
  }

  function initials(entry) {
    return entry.letters.map(i => SL.highscores.LETTERS[i]).join('');
  }

  function submit(flow) {
    const result = SL.highscores.insert(flow.scores, initials(flow.entry), flow.world.score.points);
    flow.scores = result.list;
    flow.rank = result.index;
    if (flow.store) flow.store.save(SL.highscores.KEY, flow.scores);
    flow.entry = null;
    showScores(flow);
  }

  // An arrow always means its own direction, also when bound to something else.
  function direction(flow, code) {
    if (PAD_DIRECTIONS[code]) return PAD_DIRECTIONS[code];
    const keys = flow.settings.keys, own = !code.startsWith('Arrow');
    for (const [dir, arrow] of [['up', 'ArrowUp'], ['down', 'ArrowDown'], ['left', 'ArrowLeft'], ['right', 'ArrowRight']]) {
      if (code === arrow || own && code === keys[dir]) return dir;
    }
    return null;
  }

  function stepEntry(flow, input) {
    const entry = flow.entry, n = SL.highscores.LETTERS.length;
    for (const code of input.codes || []) {
      const dir = direction(flow, code);
      if (dir === 'up') entry.letters[entry.at] = (entry.letters[entry.at] + 1) % n;
      else if (dir === 'down') entry.letters[entry.at] = (entry.letters[entry.at] + n - 1) % n;
      else if (dir === 'left' || code === 'Backspace') entry.at = Math.max(0, entry.at - 1);
      else if (dir === 'right') entry.at = Math.min(2, entry.at + 1);
      else if (confirms(flow, code) && flow.timer > 60) {
        // Not at once: the fire button is often still being hammered when the game ends.
        if (entry.at === 2) {
          emit(flow, 'menuSelect');
          submit(flow);
          return;
        }
        entry.at++;
      } else continue;
      emit(flow, 'menuMove');
    }
    if (input.coin) {
      submit(flow);
      insertCoin(flow);
    } else if (flow.timer >= F.entrySteps) submit(flow);
  }

  function stepSelect(flow, input) {
    const count = flow.progress.reached + 1;
    for (const code of input.codes || []) {
      const dir = direction(flow, code);
      if (dir === 'up' || dir === 'left') flow.choice = (flow.choice + count - 1) % count;
      else if (dir === 'down' || dir === 'right') flow.choice = (flow.choice + 1) % count;
      else if (confirms(flow, code) && flow.timer > 20) {
        emit(flow, 'menuSelect');
        newGame(flow, flow.choice);
        return;
      } else continue;
      emit(flow, 'menuMove');
    }
    if (flow.timer >= F.selectSteps) newGame(flow, flow.choice);
  }

  function stepDemo(flow) {
    const demo = flow.demo;
    const scene = DEMO[demo.index];
    demo.timer++;
    if (scene.phase === 'play') {
      SL.world.step(demo.world, demo.bot.decide(demo.world));
      forward(flow, demo.world, true);
    }
    if (demo.timer >= scene.steps || (demo.world && (demo.world.over || demo.world.won)) || tooFar(flow, demo.world)) {
      do {
        demo.index = (demo.index + 1) % DEMO.length;
        if (demo.index === 0) demo.round++;
      } while (hidden(flow, DEMO[demo.index]));
      const next = DEMO[demo.index];
      demo.phase = next.phase;
      demo.timer = 0;
      demo.world = null;
      demo.mission = next.mission || 0;
      if (next.phase === 'play') {
        demo.world = SL.world.create((flow.seed + demo.round * 31 + demo.index) >>> 0,
          Object.assign({ campaign: true, invincible: true }, next.opts));
        demo.bot = SL.createBot();
      }
      emit(flow, 'sceneReset');
    }
  }

  // A message stops the game until it has been confirmed with a new press.
  function stepDialog(flow, input) {
    if (flow.resume > 0) {
      if (--flow.resume === 0) {
        flow.dropCharge = !input.fire;
        emit(flow, 'go');
      }
      return;
    }
    const dialog = flow.dialog;
    dialog.t++;
    if (dialog.t <= F.dialogGuard) return;
    const pressed = (input.codes || []).some(code => code === flow.settings.keys.fire || code === 'Enter' || code === 'PadFire');
    if (!pressed && dialog.t < F.dialogSteps) return;
    flow.dialog = null;
    flow.resume = F.resumeSteps;
    emit(flow, 'dialogEnd');
    emit(flow, 'menuSelect');
  }

  // Autofire is a setting: it lasts until it is switched again, also into new games.
  function handleAutofire(flow, input) {
    if (!has(input, flow.settings.keys.auto) && !has(input, 'PadAuto')) return;
    flow.settings.autofire = !flow.settings.autofire;
    if (flow.store) flow.store.save('settings', flow.settings);
    emit(flow, 'autofire', { on: flow.settings.autofire });
  }

  function playStep(flow, input) {
    const world = flow.world;
    handleAutofire(flow, input);
    if (flow.dialog || flow.resume) {
      stepDialog(flow, input);
      return;
    }
    const keys = Object.assign({}, input, { auto: flow.settings.autofire });
    // The joystick press that resumed the game does not also shoot or switch the module.
    if (flow.swallowFire) {
      if (input.padFire) keys.fire = !!input.keyFire;
      else flow.swallowFire = false;
    }
    if (flow.swallowModule) {
      if (input.padModule) keys.module = !!input.keyModule;
      else flow.swallowModule = false;
    }
    if (flow.dropCharge) {
      keys.cancel = true;
      flow.dropCharge = false;
    }
    SL.replay.record(flow.recording, keys);
    SL.world.step(world, keys);
    forward(flow, world, false);
    if (world.time < world.countdown && world.time % 60 === 0) emit(flow, 'count', { value: 3 - world.time / 60 });
    if (world.won) missionWon(flow);
    else if (world.over) {
      saveRecording(flow);
      afterGame(flow);
    } else {
      // Messages stop the game only when that is how the radio is set.
      const brief = world.events.find(e => e.type === 'brief' && !e.late);
      if (brief && flow.settings.radio === 'pause') {
        flow.dialog = { id: brief.id, t: 0 };
        emit(flow, 'dialog', { id: brief.id });
      }
    }
  }

  // Charges released during a pause are dropped by the next step of the world.
  function setPaused(flow, paused, input) {
    flow.paused = paused;
    if (paused) {
      emit(flow, 'pause');
      return;
    }
    flow.dropCharge = !input.fire;
    emit(flow, 'resume', { charge: flow.dropCharge ? 0 : flow.world.ship.charge });
  }

  function openMenu(flow, input) {
    flow.menu = SL.menu.create();
    // Closing the screen lifts only the pause that it made itself.
    flow.menuPaused = flow.state === 'playing' && !flow.paused;
    if (flow.menuPaused) setPaused(flow, true, input);
    emit(flow, 'menuSelect');
  }

  function stepMenu(flow, input) {
    // Set when a raw press has been taken for a binding: that press does nothing more.
    let taken = false;
    for (let code of input.codes || []) {
      const waiting = flow.menu.waiting;
      const binding = !!waiting && waiting.startsWith('pad:');
      if (code.startsWith('Pad')) {
        if (taken) continue;
        if (code.startsWith('Pad:')) {
          if (!binding) continue;
          taken = true;
        } else {
          // While waiting for a key, the joystick can only cancel.
          if (binding || !PAD_MENU[code] || waiting && code !== 'PadModule') continue;
          code = PAD_MENU[code];
        }
      }
      const result = SL.menu.press(flow.menu, code, flow.settings);
      if (result.sound) emit(flow, result.sound);
      if (result.changed) {
        if (flow.store) flow.store.save('settings', flow.settings);
        emit(flow, 'settings');
      }
      if (result.resetProgress) {
        flow.progress = { reached: 0 };
        if (flow.store) flow.store.save('progress', flow.progress);
      }
      if (result.close) {
        flow.menu = null;
        if (flow.menuPaused) resumeFromPad(flow, input);
        return;
      }
    }
    // A joystick binding that nobody answers is given up.
    if (flow.menu.waiting && flow.menu.waiting.startsWith('pad:') && ++flow.menu.waited > F.bindSteps) {
      flow.menu.waiting = null;
      flow.menu.message = 'CANCELLED';
    }
  }

  // Resumes the game without letting a held joystick button act in it.
  function resumeFromPad(flow, input) {
    if (input.padFire) flow.swallowFire = true;
    if (input.padModule) flow.swallowModule = true;
    setPaused(flow, false, input.padFire ? { fire: input.keyFire } : input);
  }

  // Whether the joystick was last used, for the texts on the screen.
  function device(flow, input) {
    if (input.device) flow.device = input.device;
    const pad = input.pad;
    if (input.pad !== undefined) flow.padInfo = pad;
    const hidden = (name, value) => Object.defineProperty(flow.settings, name,
      { value, writable: true, configurable: true, enumerable: false });
    // Never saved: they only serve the screen.
    hidden('padShown', flow.device === 'pad' && flow.padInfo ? SL.pad.labels(flow.padInfo.map) : null);
    hidden('padInfo', flow.padInfo || null);
    hidden('padDown', input.padDown || []);
  }

  function step(flow, input) {
    input = input || {};
    flow.events.length = 0;
    flow.time++;
    device(flow, input);
    // A pulled plug pauses the game, also under the [I] screen.
    if (input.padLost && flow.state === 'playing') {
      if (flow.menu) flow.menuPaused = false;
      else if (!flow.paused) setPaused(flow, true, input);
    }

    if (flow.menu) {
      stepMenu(flow, input);
      return flow;
    }
    if (input.menu && (flow.state === 'demo' || flow.state === 'playing')) {
      openMenu(flow, input);
      return flow;
    }
    if (flow.state === 'playing') {
      // From the pause the joystick resumes with fire and opens the [I] screen with module.
      if (flow.paused && has(input, 'PadFire')) {
        resumeFromPad(flow, input);
        return flow;
      }
      if (flow.paused && has(input, 'PadModule')) {
        openMenu(flow, input);
        return flow;
      }
      if (input.pause) setPaused(flow, !flow.paused, input);
      else if (!flow.paused && has(input, 'PadHold')) setPaused(flow, true, input);
    }
    if (flow.paused) return flow;
    flow.timer++;

    switch (flow.state) {
      case 'demo':
        if (input.coin || has(input, 'PadFire')) insertCoin(flow);
        else stepDemo(flow);
        break;

      case 'coin':
        if (flow.timer === 45) emit(flow, 'coinDrop');
        if (flow.timer === 66) emit(flow, 'coinAccept');
        if (flow.timer >= F.coinSteps) {
          if (flow.progress.reached > 0) {
            flow.choice = 0;
            enter(flow, 'select');
          } else newGame(flow, 0);
        }
        break;

      case 'select':
        stepSelect(flow, input);
        break;

      case 'briefing': {
        const skip = flow.timer > F.briefingGuard && (input.codes || []).some(code => confirms(flow, code));
        if (skip || flow.timer >= F.briefingSteps) startMission(flow);
        break;
      }

      case 'playing':
        playStep(flow, input);
        break;

      case 'victory':
        // A coin or fire only skips the scene: the score must not be thrown away.
        if (input.coin || flow.timer >= F.victorySteps ||
          flow.timer > F.victoryGuard && (input.codes || []).some(code => confirms(flow, code))) {
          enter(flow, 'result');
          emit(flow, 'sceneReset');
        }
        break;

      case 'result': {
        // The bonus is counted up with a tick.
        if (flow.timer > 40 && flow.timer < 220 && flow.timer % 6 === 0) emit(flow, 'tally');
        const skip = flow.timer > 90 && (input.coin || (input.codes || []).some(code => confirms(flow, code)));
        if (skip || flow.timer >= F.resultSteps) afterResult(flow);
        break;
      }

      case 'entry':
        stepEntry(flow, input);
        break;

      case 'gameover':
        // Fire is often still being hammered when the scores come up.
        if (input.coin || flow.timer > 60 && has(input, 'PadFire')) insertCoin(flow);
        else if (flow.timer >= F.gameOverSteps) {
          enter(flow, 'demo');
          flow.world = null;
          flow.demo = createDemo();
          emit(flow, 'sceneReset');
        }
        break;
    }
    return flow;
  }

  // Seconds left on the score screen.
  function gameOverSeconds(flow) {
    return Math.max(0, Math.ceil((F.gameOverSteps - flow.timer) / C.stepsPerSecond));
  }

  SL.flow = { create: createFlow, step, gameOverSeconds, initials, DEMO };
})(globalThis.SL || (globalThis.SL = {}));

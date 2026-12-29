// Arcade flow: demo -> coin -> playing (with countdown) -> game over or victory ->
// initials for a top ten score -> score screen -> demo.
// The [I] screen and pause lie on top of it.
// input holds the game keys, one-shot coin / pause / menu, and codes pressed this step.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const F = C.flow;

  // What the demo shows, in order. Play segments are real games with the autopilot.
  const TITLE = { phase: 'title', steps: F.demoTitleSteps };
  const SCORES = { phase: 'scores', steps: F.demoScoreSteps };
  const play = (opts, steps) => ({ phase: 'play', steps: steps || F.demoPlaySteps, opts });
  const DEMO = [
    TITLE,
    play({ section: 0, seconds: 20, weapon: 'spread', weaponLevel: 2, module: 'orbiter' }),
    SCORES,
    play({ section: 1, seconds: 8, weapon: 'laser', weaponLevel: 3, module: 'hunter' }),
    TITLE,
    play({ section: 2, seconds: 27, weapon: 'missile', weaponLevel: 2, module: 'aegis' }),
    SCORES,
    play({ bossPhase: 1, weapon: 'beam', weaponLevel: 3, module: 'orbiter' }, 11 * 60)
  ];

  function createFlow(seed, deps) {
    deps = deps || {};
    const flow = {
      state: 'demo', timer: 0, time: 0, seed: seed >>> 0, games: 0, paused: false,
      world: null, demo: null, menu: null, menuPaused: false, events: [],
      store: deps.store || null, settings: null, scores: null,
      recording: null, lastReplay: null, entry: null, rank: -1
    };
    flow.settings = SL.settings.sanitize(flow.store && flow.store.load('settings'));
    flow.scores = SL.highscores.sanitize(flow.store && flow.store.load('scores'));
    flow.demo = createDemo(flow);
    return flow;
  }

  function createDemo() {
    return { index: 0, phase: DEMO[0].phase, timer: 0, round: 0, world: null, bot: null };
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

  function startGame(flow) {
    enter(flow, 'playing');
    flow.games++;
    flow.rank = -1;
    const seed = (flow.seed + flow.games * 7919) >>> 0;
    const opts = { countdown: F.countdownSteps, campaign: true };
    flow.world = SL.world.create(seed, opts);
    flow.recording = SL.replay.createRecording(seed, opts);
    emit(flow, 'sceneReset');
    emit(flow, 'count', { value: 3 });
  }

  function showScores(flow) {
    enter(flow, 'gameover');
    emit(flow, 'sceneReset');
    emit(flow, 'gameOverScreen');
  }

  // After the game, or after the victory scene.
  function afterGame(flow) {
    if (SL.highscores.qualifies(flow.scores, flow.world.score.points)) {
      enter(flow, 'entry');
      flow.entry = { letters: [0, 0, 0], at: 0 };
      emit(flow, 'sceneReset');
    } else showScores(flow);
  }

  function endGame(flow) {
    const recording = flow.recording;
    recording.score = flow.world.score.points;
    flow.lastReplay = recording;
    if (flow.store) flow.store.save('replay', recording);
    if (flow.world.won) {
      enter(flow, 'victory');
      emit(flow, 'sceneReset');
    } else afterGame(flow);
  }

  function initials(entry) {
    return entry.letters.map(i => SL.highscores.LETTERS[i]).join('');
  }

  function submit(flow) {
    const result = SL.highscores.insert(flow.scores, initials(flow.entry), flow.world.score.points);
    flow.scores = result.list;
    flow.rank = result.index;
    if (flow.store) flow.store.save('scores', flow.scores);
    flow.entry = null;
    showScores(flow);
  }

  function stepEntry(flow, input) {
    const entry = flow.entry, keys = flow.settings.keys, n = SL.highscores.LETTERS.length;
    for (const code of input.codes || []) {
      // An arrow always means its own direction, also when bound to something else.
      const own = !code.startsWith('Arrow');
      if (code === 'ArrowUp' || own && code === keys.up) entry.letters[entry.at] = (entry.letters[entry.at] + 1) % n;
      else if (code === 'ArrowDown' || own && code === keys.down) entry.letters[entry.at] = (entry.letters[entry.at] + n - 1) % n;
      else if (code === 'ArrowLeft' || own && code === keys.left || code === 'Backspace') entry.at = Math.max(0, entry.at - 1);
      else if (code === 'ArrowRight' || own && code === keys.right) entry.at = Math.min(2, entry.at + 1);
      else if ((code === keys.fire || code === 'Enter' || code === 'Space') && flow.timer > 60) {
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

  function stepDemo(flow) {
    const demo = flow.demo;
    const scene = DEMO[demo.index];
    demo.timer++;
    if (scene.phase === 'play') {
      SL.world.step(demo.world, demo.bot.decide(demo.world));
      forward(flow, demo.world, true);
    }
    if (demo.timer >= scene.steps || (demo.world && (demo.world.over || demo.world.won))) {
      demo.index = (demo.index + 1) % DEMO.length;
      if (demo.index === 0) demo.round++;
      const next = DEMO[demo.index];
      demo.phase = next.phase;
      demo.timer = 0;
      demo.world = null;
      if (next.phase === 'play') {
        demo.world = SL.world.create((flow.seed + demo.round * 31 + demo.index) >>> 0,
          Object.assign({ campaign: true, invincible: true }, next.opts));
        demo.bot = SL.createBot();
      }
      emit(flow, 'sceneReset');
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
    for (const code of input.codes || []) {
      const result = SL.menu.press(flow.menu, code, flow.settings);
      if (result.sound) emit(flow, result.sound);
      if (result.changed) {
        if (flow.store) flow.store.save('settings', flow.settings);
        emit(flow, 'settings');
      }
      if (result.close) {
        flow.menu = null;
        if (flow.menuPaused) setPaused(flow, false, input);
        return;
      }
    }
  }

  function step(flow, input) {
    input = input || {};
    flow.events.length = 0;
    flow.time++;

    if (flow.menu) {
      stepMenu(flow, input);
      return flow;
    }
    if (input.menu && (flow.state === 'demo' || flow.state === 'playing')) {
      openMenu(flow, input);
      return flow;
    }
    if (input.pause && flow.state === 'playing') setPaused(flow, !flow.paused, input);
    if (flow.paused) return flow;
    flow.timer++;

    switch (flow.state) {
      case 'demo':
        if (input.coin) insertCoin(flow);
        else stepDemo(flow);
        break;

      case 'coin':
        if (flow.timer === 45) emit(flow, 'coinDrop');
        if (flow.timer === 66) emit(flow, 'coinAccept');
        if (flow.timer >= F.coinSteps) startGame(flow);
        break;

      case 'playing': {
        const world = flow.world;
        let keys = input;
        if (flow.dropCharge) {
          keys = Object.assign({}, input, { cancel: true });
          flow.dropCharge = false;
        }
        SL.replay.record(flow.recording, keys);
        SL.world.step(world, keys);
        forward(flow, world, false);
        if (world.time < world.countdown && world.time % 60 === 0) emit(flow, 'count', { value: 3 - world.time / 60 });
        if (world.over || world.won) endGame(flow);
        break;
      }

      case 'victory':
        // The bonus is counted up with a tick.
        if (flow.timer > 300 && flow.timer < 480 && flow.timer % 6 === 0) emit(flow, 'tally');
        // A coin only skips the scene: the score must not be thrown away.
        if (input.coin || flow.timer >= F.victorySteps) afterGame(flow);
        break;

      case 'entry':
        stepEntry(flow, input);
        break;

      case 'gameover':
        if (input.coin) insertCoin(flow);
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

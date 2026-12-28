// Arcade flow: demo -> coin -> countdown -> playing -> game over -> demo.
// input.coin and input.pause are true only on the step the key was pressed.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;

  function createDemo(seed) {
    return { phase: 'title', timer: 0, round: 0, seed, world: SL.world.create(seed) };
  }

  function createFlow(seed) {
    return {
      state: 'demo', timer: 0, time: 0, seed: seed >>> 0, games: 0, paused: false,
      world: null, demo: createDemo(seed >>> 0), events: []
    };
  }

  function enter(flow, state) {
    flow.state = state;
    flow.timer = 0;
    flow.paused = false;
  }

  function insertCoin(flow) {
    enter(flow, 'coin');
    flow.world = null;
    flow.events.push({ type: 'coinStart' });
  }

  // Demo events are marked so that sound can play them quietly.
  function forward(flow, world, demo) {
    for (const e of world.events) flow.events.push(demo ? Object.assign({ demo: true }, e) : e);
  }

  function stepDemo(flow) {
    const demo = flow.demo;
    demo.timer++;
    if (demo.phase === 'title') {
      if (demo.timer >= C.flow.demoTitleSteps) {
        demo.round++;
        demo.phase = 'play';
        demo.timer = 0;
        demo.world = SL.world.create(demo.seed + demo.round);
        flow.events.push({ type: 'sceneReset' });
      }
      return;
    }
    SL.world.step(demo.world, SL.autopilot(demo.world));
    forward(flow, demo.world, true);
    if (demo.timer >= C.flow.demoPlaySteps || demo.world.over) {
      demo.phase = 'title';
      demo.timer = 0;
      flow.events.push({ type: 'sceneReset' });
    }
  }

  // A charge whose button was let go during the pause is dropped, not fired.
  function resume(flow, input) {
    if (!input.fire) SL.world.cancelCharge(flow.world);
    flow.events.push({ type: 'resume', charge: flow.world.ship.charge });
  }

  function step(flow, input) {
    input = input || {};
    flow.events = [];
    flow.time++;

    if (input.pause && (flow.state === 'countdown' || flow.state === 'playing')) {
      flow.paused = !flow.paused;
      if (flow.paused) flow.events.push({ type: 'pause' });
      else resume(flow, input);
    }
    if (flow.paused) return flow;
    flow.timer++;

    switch (flow.state) {
      case 'demo':
        if (input.coin) insertCoin(flow);
        else stepDemo(flow);
        break;

      case 'coin':
        if (flow.timer === 45) flow.events.push({ type: 'coinDrop' });
        if (flow.timer === 66) flow.events.push({ type: 'coinAccept' });
        if (flow.timer >= C.flow.coinSteps) {
          enter(flow, 'countdown');
          flow.games++;
          flow.world = SL.world.create(flow.seed + flow.games * 7919);
          flow.world.live = false;
          flow.events.push({ type: 'sceneReset' }, { type: 'count', value: 3 });
        }
        break;

      case 'countdown':
        SL.world.step(flow.world, input);
        forward(flow, flow.world, false);
        if (flow.timer >= C.flow.countdownSteps) {
          flow.world.live = true;
          enter(flow, 'playing');
          flow.events.push({ type: 'go' });
        } else if (flow.timer % 60 === 0) {
          flow.events.push({ type: 'count', value: 3 - flow.timer / 60 });
        }
        break;

      case 'playing':
        SL.world.step(flow.world, input);
        forward(flow, flow.world, false);
        if (flow.world.over) enter(flow, 'gameover');
        break;

      case 'gameover':
        if (input.coin) insertCoin(flow);
        else if (flow.timer >= C.flow.gameOverSteps) {
          enter(flow, 'demo');
          flow.world = null;
          flow.demo = createDemo(flow.seed + flow.games);
          flow.events.push({ type: 'sceneReset' });
        }
        break;
    }
    return flow;
  }

  // Seconds left on the game over screen.
  function gameOverSeconds(flow) {
    return Math.max(0, Math.ceil((C.flow.gameOverSteps - flow.timer) / C.stepsPerSecond));
  }

  SL.flow = { create: createFlow, step, gameOverSeconds };
})(globalThis.SL || (globalThis.SL = {}));

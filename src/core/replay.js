// Records a game as version, and for each mission played a seed and the key changes per
// step. Because the simulation is deterministic, playing it back gives exactly the same
// game and score.
(function (SL) {
  'use strict';
  // The order is part of the format.
  // 'auto' is whether autofire is on, not the key that switches it.
  const BITS = ['up', 'down', 'left', 'right', 'fire', 'module', 'bomb', 'cancel', 'auto'];

  function encode(input) {
    let mask = 0;
    for (let i = 0; i < BITS.length; i++) if (input[BITS[i]]) mask |= 1 << i;
    return mask;
  }

  function decode(mask) {
    const input = {};
    for (let i = 0; i < BITS.length; i++) input[BITS[i]] = !!(mask & (1 << i));
    return input;
  }

  function createRecording() {
    return { version: SL.VERSION, runs: [], score: 0 };
  }

  // A new mission begins. The equipment carried over is not stored: it follows from the
  // missions before.
  function startRun(recording, seed, opts) {
    const stored = Object.assign({}, opts);
    delete stored.carry;
    recording.runs.push({ seed, opts: stored, steps: 0, changes: [], last: 0 });
  }

  // Call with the input of every step the world is given.
  function record(recording, input) {
    const run = recording.runs[recording.runs.length - 1];
    const mask = encode(input);
    if (mask !== run.last) {
      run.changes.push([run.steps, mask]);
      run.last = mask;
    }
    run.steps++;
  }

  function createPlayer(run) {
    let step = 0, next = 0, mask = 0;
    return {
      get done() { return step >= run.steps; },
      input() {
        while (next < run.changes.length && run.changes[next][0] <= step) mask = run.changes[next++][1];
        step++;
        return decode(mask);
      }
    };
  }

  // Plays a whole recording and returns the world of the last mission.
  function play(recording) {
    if (recording.version !== SL.VERSION) throw new Error('recording from version ' + recording.version);
    let world = null;
    for (const run of recording.runs) {
      const opts = world ? Object.assign({ carry: SL.world.carryOf(world) }, run.opts) : run.opts;
      world = SL.world.create(run.seed, opts);
      const player = createPlayer(run);
      while (!player.done) SL.world.step(world, player.input());
    }
    return world;
  }

  SL.replay = { encode, decode, createRecording, startRun, record, createPlayer, run: play };
})(globalThis.SL || (globalThis.SL = {}));

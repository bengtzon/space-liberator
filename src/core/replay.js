// Records a game as version, seed and key changes per step. Because the simulation is
// deterministic, playing it back gives exactly the same game and score.
(function (SL) {
  'use strict';
  // The order is part of the format.
  const BITS = ['up', 'down', 'left', 'right', 'fire', 'module', 'bomb', 'cancel'];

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

  function createRecording(seed, opts) {
    return { version: SL.VERSION, seed, opts: Object.assign({}, opts), steps: 0, changes: [], last: 0, score: 0 };
  }

  // Call with the input of every step the world is given.
  function record(recording, input) {
    const mask = encode(input);
    if (mask !== recording.last) {
      recording.changes.push([recording.steps, mask]);
      recording.last = mask;
    }
    recording.steps++;
  }

  function createPlayer(recording) {
    let step = 0, next = 0, mask = 0;
    return {
      get done() { return step >= recording.steps; },
      input() {
        while (next < recording.changes.length && recording.changes[next][0] <= step) mask = recording.changes[next++][1];
        step++;
        return decode(mask);
      }
    };
  }

  // Runs a whole recording and returns the finished world.
  function run(recording) {
    if (recording.version !== SL.VERSION) throw new Error('recording from version ' + recording.version);
    const world = SL.world.create(recording.seed, recording.opts);
    const player = createPlayer(recording);
    while (!player.done) SL.world.step(world, player.input());
    return world;
  }

  SL.replay = { encode, decode, createRecording, record, createPlayer, run };
})(globalThis.SL || (globalThis.SL = {}));

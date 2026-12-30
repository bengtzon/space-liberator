// Says an important tip again, in other words, to a player who has not yet done what it
// is about. At most twice, and never once it has been done. Pure logic: the words are in
// story.js as coach_<tip>_1 and coach_<tip>_2.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;

  // What the player has been seen to do. Carried to the next mission.
  const DOES = { chargedShot: 'charge', bomb: 'bomb', moduleToggle: 'module' };

  const enemy = (world, type) => world.enemies.some(e => e.type === type && !e.dead && e.x < C.width - 40);

  // when: does the tip apply just now. at: after how many such steps it is said.
  const TIPS = {
    charge: { at: [60 * 45, 60 * 110], when: () => true },
    module: { at: [60 * 25, 60 * 70], when: w => !!w.module },
    capsule: {
      at: [60 * 4, 60 * 20], done: w => w.goals.capsules,
      when: w => w.allies.some(a => a.type === 'capsule' && !a.gone && a.x < C.width - 40)
    },
    bulwark: { at: [60 * 5, 60 * 25], done: w => w.stats.kills.bulwark, when: w => enemy(w, 'bulwark') },
    transmitter: { at: [60 * 3, 60 * 12], done: w => w.goals.transmitters, when: w => enemy(w, 'transmitter') },
    clam: { at: [60 * 4, 60 * 16], done: w => w.goals.pearls, when: w => enemy(w, 'clam') },
    cage: { at: [60 * 4, 60 * 16], done: w => w.goals.songs, when: w => enemy(w, 'fishcage') },
    jar: { at: [60 * 4, 60 * 16], done: w => w.goals.voices, when: w => enemy(w, 'voicejar') },
    meter: { at: [60 * 4, 60 * 16], done: w => w.goals.meters, when: w => enemy(w, 'shademeter') },
    ledger: { at: [60 * 4, 60 * 16], done: w => w.goals.ledgers, when: w => enemy(w, 'debtbook') },
    // Horol: the dial while time runs, and the things to be fetched.
    clock: { at: [60 * 4, 60 * 14], done: w => w.done.stopped, when: w => !w.freeze && enemy(w, 'clockwork') },
    counter: { at: [60 * 4, 60 * 16], done: w => w.goals.minutes, when: w => enemy(w, 'counter') },
    cabinet: { at: [60 * 4, 60 * 16], done: w => w.goals.sheets, when: w => enemy(w, 'cabinet') },
    // Said while the guns are slow with heat, the first time at once.
    heat: { at: [1, 60 * 12], when: w => !!w.overheated }
  };

  function say(world, tip) {
    const told = world.coach.told;
    told[tip] = (told[tip] || 0) + 1;
    SL.world.emit(world, 'radio', { line: 'coach_' + tip + '_' + told[tip] });
  }

  // Has the player done what a tip is about?
  const done = (world, name) => !!(world.done[name] || TIPS[name] && TIPS[name].done && TIPS[name].done(world));

  // What the next mission gets, so that a tip is said twice in a game and not in each.
  const copy = coach => ({ steps: Object.assign({}, coach && coach.steps), told: Object.assign({}, coach && coach.told) });

  function step(world) {
    const coach = world.coach;
    for (const e of world.events) if (DOES[e.type]) world.done[DOES[e.type]] = true;
    // Nothing is added to the talk during a boss fight.
    if (world.boss || !world.ship.alive) return;
    // The bomb is brought up after a ship was lost with one still on board.
    if (!world.done.bomb && world.bombs > 0 && (coach.told.bomb || 0) < 2 &&
      world.events.some(e => e.type === 'respawn')) say(world, 'bomb');
    for (const [name, tip] of Object.entries(TIPS)) {
      if (done(world, name) || !tip.when(world)) continue;
      const n = coach.steps[name] = (coach.steps[name] || 0) + 1;
      if (tip.at.includes(n)) say(world, name);
    }
  }

  const create = () => ({ steps: {}, told: {} });

  SL.coach = { create, copy, step, done, TIPS };
})(globalThis.SL || (globalThis.SL = {}));

// Original music, written by a small composer. A theme is a list of bars and a bar is a
// list of notes { t (beat 0..4), len (beats), midi, inst, vel }. No Web Audio here.
(function (SL) {
  'use strict';

  const SCALES = {
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    major: [0, 2, 4, 5, 7, 9, 11],
    harmonic: [0, 2, 3, 5, 7, 8, 11]
  };

  // Chord progressions as scale degrees, four bars each.
  const PROGRESSIONS = {
    minor: [[0, 5, 2, 6], [0, 3, 5, 4], [0, 6, 5, 6], [5, 6, 0, 0], [3, 0, 5, 4], [0, 2, 3, 6], [0, 4, 5, 3], [5, 3, 0, 6]],
    dorian: [[0, 3, 0, 3], [0, 6, 3, 0], [0, 1, 3, 1], [3, 4, 0, 0], [0, 2, 3, 6], [6, 3, 0, 4]],
    phrygian: [[0, 1, 0, 1], [0, 5, 1, 0], [0, 6, 5, 1], [3, 1, 0, 0], [0, 1, 6, 5]],
    major: [[0, 4, 5, 3], [0, 3, 4, 4], [5, 3, 0, 4], [3, 4, 2, 5], [0, 2, 3, 4]],
    harmonic: [[0, 3, 4, 0], [0, 5, 3, 4], [0, 1, 4, 0], [5, 4, 0, 4], [3, 4, 0, 5]]
  };

  // What plays in each kind of eight-bar phrase.
  const FEELS = {
    intro: { drums: 'ticks', bass: 'long', pad: 1, arp: true, lead: false },
    calm: { drums: 'soft', bass: 'long', pad: 1, arp: false, lead: true, sparse: true },
    build: { drums: 'build', bass: 'pulse', pad: 0.9, arp: true, lead: false },
    drive: { drums: 'rock', bass: 'eights', pad: 0.8, arp: false, lead: true },
    peak: { drums: 'full', bass: 'octave', pad: 0.9, arp: true, lead: true, bells: true },
    break: { drums: 'half', bass: 'syncop', pad: 1, arp: true, lead: false, bells: true },
    rush: { drums: 'double', bass: 'gallop', pad: 0.7, arp: true, lead: true }
  };

  // Signature motifs, [beat, length, degree]: they return in every phrase of a theme.
  const MOTIFS = {
    // The fleet: a pompous little fanfare that trips over its own last note.
    fanfare: [[0, 0.5, 0], [0.5, 0.25, 0], [0.75, 0.25, 0], [1, 1, 4], [2, 0.75, 3], [2.75, 0.25, 4], [3, 0.5, 5], [3.5, 0.5, 1]],
    // The Matron's lullaby, three falling steps.
    lullaby: [[0, 1.5, 4], [1.5, 0.5, 2], [2, 2, 0]],
    // Bubbles rising.
    rising: [[0.5, 0.25, 0], [1, 0.25, 2], [1.5, 0.25, 4], [2, 0.25, 7], [2.5, 1.25, 9]]
  };

  // bpm, key, scale and the order of phrases. A theme may name the instrument of its
  // melody, a way of drumming that replaces the rock beats, and a motif of its own.
  const THEMES = {
    title: { bpm: 92, root: 50, scale: 'dorian', form: ['intro', 'calm', 'drive', 'break', 'peak', 'calm'], loop: true },
    stage0: { bpm: 112, root: 52, scale: 'minor', form: ['intro', 'drive', 'calm', 'drive', 'build', 'peak', 'break', 'peak'], loop: true },
    stage1: { bpm: 118, root: 55, scale: 'dorian', form: ['drive', 'drive', 'break', 'build', 'peak', 'calm', 'drive', 'peak'], loop: true },
    stage2: { bpm: 104, root: 49, scale: 'phrygian', form: ['calm', 'build', 'break', 'drive', 'calm', 'build', 'peak'], loop: true },
    stage3: { bpm: 140, root: 54, scale: 'harmonic', form: ['drive', 'rush', 'break', 'build', 'rush', 'peak', 'drive', 'rush', 'peak', 'rush'], loop: true },
    stage4: { bpm: 80, root: 45, scale: 'phrygian', form: ['intro', 'calm', 'build', 'build'], loop: true },
    midboss: { bpm: 132, root: 47, scale: 'phrygian', form: ['break', 'rush', 'drive', 'build', 'rush', 'peak', 'break', 'rush', 'peak'], loop: true },
    boss: { bpm: 148, root: 48, scale: 'harmonic', form: ['build', 'rush', 'peak', 'drive', 'rush', 'break', 'build', 'peak', 'rush', 'peak', 'drive', 'rush'], loop: true },
    gameover: { bpm: 72, root: 50, scale: 'minor', form: ['calm', 'intro', 'calm'], loop: true },
    // Mission 2: storm, ruined city, canyon, camp and the yard before the boss.
    stage5: { bpm: 124, root: 47, scale: 'dorian', form: ['intro', 'break', 'drive', 'build', 'peak', 'calm', 'drive', 'rush', 'peak'], loop: true },
    stage6: { bpm: 100, root: 53, scale: 'minor', form: ['calm', 'calm', 'drive', 'break', 'build', 'peak', 'drive'], loop: true },
    stage7: { bpm: 132, root: 52, scale: 'phrygian', form: ['drive', 'break', 'build', 'rush', 'drive', 'peak', 'break', 'rush', 'peak'], loop: true },
    stage8: { bpm: 116, root: 57, scale: 'harmonic', form: ['build', 'drive', 'calm', 'drive', 'build', 'peak', 'break', 'peak'], loop: true },
    midboss2: { bpm: 144, root: 44, scale: 'harmonic', form: ['build', 'rush', 'break', 'peak', 'rush', 'drive', 'rush', 'peak', 'build'], loop: true },
    boss2: { bpm: 156, root: 46, scale: 'phrygian', form: ['intro', 'build', 'rush', 'peak', 'rush', 'break', 'drive', 'peak', 'build', 'rush', 'peak', 'drive', 'rush'], loop: true },
    // Mission 3: belt, picket line, alongside, inside the hull and the flagship.
    stage9: { bpm: 108, root: 45, scale: 'dorian', form: ['intro', 'calm', 'break', 'drive', 'calm', 'build', 'peak', 'break', 'drive'], loop: true, lead: 'voice' },
    stage10: { bpm: 128, root: 50, scale: 'harmonic', form: ['build', 'drive', 'drive', 'rush', 'break', 'peak', 'drive', 'rush'], loop: true, beat: 'march', motif: 'fanfare', motifInst: 'brass' },
    stage11: { bpm: 120, root: 43, scale: 'minor', form: ['intro', 'drive', 'build', 'peak', 'drive', 'break', 'peak', 'calm', 'build', 'peak'], loop: true, lead: 'brass', beat: 'march' },
    stage12: { bpm: 136, root: 49, scale: 'phrygian', form: ['break', 'break', 'build', 'rush', 'drive', 'break', 'rush', 'peak'], loop: true },
    stage13: { bpm: 76, root: 41, scale: 'harmonic', form: ['intro', 'build', 'build', 'peak'], loop: true, motif: 'fanfare', motifInst: 'choir' },
    midboss3: { bpm: 126, root: 41, scale: 'minor', form: ['build', 'drive', 'peak', 'break', 'rush', 'drive', 'peak', 'build', 'rush'], loop: true, lead: 'brass', beat: 'march' },
    boss3: { bpm: 152, root: 43, scale: 'harmonic', form: ['intro', 'build', 'peak', 'rush', 'drive', 'peak', 'break', 'build', 'rush', 'rush', 'peak', 'calm', 'build', 'peak'], loop: true, motif: 'fanfare', motifInst: 'brass' },
    // Mission 4: kelp, trench, pump works, the silent city and the bell hall.
    stage14: { bpm: 90, root: 53, scale: 'dorian', form: ['intro', 'calm', 'break', 'calm', 'drive', 'break', 'peak', 'calm'], loop: true, lead: 'bell', beat: 'tide', motif: 'rising', motifInst: 'bell' },
    stage15: { bpm: 98, root: 44, scale: 'phrygian', form: ['break', 'calm', 'build', 'break', 'drive', 'build', 'peak', 'break'], loop: true, lead: 'voice', beat: 'tide' },
    stage16: { bpm: 126, root: 46, scale: 'minor', form: ['build', 'drive', 'break', 'drive', 'rush', 'build', 'peak', 'drive'], loop: true, motif: 'rising', motifInst: 'arp' },
    stage17: { bpm: 72, root: 49, scale: 'harmonic', form: ['intro', 'intro', 'calm', 'break', 'intro', 'calm', 'build'], loop: true, lead: 'bell', beat: 'tide', motif: 'lullaby', motifInst: 'voice' },
    stage18: { bpm: 66, root: 39, scale: 'phrygian', form: ['intro', 'calm', 'build', 'build'], loop: true, lead: 'voice', motif: 'lullaby', motifInst: 'bell' },
    midboss4: { bpm: 112, root: 38, scale: 'dorian', form: ['break', 'build', 'drive', 'peak', 'break', 'rush', 'build', 'peak', 'drive'], loop: true, motif: 'rising', motifInst: 'brass' },
    boss4: { bpm: 138, root: 39, scale: 'minor', form: ['intro', 'break', 'build', 'peak', 'drive', 'break', 'rush', 'calm', 'build', 'peak', 'rush', 'peak', 'break', 'drive'], loop: true, lead: 'voice', motif: 'lullaby', motifInst: 'bell' },
    // Mission 5: seed beds, reeds, glass houses, root walls and the heart bed.
    stage19: { bpm: 104, root: 48, scale: 'dorian', form: ['intro', 'drive', 'calm', 'build', 'drive', 'peak', 'break', 'drive'], loop: true, lead: 'bell', motif: 'rising', motifInst: 'voice' },
    stage20: { bpm: 112, root: 45, scale: 'minor', form: ['break', 'build', 'drive', 'calm', 'rush', 'break', 'peak', 'drive'], loop: true, lead: 'voice', beat: 'tide' },
    stage21: { bpm: 132, root: 50, scale: 'harmonic', form: ['drive', 'rush', 'break', 'drive', 'build', 'peak', 'rush', 'break'], loop: true, motif: 'rising', motifInst: 'arp' },
    stage22: { bpm: 122, root: 43, scale: 'phrygian', form: ['build', 'drive', 'rush', 'break', 'build', 'peak', 'drive', 'rush'], loop: true, beat: 'tide', motif: 'lullaby', motifInst: 'brass' },
    stage23: { bpm: 70, root: 40, scale: 'phrygian', form: ['intro', 'calm', 'build', 'build'], loop: true, lead: 'voice' },
    midboss5: { bpm: 138, root: 46, scale: 'phrygian', form: ['rush', 'drive', 'build', 'rush', 'peak', 'break', 'rush', 'drive', 'peak'], loop: true, motif: 'rising', motifInst: 'brass' },
    boss5: { bpm: 146, root: 42, scale: 'harmonic', form: ['intro', 'build', 'rush', 'peak', 'break', 'drive', 'rush', 'peak', 'calm', 'build', 'rush', 'peak'], loop: true, lead: 'voice', motif: 'lullaby', motifInst: 'brass' },
    // Mission 6: the stair, the shelves, the clockwork, the nave and the loft. Strict time.
    // Solm: hand drums and dry strings.
    stage29: { bpm: 96, root: 50, scale: 'phrygian', form: ['intro', 'calm', 'drive', 'calm', 'build', 'drive', 'peak'], loop: true, lead: 'pluck', beat: 'hand', strum: true },
    stage30: { bpm: 108, root: 52, scale: 'harmonic', form: ['drive', 'break', 'drive', 'build', 'peak', 'calm', 'drive'], loop: true, lead: 'pluck', beat: 'hand', strum: true },
    stage31: { bpm: 116, root: 47, scale: 'phrygian', form: ['break', 'drive', 'build', 'rush', 'drive', 'peak', 'break', 'peak'], loop: true, lead: 'pluck', beat: 'hand', strum: true },
    stage32: { bpm: 124, root: 45, scale: 'harmonic', form: ['intro', 'build', 'drive', 'rush', 'peak', 'break', 'rush', 'peak'], loop: true, lead: 'brass', beat: 'hand', strum: true },
    stage33: { bpm: 72, root: 43, scale: 'phrygian', form: ['intro', 'calm', 'build', 'build'], loop: true, lead: 'pluck', beat: 'hand', strum: true },
    stage34: { bpm: 90, root: 53, scale: 'minor', form: ['intro', 'calm', 'break', 'calm', 'drive', 'calm', 'build', 'peak'], loop: true, lead: 'voice', beat: 'hand', strum: true },
    stage35: { bpm: 112, root: 48, scale: 'dorian', form: ['drive', 'calm', 'build', 'drive', 'peak', 'break', 'drive', 'peak'], loop: true, lead: 'pluck', beat: 'hand', strum: true },
    stage36: { bpm: 120, root: 50, scale: 'harmonic', form: ['build', 'drive', 'rush', 'break', 'drive', 'peak', 'build', 'rush', 'peak'], loop: true, lead: 'pluck', beat: 'hand', strum: true },
    stage37: { bpm: 128, root: 46, scale: 'phrygian', form: ['intro', 'drive', 'build', 'rush', 'peak', 'break', 'rush', 'peak'], loop: true, lead: 'brass', beat: 'hand', strum: true },
    stage38: { bpm: 70, root: 41, scale: 'harmonic', form: ['intro', 'calm', 'build', 'build'], loop: true, lead: 'pluck', beat: 'hand', strum: true },
    midboss7: { bpm: 126, root: 43, scale: 'phrygian', form: ['build', 'drive', 'rush', 'break', 'drive', 'peak', 'rush', 'drive', 'peak'], loop: true, lead: 'pluck', beat: 'hand', strum: true },
    midboss8: { bpm: 138, root: 49, scale: 'harmonic', form: ['rush', 'build', 'drive', 'peak', 'break', 'rush', 'drive', 'rush', 'peak'], loop: true, lead: 'brass', beat: 'hand', strum: true },
    boss7: { bpm: 144, root: 45, scale: 'harmonic', form: ['intro', 'build', 'drive', 'peak', 'rush', 'break', 'drive', 'peak', 'build', 'rush', 'peak', 'calm', 'build', 'rush', 'peak'], loop: true, lead: 'pluck', beat: 'hand', strum: true, motif: 'fanfare', motifInst: 'brass' },
    boss8: { bpm: 156, root: 40, scale: 'phrygian', form: ['intro', 'build', 'rush', 'peak', 'drive', 'rush', 'break', 'peak', 'build', 'rush', 'peak', 'calm', 'build', 'rush', 'rush', 'peak'], loop: true, lead: 'brass', beat: 'hand', strum: true, motif: 'fanfare', motifInst: 'pluck' },
    // The vault's figures move every 48 steps: 75 beats a minute, or double that.
    stage24: { bpm: 75, root: 47, scale: 'minor', form: ['intro', 'calm', 'drive', 'build', 'calm', 'drive', 'peak'], loop: true, lead: 'voice', beat: 'march', motif: 'lullaby', motifInst: 'bell' },
    stage25: { bpm: 75, root: 52, scale: 'dorian', form: ['break', 'drive', 'calm', 'build', 'drive', 'peak', 'break', 'drive'], loop: true, lead: 'bell', motif: 'lullaby', motifInst: 'voice' },
    stage26: { bpm: 150, root: 49, scale: 'harmonic', form: ['drive', 'break', 'drive', 'rush', 'build', 'drive', 'peak', 'break'], loop: true, lead: 'bell', beat: 'march' },
    stage27: { bpm: 150, root: 45, scale: 'harmonic', form: ['intro', 'build', 'drive', 'peak', 'calm', 'build', 'rush', 'peak'], loop: true, lead: 'brass', motif: 'lullaby', motifInst: 'choir' },
    stage28: { bpm: 64, root: 38, scale: 'phrygian', form: ['intro', 'calm', 'build', 'build'], loop: true, lead: 'voice', motif: 'lullaby', motifInst: 'choir' },
    midboss6: { bpm: 75, root: 41, scale: 'harmonic', form: ['build', 'drive', 'peak', 'drive', 'break', 'rush', 'build', 'peak', 'drive'], loop: true, lead: 'brass', beat: 'march', motif: 'fanfare', motifInst: 'bell' },
    boss6: { bpm: 150, root: 38, scale: 'minor', form: ['intro', 'build', 'peak', 'rush', 'drive', 'break', 'peak', 'build', 'rush', 'peak', 'calm', 'build', 'rush', 'rush', 'peak'], loop: true, lead: 'voice', motif: 'lullaby', motifInst: 'choir' },
    map: { bpm: 94, root: 55, scale: 'major', form: ['intro', 'calm', 'break', 'drive', 'calm'], loop: true, lead: 'brass', motif: 'rising', motifInst: 'bell' },
    briefing: { bpm: 84, root: 50, scale: 'minor', form: ['intro', 'calm', 'break', 'intro'], loop: true },
    result: { bpm: 96, root: 57, scale: 'major', form: ['calm', 'drive', 'calm'], loop: true }
  };

  // ---- the hymn -----------------------------------------------------------
  // An original melody in major, written out by hand: [beat, length, scale degree].
  const HYMN_A = [
    [[0, 1.5, 4], [1.5, 0.5, 2], [2, 2, 5]],
    [[0, 1, 4], [1, 1, 3], [2, 2, 1]],
    [[0, 1.5, 2], [1.5, 0.5, 4], [2, 1, 7], [3, 1, 6]],
    [[0, 3, 4], [3, 1, 2]]
  ];
  const HYMN_B = [
    [[0, 1.5, 5], [1.5, 0.5, 4], [2, 2, 7]],
    [[0, 1, 8], [1, 1, 7], [2, 2, 4]],
    [[0, 1, 5], [1, 1, 6], [2, 1, 7], [3, 1, 9]],
    [[0, 4, 7]]
  ];
  const HYMN_CHORDS = [0, 4, 5, 0, 3, 4, 3, 0];
  const HYMN_BPM = 92, HYMN_ROOT = 50;

  // It grows quickly enough for the victory scene: one lonely voice for four bars,
  // strings, then choir, and the full orchestra from the ninth bar (about 21 s).
  // After that come a descant verse, a quieter reprise and the full sound once more.
  function hymn() {
    const tune = HYMN_A.concat(HYMN_B);
    const bars = [];
    for (let n = 0; n < 40; n++) {
      const i = n % 8, melodyBar = tune[i], chord = HYMN_CHORDS[i];
      const stage = n < 4 ? 'solo' : n < 6 ? 'strings' : n < 8 ? 'choir' : n < 16 ? 'full' :
        n < 24 ? 'descant' : n < 32 ? 'reprise' : 'finale';
      const big = stage === 'full' || stage === 'descant' || stage === 'finale';
      const bar = [];
      const sing = (inst, octave, vel, shift) => {
        for (const [t, len, d] of melodyBar) add(bar, inst, t, len * 0.97, note(HYMN_ROOT + octave, 'major', d + (shift || 0)), vel);
      };
      for (const step of [0, 2, 4]) add(bar, 'pad', 0, 3.95, note(HYMN_ROOT, 'major', chord + step), stage === 'solo' ? 0.35 : 0.9);
      if (stage === 'solo' || stage === 'strings') sing('voice', 12, 0.95);
      if (stage === 'strings' || stage === 'reprise') {
        add(bar, 'bass', 0, 3.8, note(HYMN_ROOT - 12, 'major', chord), 0.6);
        for (let k = 0; k < 4; k++) add(bar, 'arp', k, 0.8, note(HYMN_ROOT + 12, 'major', chord + [0, 4, 2, 4][k]), 0.35);
      }
      if (stage === 'choir' || stage === 'reprise') sing('choir', 0, stage === 'choir' ? 0.8 : 0.7);
      if (stage === 'choir' || big) {
        add(bar, 'bass', 0, 1.9, note(HYMN_ROOT - 12, 'major', chord), 0.85);
        add(bar, 'bass', 2, 1.9, note(HYMN_ROOT - 12, 'major', chord + (i % 2 ? 4 : 0)), 0.75);
        add(bar, 'timp', 0, 0.6, note(HYMN_ROOT - 12, 'major', chord), stage === 'choir' ? 0.5 : 0.9);
      }
      if (big) {
        // Full choir in two octaves, brass in thirds below, drums and bells.
        sing('choir', 0, 1);
        sing('choir', 12, 0.75);
        sing('brass', 0, 0.8, -2);
        add(bar, 'kick', 0, 0.2, 0, 0.8);
        add(bar, 'snare', 1, 0.2, 0, 0.5);
        add(bar, 'snare', 3, 0.2, 0, 0.5);
        add(bar, 'snare', 3.5, 0.2, 0, 0.35);
        if (i % 4 === 0) add(bar, 'crash', 0, 2, 0, 0.9);
        if (i % 2) add(bar, 'timp', 3, 0.5, note(HYMN_ROOT - 12, 'major', chord + 4), 0.8);
        for (let k = 0; k < 2; k++) add(bar, 'bell', k * 2, 1.6, note(HYMN_ROOT + 24, 'major', chord + [2, 4][k]), 0.6);
      }
      if (stage === 'descant') sing('voice', 12, 0.7, 2);
      if ((stage === 'choir' || big) && i === 7) {
        for (let t = 2; t < 4; t += 0.25) add(bar, 'timp', t, 0.2, note(HYMN_ROOT - 12, 'major', chord), 0.3 + t * 0.12);
      }
      bar.sort((x, y) => x.t - y.t);
      bars.push(bar);
    }
    return bars;
  }

  // The hymn's first phrase, heard softly in other music.
  function hint(bars, from, root, inst, vel) {
    HYMN_A.forEach((melodyBar, i) => {
      const bar = bars[from + i];
      // Makes room for it.
      for (let k = bar.length - 1; k >= 0; k--) if (bar[k].inst === 'lead' || bar[k].inst === 'arp') bar.splice(k, 1);
      for (const [t, len, d] of melodyBar) add(bar, inst, t, len * 0.95, note(root, 'major', d), vel);
      bar.sort((x, y) => x.t - y.t);
    });
  }

  function note(midiRoot, scale, degree) {
    const s = SCALES[scale];
    return midiRoot + Math.floor(degree / 7) * 12 + s[((degree % 7) + 7) % 7];
  }

  function add(bar, inst, t, len, midi, vel) {
    bar.push({ inst, t, len, midi: midi || 0, vel: vel === undefined ? 1 : vel });
  }

  function drums(bar, style, index, rng) {
    const last = index === 7;
    const hats = (step, vel) => {
      for (let t = 0; t < 4; t += step) add(bar, 'hat', t, 0.1, 0, t % 1 ? vel * 0.6 : vel);
    };
    const kicks = list => list.forEach(t => add(bar, 'kick', t, 0.2));
    const snares = list => list.forEach(t => add(bar, 'snare', t, 0.2));
    if (style === 'breeze') {
      // Light and onward: brushed time, a skipping kick and a wooden tick.
      kicks(index % 2 ? [0, 1.75, 2.5] : [0, 2, 3.5]);
      snares([1, 3]);
      hats(0.25, 0.22);
      for (const t of index % 2 ? [0.75, 2.75] : [1.5, 2.25]) add(bar, 'rim', t, 0.1, 0, 0.6);
    } else if (style === 'forge') {
      // Heavy drums, and a hammer that rings on iron off the beat.
      kicks(index % 2 ? [0, 0.5, 2, 2.75] : [0, 0.75, 2, 2.5]);
      snares([1, 3]);
      hats(0.5, 0.35);
      for (const t of index % 2 ? [1.5, 3.5] : [1.5, 3, 3.25]) add(bar, 'anvil', t, 0.3, 0, t === 3.25 ? 0.4 : 0.85);
    } else if (style === 'ticks') {
      hats(1, 0.4);
      if (index % 2 === 0) kicks([0]);
    } else if (style === 'soft') {
      kicks([0, 2.5]);
      add(bar, 'rim', 2, 0.1);
      hats(0.5, 0.35);
    } else if (style === 'rock') {
      kicks(index % 2 ? [0, 1.5, 2] : [0, 2, 2.5]);
      snares([1, 3]);
      hats(0.5, 0.6);
    } else if (style === 'full') {
      kicks(index % 2 ? [0, 0.75, 2, 2.5] : [0, 1.5, 2, 3.5]);
      snares([1, 3]);
      hats(0.25, 0.45);
      add(bar, 'ohat', 3.5, 0.4, 0, 0.6);
    } else if (style === 'double') {
      kicks([0, 0.5, 1.5, 2, 2.5, 3.5]);
      snares([1, 3]);
      hats(0.25, 0.5);
    } else if (style === 'half') {
      kicks([0, 1.75]);
      snares([2]);
      hats(0.5, 0.4);
      if (index % 2) add(bar, 'tom', 3.5, 0.3, 45);
    } else if (style === 'hand') {
      // Hand drums: a deep stroke, open tones and quick slaps on the rim.
      kicks(index % 2 ? [0, 2.5] : [0, 1.75, 2.5]);
      add(bar, 'snare', 3, 0.1, 0, 0.3);
      for (const [t, midi, vel] of [[0.75, 50, 0.7], [1.5, 55, 0.5], [2, 50, 0.6], [3.5, 57, 0.6]]) add(bar, 'tom', t, 0.15, midi, vel);
      for (const t of [0.5, 1, 1.25, 2.75, 3.25, 3.75]) add(bar, 'rim', t, 0.1, 0, t % 1 === 0.25 ? 0.35 : 0.6);
      hats(1, 0.2);
    } else if (style === 'march') {
      // Boots and a rattling snare.
      kicks([0, 2]);
      for (const [t, vel] of [[0.5, 0.35], [1, 0.9], [1.5, 0.3], [1.75, 0.35], [2.5, 0.35], [3, 0.9], [3.25, 0.3], [3.5, 0.5]]) add(bar, 'snare', t, 0.1, 0, vel);
      hats(1, 0.3);
    } else if (style === 'tide') {
      // Slow swells under water.
      kicks(index % 2 ? [0, 2.75] : [0]);
      add(bar, 'snare', 2, 0.1, 0, 0.25);
      hats(1, 0.2);
      add(bar, 'rim', 1.5, 0.1, 0, 0.7);
      add(bar, 'rim', 3.25, 0.1, 0, 0.5);
      if (index % 2 === 0) add(bar, 'ohat', 2, 0.5, 0, 0.45);
      add(bar, 'tom', 3.5, 0.4, index % 4 < 2 ? 41 : 36, 0.35);
    } else if (style === 'build') {
      kicks(index < 4 ? [0, 2] : [0, 1, 2, 3]);
      hats(index < 4 ? 0.5 : 0.25, 0.3 + index * 0.05);
      if (index >= 4) for (let t = 0; t < 4; t += index >= 6 ? 0.25 : 1) add(bar, 'snare', t, 0.1, 0, 0.3 + (index - 4) * 0.12 + t * 0.05);
    }
    if (last) {
      // Ornament at the end of a phrase.
      const start = 3 - Math.floor(rng() * 2);
      for (let t = start, i = 0; t < 4; t += 0.25, i++) add(bar, 'tom', t, 0.2, 52 - i * 2, 0.6);
    }
  }

  function bass(bar, style, theme, chord, next, rng) {
    const low = note(theme.root - 12, theme.scale, chord);
    const fifth = note(theme.root - 12, theme.scale, chord + 4);
    const lead = note(theme.root - 12, theme.scale, next + (next > chord ? -1 : 1));
    if (style === 'long') {
      add(bar, 'bass', 0, 2.75, low, 0.8);
      add(bar, 'bass', 3, 0.9, rng() < 0.5 ? fifth : lead, 0.6);
    } else if (style === 'pulse') {
      for (let t = 0; t < 4; t++) add(bar, 'bass', t, 0.6, low, 0.85);
    } else if (style === 'eights') {
      for (let i = 0; i < 8; i++) add(bar, 'bass', i / 2, 0.4, i === 7 ? lead : i === 3 ? fifth : low, i % 2 ? 0.7 : 0.95);
    } else if (style === 'octave') {
      for (let i = 0; i < 8; i++) add(bar, 'bass', i / 2, 0.35, low + (i % 2 ? 12 : 0), i % 2 ? 0.65 : 0.95);
    } else if (style === 'syncop') {
      for (const [t, m] of [[0, low], [0.75, low], [1.5, fifth], [2.5, low + 12], [3.25, lead]]) add(bar, 'bass', t, 0.45, m, 0.9);
    } else {
      for (let t = 0; t < 4; t++) {
        add(bar, 'bass', t, 0.3, low, 0.95);
        add(bar, 'bass', t + 0.5, 0.2, low, 0.6);
        add(bar, 'bass', t + 0.75, 0.2, t === 3 ? lead : low + 12, 0.6);
      }
    }
  }

  const RHYTHMS = [
    [[0, 1], [1, 0.5], [1.5, 1.5], [3, 1]],
    [[0, 0.75], [0.75, 0.75], [1.5, 0.5], [2, 2]],
    [[0, 0.5], [0.5, 0.5], [1, 1], [2, 0.75], [2.75, 1.25]],
    [[0, 1.5], [1.5, 0.5], [2, 1], [3, 0.5], [3.5, 0.5]],
    [[0.5, 0.5], [1, 0.5], [1.5, 1], [2.5, 0.5], [3, 1]],
    [[0, 2], [2, 1], [3, 1]],
    [[0, 0.25], [0.25, 0.25], [0.5, 1], [2, 0.5], [2.5, 1.5]],
    [[0, 3], [3, 1]]
  ];

  // Eight bars of melody: a motif, its answer, a contrast and a close.
  function melody(rng, feel) {
    const pick = () => RHYTHMS[feel.sparse ? (rng() < 0.5 ? 5 : 7) : Math.floor(rng() * RHYTHMS.length)];
    const motif = () => {
      const rhythm = pick();
      let d = [0, 2, 4][Math.floor(rng() * 3)];
      return rhythm.map(([t, len]) => {
        const here = d;
        d += [-2, -1, -1, 1, 1, 2, 3][Math.floor(rng() * 7)];
        d = Math.max(-2, Math.min(9, d));
        return [t, len, here];
      });
    };
    const a = motif(), b = motif(), c = motif();
    const end = [[0, 1, 2], [1, 1, 1], [2, 2, 0]];
    const turn = m => m.map(([t, len, d], i) => [t, len, i === m.length - 1 ? d + (rng() < 0.5 ? 1 : -1) : d]);
    return [a, b, turn(a), c, a.map(([t, len, d]) => [t, len, d + 2]), b, turn(c), end];
  }

  function phrase(theme, feelName, rng, number) {
    const feel = FEELS[feelName];
    const progressions = PROGRESSIONS[theme.scale];
    const first = progressions[Math.floor(rng() * progressions.length)];
    const second = progressions[Math.floor(rng() * progressions.length)];
    const chords = first.concat(second);
    const tune = feel.lead ? melody(rng, feel) : null;
    const arpShape = [[0, 2, 4, 7], [0, 4, 7, 4], [7, 4, 2, 0], [0, 4, 2, 7], [0, 7, 4, 9]][Math.floor(rng() * 5)];
    const octave = number % 3 === 2 ? 24 : 12;
    return chords.map((chord, i) => {
      const bar = [];
      const next = chords[(i + 1) % 8];
      const own = theme.beat && ['rock', 'full', 'soft', 'half'].includes(feel.drums);
      drums(bar, own ? theme.beat : feel.drums, i, rng);
      if (theme.motif && feelName !== 'build' && (i === 0 || i === 4)) {
        const octaveUp = theme.motifInst === 'bell' ? 24 : 12;
        for (const [t, len, d] of MOTIFS[theme.motif]) add(bar, theme.motifInst, t, len * 0.92, note(theme.root + octaveUp, theme.scale, chord + d), 0.7);
      }
      if (i === 0 && feelName !== 'intro' && feelName !== 'calm') add(bar, 'crash', 0, 1.5);
      bass(bar, feel.bass, theme, chord, next, rng);
      // Open chords leave the third out: root, fifth and the ninth above.
      for (const step of theme.open ? [0, 4, 8] : [0, 2, 4]) add(bar, 'pad', 0, 3.9, note(theme.root, theme.scale, chord + step), feel.pad);
      if (feel.arp) {
        const speed = feelName === 'intro' || feelName === 'break' ? 0.5 : 0.25;
        for (let k = 0; k * speed < 4; k++) {
          const d = chord + arpShape[k % arpShape.length];
          add(bar, 'arp', k * speed, speed * 0.8, note(theme.root + 12, theme.scale, d), k % 4 ? 0.6 : 0.9);
        }
      }
      // Dry strings, strummed short under the melody.
      if (theme.strum && feelName !== 'build') {
        for (const [t, step, vel] of [[0, 0, 0.9], [0.75, 4, 0.5], [1.5, 2, 0.7], [2.5, 7, 0.6], [3, 4, 0.8], [3.5, 2, 0.5]]) {
          add(bar, 'pluck', t, 0.3, note(theme.root, theme.scale, chord + step), vel);
        }
      }
      if (tune) {
        // The motif has the bar to itself.
        const taken = theme.motif && (i === 0 || i === 4);
        if (!taken) for (const [t, len, d] of tune[i]) add(bar, theme.lead && number % 2 === 0 ? theme.lead : 'lead', t, len * 0.92, note(theme.root + octave, theme.scale, chord + d), 0.95);
      }
      if (feel.bells && i % 4 === 3) {
        for (let k = 0; k < 3; k++) add(bar, 'bell', 2 + k * 0.5, 0.8, note(theme.root + 24, theme.scale, chord + [4, 2, 7][k]), 0.7);
      }
      // A grace note ornament now and then.
      if (tune && rng() < 0.25 && tune[i].length) {
        const [t, , d] = tune[i][0];
        if (t >= 0.25) add(bar, 'lead', t - 0.12, 0.1, note(theme.root + octave, theme.scale, chord + d + 1), 0.6);
      }
      bar.sort((x, y) => x.t - y.t);
      return bar;
    });
  }

  // Horol ticks in seven: seven eighths to a bar, counted two, two and three.
  const horol = (name, bpm, root, scale, form, extra) => {
    THEMES[name] = Object.assign({ bpm, root, scale, form: form.split(' '), loop: true, lead: 'bell', beat: 'march', seven: true }, extra);
  };
  horol('stage39', 104, 50, 'dorian', 'intro calm drive calm build drive peak');
  horol('stage40', 112, 48, 'minor', 'drive break drive build peak calm drive', { lead: 'pluck' });
  horol('stage41', 118, 45, 'harmonic', 'break drive build rush drive peak break peak');
  horol('stage42', 124, 43, 'minor', 'intro build drive rush peak break rush peak', { lead: 'brass' });
  horol('stage43', 76, 41, 'harmonic', 'intro calm build build', { lead: 'pluck' });
  horol('stage44', 108, 52, 'minor', 'intro calm break drive calm build peak', { lead: 'voice' });
  horol('stage45', 116, 47, 'phrygian', 'drive calm build drive peak break drive peak');
  horol('stage46', 126, 49, 'harmonic', 'build drive rush break drive peak build rush peak', { lead: 'pluck' });
  horol('stage47', 132, 44, 'phrygian', 'intro drive build rush peak break rush peak', { lead: 'brass' });
  horol('stage48', 72, 38, 'minor', 'intro calm build build', { lead: 'voice' });
  horol('midboss9', 132, 46, 'harmonic', 'build drive rush break drive peak rush drive peak');
  horol('midboss10', 140, 42, 'phrygian', 'rush build drive peak break rush drive rush peak', { lead: 'brass' });
  horol('boss9', 150, 43, 'harmonic', 'intro build drive peak rush break drive peak build rush peak calm build rush peak',
    { lead: 'brass', motif: 'fanfare', motifInst: 'bell' });
  horol('boss10', 160, 40, 'phrygian', 'intro build rush peak drive rush break peak build rush peak calm build rush rush peak',
    { lead: 'brass', motif: 'lullaby', motifInst: 'voice' });

  // Cindra: slow, low and heavy, with hammers on iron.
  const forge = (name, bpm, root, scale, form, extra) => {
    THEMES[name] = Object.assign({ bpm, root, scale, form: form.split(' '), loop: true, lead: 'brass', beat: 'forge' }, extra);
  };
  forge('stage49', 92, 38, 'minor', 'intro calm drive calm build drive peak');
  forge('stage50', 100, 36, 'phrygian', 'drive break drive build peak calm drive', { lead: 'pluck' });
  forge('stage51', 96, 41, 'harmonic', 'break drive build drive peak calm break peak', { lead: 'voice' });
  forge('stage52', 108, 35, 'minor', 'intro build drive rush peak break rush peak');
  forge('stage53', 66, 33, 'phrygian', 'intro calm build build', { lead: 'voice' });
  forge('stage54', 104, 38, 'phrygian', 'intro drive break drive build peak drive');
  forge('stage55', 112, 36, 'harmonic', 'drive calm build drive peak break drive peak', { lead: 'pluck' });
  forge('stage56', 106, 43, 'dorian', 'build drive calm drive build peak rush peak');
  forge('stage57', 116, 34, 'harmonic', 'intro drive build rush peak break rush peak');
  forge('stage58', 64, 31, 'minor', 'intro calm build build', { lead: 'voice' });
  forge('midboss11', 120, 37, 'harmonic', 'build drive rush break drive peak rush drive peak');
  forge('midboss12', 126, 35, 'phrygian', 'rush build drive peak break rush drive rush peak');
  forge('boss11', 132, 34, 'harmonic', 'intro build drive peak rush break drive peak build rush peak calm build rush peak',
    { motif: 'fanfare', motifInst: 'brass' });
  forge('boss12', 140, 32, 'phrygian', 'intro build rush peak drive rush break peak build rush peak calm build rush rush peak',
    { motif: 'fanfare', motifInst: 'voice' });

  // Windfall: woodwind and open chords, light and floating, with more drive in a fight.
  const air = (name, bpm, root, scale, form, extra) => {
    THEMES[name] = Object.assign({ bpm, root, scale, form: form.split(' '), loop: true, lead: 'reed', beat: 'breeze', open: true }, extra);
  };
  air('stage59', 96, 50, 'dorian', 'intro calm calm drive calm build drive calm');
  air('stage60', 104, 52, 'dorian', 'calm drive calm build drive break calm drive peak');
  air('stage61', 112, 55, 'dorian', 'drive calm build drive peak calm drive break');
  air('stage62', 116, 48, 'minor', 'intro calm drive build rush peak break drive peak');
  air('stage63', 76, 45, 'minor', 'intro calm build build', { lead: 'voice' });
  air('stage64', 100, 47, 'minor', 'intro calm drive calm build drive break peak');
  air('stage65', 110, 54, 'dorian', 'calm drive build calm drive peak break drive');
  air('stage66', 118, 45, 'minor', 'intro drive build rush peak break drive peak');
  air('stage67', 124, 50, 'harmonic', 'build drive rush break drive peak rush peak');
  air('stage68', 72, 43, 'harmonic', 'intro calm build build', { lead: 'voice' });
  air('midboss13', 130, 50, 'dorian', 'build drive rush break drive peak rush drive peak');
  air('midboss14', 136, 47, 'minor', 'rush build drive peak break rush drive rush peak');
  air('boss13', 144, 45, 'minor', 'intro build drive peak rush break drive peak build rush peak calm build rush peak',
    { motif: 'fanfare', motifInst: 'reed' });
  air('boss14', 152, 43, 'harmonic', 'intro build rush peak drive rush break peak build rush peak calm build rush rush peak',
    { motif: 'fanfare', motifInst: 'brass' });

  // Cuts a bar of four beats down to seven eighths, and lets every eighth tick.
  function inSeven(bar) {
    const cut = bar.filter(n => n.t < 3.5 && n.inst !== 'hat').map(n => Object.assign({}, n, { len: Math.min(n.len, 3.6 - n.t) }));
    for (let k = 0; k < 7; k++) {
      cut.push({ t: k * 0.5, len: 0.1, midi: 0, inst: 'hat', vel: k === 0 ? 0.8 : k === 2 || k === 4 ? 0.6 : 0.3 });
    }
    return cut.sort((x, y) => x.t - y.t);
  }

  const cache = {};
  function compose(name) {
    if (cache[name]) return cache[name];
    if (name === 'anthem') return (cache[name] = { name, bpm: HYMN_BPM, bars: hymn(), loop: true });
    const theme = THEMES[name];
    let seed = 7;
    for (const ch of name) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
    const rng = SL.createRng(seed);
    const bars = [];
    theme.form.forEach((feel, i) => bars.push(...phrase(theme, feel, rng, i)));
    // Quiet reminders of the hymn: in the title music and in the result.
    // The title is in D dorian, which has the notes of C major: the hymn is sung in C.
    if (name === 'title') {
      hint(bars, 12, theme.root + 10, 'voice', 0.55);
      hint(bars, 36, theme.root + 10, 'bell', 0.6);
    }
    // Early, so that it is heard while the result is on screen.
    if (name === 'result') hint(bars, 2, theme.root + 12, 'voice', 0.6);
    cache[name] = theme.seven ? { name, bpm: theme.bpm, bars: bars.map(inSeven), loop: theme.loop, beats: 3.5 }
      : { name, bpm: theme.bpm, bars, loop: theme.loop };
    return cache[name];
  }

  // Which theme belongs to the current moment. null means silence.
  function themeFor(flow) {
    if (flow.state === 'demo') return 'title';
    if (flow.state === 'coin') return null;
    if (flow.state === 'select') return 'map';
    if (flow.state === 'briefing') return 'briefing';
    if (flow.state === 'victory') return 'anthem';
    // After a world is freed the hymn goes on to the end, without starting over.
    if (flow.state === 'result') return SL.story.MISSIONS[flow.mission].anthem ? 'anthem' : 'result';
    if (flow.state === 'entry' || flow.state === 'gameover') return flow.world && flow.world.won ? 'anthem' : 'gameover';
    const world = flow.world;
    if (!world.live) return null;
    // The hymn rises as soon as a boss falls.
    if (world.boss) return world.boss.dying ? 'anthem' : ['boss', 'boss2', 'boss3', 'boss4', 'boss5', 'boss6', 'boss7', 'boss8', 'boss9', 'boss10', 'boss11', 'boss12', 'boss13', 'boss14'][world.mission] || 'boss';
    for (const [type, name] of [['foreman', 'midboss'], ['stormcaller', 'midboss2'], ['broadside', 'midboss3'], ['dredger', 'midboss4'],
      ['pruner', 'midboss5'], ['cantor', 'midboss6'], ['crawler', 'midboss7'], ['lensbarge', 'midboss8'], ['timeclock', 'midboss9'], ['warden', 'midboss10'], ['ladle', 'midboss11'], ['steamhammer', 'midboss12'], ['airmeter', 'midboss13'], ['winch', 'midboss14']]) {
      if (world.enemies.some(e => e.type === type)) return name;
    }
    return 'stage' + (world.level ? world.level.data.sections[world.level.section].look : 0);
  }

  SL.composer = { THEMES, compose, themeFor };
})(globalThis.SL || (globalThis.SL = {}));

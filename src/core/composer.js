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

  // bpm, key, scale and the order of phrases.
  const THEMES = {
    title: { bpm: 92, root: 50, scale: 'dorian', form: ['intro', 'calm', 'drive', 'break', 'peak', 'calm'], loop: true },
    stage0: { bpm: 112, root: 52, scale: 'minor', form: ['intro', 'drive', 'calm', 'drive', 'build', 'peak', 'break', 'peak'], loop: true },
    stage1: { bpm: 118, root: 55, scale: 'dorian', form: ['drive', 'drive', 'break', 'build', 'peak', 'calm', 'drive', 'peak'], loop: true },
    stage2: { bpm: 104, root: 49, scale: 'phrygian', form: ['calm', 'build', 'break', 'drive', 'calm', 'build', 'peak'], loop: true },
    stage3: { bpm: 140, root: 54, scale: 'harmonic', form: ['drive', 'rush', 'break', 'build', 'rush', 'peak', 'drive', 'rush', 'peak', 'rush'], loop: true },
    stage4: { bpm: 80, root: 45, scale: 'phrygian', form: ['intro', 'calm', 'build', 'build'], loop: true },
    midboss: { bpm: 132, root: 47, scale: 'phrygian', form: ['break', 'rush', 'drive', 'build', 'rush', 'peak', 'break', 'rush', 'peak'], loop: true },
    boss: { bpm: 148, root: 48, scale: 'harmonic', form: ['build', 'rush', 'peak', 'drive', 'rush', 'break', 'build', 'peak', 'rush', 'peak', 'drive', 'rush'], loop: true },
    victory: { bpm: 108, root: 55, scale: 'major', form: ['peak', 'drive', 'calm', 'peak'], loop: true },
    gameover: { bpm: 72, root: 50, scale: 'minor', form: ['calm', 'intro', 'calm'], loop: true }
  };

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
    if (style === 'ticks') {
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
      drums(bar, feel.drums, i, rng);
      if (i === 0 && feelName !== 'intro' && feelName !== 'calm') add(bar, 'crash', 0, 1.5);
      bass(bar, feel.bass, theme, chord, next, rng);
      for (const step of [0, 2, 4]) add(bar, 'pad', 0, 3.9, note(theme.root, theme.scale, chord + step), feel.pad);
      if (feel.arp) {
        const speed = feelName === 'intro' || feelName === 'break' ? 0.5 : 0.25;
        for (let k = 0; k * speed < 4; k++) {
          const d = chord + arpShape[k % arpShape.length];
          add(bar, 'arp', k * speed, speed * 0.8, note(theme.root + 12, theme.scale, d), k % 4 ? 0.6 : 0.9);
        }
      }
      if (tune) {
        for (const [t, len, d] of tune[i]) add(bar, 'lead', t, len * 0.92, note(theme.root + octave, theme.scale, chord + d), 0.95);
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

  const cache = {};
  function compose(name) {
    if (cache[name]) return cache[name];
    const theme = THEMES[name];
    let seed = 7;
    for (const ch of name) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
    const rng = SL.createRng(seed);
    const bars = [];
    theme.form.forEach((feel, i) => bars.push(...phrase(theme, feel, rng, i)));
    cache[name] = { name, bpm: theme.bpm, bars, loop: theme.loop };
    return cache[name];
  }

  // Which theme belongs to the current moment. null means silence.
  function themeFor(flow) {
    if (flow.state === 'demo') return 'title';
    if (flow.state === 'coin') return null;
    if (flow.state === 'victory') return 'victory';
    if (flow.state === 'entry' || flow.state === 'gameover') return flow.world && flow.world.won ? 'victory' : 'gameover';
    const world = flow.world;
    if (!world.live) return null;
    if (world.boss) return world.boss.dying ? 'victory' : 'boss';
    if (world.enemies.some(e => e.type === 'foreman')) return 'midboss';
    return 'stage' + (world.level ? world.level.section : 0);
  }

  SL.composer = { THEMES, compose, themeFor };
})(globalThis.SL || (globalThis.SL = {}));

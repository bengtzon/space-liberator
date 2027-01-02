// Sound effects synthesised with Web Audio, and the mixer for effects and music.
// No sound files.
(function (SL) {
  'use strict';

  function create() {
    let ctx = null, master = null, sfx = null, music = null, duckGain = null, noise = null;
    let charger = null, engine = null, player = null, settings = { music: 7, sound: 8 };
    let muted = false;
    const recent = new Map();
    // While somebody talks the music is lowered well and the effects a little. It comes
    // back only after a moment of quiet, so it does not pump between lines.
    const TALK = { music: 0.32, sfx: 0.8, down: 0.12, up: 0.5, hold: 90 };
    let talkGain = null, talkSfx = null, quiet = 0, lowered = false;

    function talk(talking) {
      quiet = talking ? TALK.hold : Math.max(0, quiet - 1);
      const low = quiet > 0;
      if (low === lowered) return;
      lowered = low;
      const now = ctx.currentTime, time = low ? TALK.down : TALK.up;
      talkGain.gain.setTargetAtTime(low ? TALK.music : 1, now, time);
      talkSfx.gain.setTargetAtTime(low ? TALK.sfx : 1, now, time);
    }

    function volumes() {
      if (!ctx) return;
      master.gain.value = muted ? 0 : 0.7;
      sfx.gain.value = (settings.sound / 10) ** 1.5 * 0.85;
      music.gain.value = (settings.music / 10) ** 1.5 * 0.5;
    }

    // Browsers only allow sound after a key press.
    function unlock() {
      const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Ctor) return;
      if (!ctx) {
        ctx = new Ctor();
        master = ctx.createGain();
        // Keeps many effects at once from distorting.
        if (ctx.createDynamicsCompressor) {
          const comp = ctx.createDynamicsCompressor();
          master.connect(comp);
          comp.connect(ctx.destination);
        } else master.connect(ctx.destination);
        sfx = ctx.createGain();
        music = ctx.createGain();
        duckGain = ctx.createGain();
        talkGain = ctx.createGain();
        talkSfx = ctx.createGain();
        sfx.connect(talkSfx);
        talkSfx.connect(master);
        music.connect(duckGain);
        duckGain.connect(talkGain);
        talkGain.connect(master);
        noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const data = noise.getChannelData(0);
        const rng = SL.createRng(3);
        for (let i = 0; i < data.length; i++) data[i] = rng() * 2 - 1;
        volumes();
        if (SL.music) player = SL.music.create(ctx, music, noise);
      }
      if (ctx.state === 'suspended') ctx.resume();
    }

    function envelope(volume, start, length, pan) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.0002, volume), start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
      if (pan && ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.value = pan;
        gain.connect(panner);
        panner.connect(sfx);
      } else gain.connect(sfx);
      return gain;
    }

    function tone(type, from, to, length, volume, delay, pan) {
      const start = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(from, start);
      osc.frequency.exponentialRampToValueAtTime(to, start + length);
      osc.connect(envelope(volume, start, length, pan));
      osc.start(start);
      osc.stop(start + length + 0.02);
    }

    function burst(from, to, length, volume, delay, pan, kind) {
      const start = ctx.currentTime + (delay || 0);
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = kind || 'lowpass';
      filter.frequency.setValueAtTime(from, start);
      filter.frequency.exponentialRampToValueAtTime(to, start + length);
      src.connect(filter);
      filter.connect(envelope(volume, start, length, pan));
      src.start(start);
      src.stop(start + length + 0.02);
    }

    function notes(type, list, step, length, volume) {
      list.forEach((f, i) => tone(type, f, f, length, volume, i * step, i % 2 ? 0.3 : -0.3));
    }

    // Lowers the music for a moment so that an important sound is heard.
    function duck(depth, length) {
      const now = ctx.currentTime, g = duckGain.gain;
      if (g.cancelScheduledValues) g.cancelScheduledValues(now);
      g.setValueAtTime(depth, now);
      g.linearRampToValueAtTime(depth, now + length * 0.5);
      g.linearRampToValueAtTime(1, now + length);
    }

    function stopCharge() {
      if (!charger) return;
      charger.osc.stop();
      charger.gain.disconnect();
      charger = null;
    }

    function startCharge(charge) {
      stopCharge();
      const done = charge || 0;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(90 * Math.pow(520 / 90, done), ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.01 + 1.04 * (1 - done));
      gain.gain.value = 0.06;
      osc.connect(gain);
      gain.connect(sfx);
      osc.start();
      charger = { osc, gain };
    }

    // One explosion per kind of enemy.
    const BOOMS = {
      drone: v => { burst(3200, 200, 0.22, 0.4 * v); tone('square', 420, 90, 0.14, 0.12 * v); },
      hunter: v => { burst(5000, 300, 0.3, 0.42 * v); tone('sawtooth', 900, 80, 0.28, 0.16 * v); },
      turret: v => { burst(1400, 90, 0.55, 0.6 * v); tone('triangle', 130, 34, 0.45, 0.45 * v); burst(6000, 1500, 0.2, 0.2 * v, 0.06, 0, 'highpass'); },
      guard: v => { burst(2000, 100, 0.6, 0.5 * v); tone('square', 210, 40, 0.5, 0.22 * v); [1320, 990].forEach((f, i) => tone('triangle', f, f * 0.9, 0.4, 0.14 * v, i * 0.06)); },
      miner: v => { burst(1800, 80, 0.7, 0.55 * v); tone('sawtooth', 180, 30, 0.6, 0.25 * v); tone('sine', 700, 200, 0.3, 0.2 * v, 0.08); },
      mine: v => { burst(4500, 400, 0.18, 0.45 * v, 0, 0, 'bandpass'); tone('square', 640, 120, 0.12, 0.2 * v); },
      carrier: v => { burst(2600, 150, 0.4, 0.4 * v); notes('triangle', [784, 1175], 0.07, 0.2, 0.18 * v); },
      splitter: v => { tone('sine', 300, 900, 0.18, 0.35 * v); tone('sine', 310, 80, 0.3, 0.3 * v, 0.05); burst(2500, 500, 0.25, 0.25 * v); },
      shard: v => { tone('triangle', 1600, 500, 0.1, 0.25 * v); burst(5000, 1000, 0.1, 0.2 * v); },
      raider: v => { burst(3500, 120, 0.4, 0.5 * v); tone('sawtooth', 520, 60, 0.4, 0.2 * v); tone('square', 260, 50, 0.3, 0.12 * v, 0.05); },
      kite: v => { burst(5000, 600, 0.25, 0.35 * v); tone('triangle', 1200, 200, 0.25, 0.2 * v); },
      sparker: v => { notes('square', [1760, 1320, 990], 0.03, 0.08, 0.14 * v); burst(8000, 800, 0.35, 0.4 * v); },
      walker: v => { burst(900, 60, 0.7, 0.6 * v); tone('square', 120, 30, 0.6, 0.3 * v); tone('triangle', 600, 100, 0.2, 0.2 * v, 0.1); },
      silo: v => { burst(1600, 80, 0.6, 0.55 * v); tone('sawtooth', 240, 40, 0.5, 0.25 * v); burst(4000, 900, 0.2, 0.25 * v, 0.12); },
      rocket: v => { burst(3000, 300, 0.2, 0.35 * v); tone('square', 500, 100, 0.15, 0.14 * v); },
      borer: v => { burst(700, 80, 0.8, 0.6 * v); tone('sawtooth', 300, 50, 0.5, 0.2 * v); },
      warder: v => { burst(2600, 200, 0.3, 0.4 * v); tone('triangle', 880, 220, 0.2, 0.2 * v); },
      stormcaller: v => {
        for (let i = 0; i < 8; i++) burst(3200 - i * 300, 60, 0.6, 0.6 * v, i * 0.16, (i % 3 - 1) * 0.6);
        tone('sawtooth', 240, 20, 1.8, 0.4 * v);
      },
      foreman: v => {
        for (let i = 0; i < 6; i++) burst(2400 - i * 250, 60, 0.6, 0.6 * v, i * 0.17, (i % 2 ? 0.5 : -0.5));
        tone('sawtooth', 160, 22, 1.4, 0.4 * v);
      },
      rock: v => { burst(800, 70, 0.6, 0.6 * v); tone('triangle', 110, 40, 0.35, 0.35 * v); burst(2500, 400, 0.15, 0.2 * v, 0.05, 0, 'bandpass'); },
      pebble: v => { burst(1600, 200, 0.2, 0.35 * v); tone('triangle', 260, 90, 0.12, 0.2 * v); },
      dart: v => { burst(5500, 500, 0.22, 0.35 * v); tone('sawtooth', 1400, 200, 0.2, 0.14 * v); },
      cannon: v => { burst(1500, 90, 0.6, 0.55 * v); tone('square', 160, 36, 0.5, 0.25 * v); },
      bulwark: v => { tone('sine', 1200, 120, 0.6, 0.35 * v); burst(6000, 300, 0.45, 0.4 * v, 0.05); notes('triangle', [880, 660, 440], 0.06, 0.2, 0.16 * v); },
      transmitter: v => { for (let i = 0; i < 4; i++) tone('square', 1500 - i * 260, 1200 - i * 260, 0.12, 0.2 * v, i * 0.1); burst(2000, 80, 0.8, 0.6 * v, 0.2); },
      broadside: v => {
        for (let i = 0; i < 9; i++) burst(3000 - i * 260, 60, 0.6, 0.6 * v, i * 0.15, (i % 3 - 1) * 0.6);
        tone('sawtooth', 150, 20, 1.9, 0.4 * v);
      },
      jelly: v => { tone('sine', 900, 200, 0.25, 0.3 * v); tone('sine', 1350, 300, 0.2, 0.14 * v, 0.04); burst(1200, 300, 0.2, 0.2 * v); },
      angler: v => { tone('sawtooth', 320, 50, 0.5, 0.25 * v); burst(1500, 100, 0.5, 0.45 * v); tone('sine', 1100, 1800, 0.18, 0.14 * v, 0.1); },
      eel: v => { tone('sine', 700, 90, 0.5, 0.35 * v); burst(2200, 150, 0.45, 0.4 * v, 0.04); },
      urchin: v => { notes('triangle', [1480, 1109, 1661], 0.03, 0.09, 0.16 * v); burst(5000, 700, 0.2, 0.3 * v); },
      diver: v => { burst(1300, 90, 0.45, 0.5 * v); tone('square', 240, 60, 0.3, 0.18 * v); tone('sine', 500, 1400, 0.25, 0.1 * v, 0.12); },
      torpedo: v => { burst(2000, 100, 0.3, 0.45 * v); tone('triangle', 200, 50, 0.25, 0.3 * v); },
      clam: v => { burst(900, 80, 0.5, 0.55 * v); notes('triangle', [784, 988, 1175, 1568], 0.07, 0.3, 0.2 * v); },
      dredger: v => {
        for (let i = 0; i < 9; i++) burst(2000 - i * 180, 50, 0.6, 0.6 * v, i * 0.16, (i % 3 - 1) * 0.6);
        tone('square', 130, 18, 1.9, 0.35 * v);
      },
      pod: v => { burst(1400, 120, 0.3, 0.4 * v); tone('sine', 260, 90, 0.25, 0.25 * v); },
      creeper: v => { burst(800, 90, 0.5, 0.45 * v); tone('sawtooth', 130, 40, 0.4, 0.2 * v); },
      puffer: v => { burst(3000, 300, 0.35, 0.3 * v, 0, 0, 'bandpass'); tone('sine', 600, 150, 0.3, 0.2 * v); },
      shears: v => { notes('square', [1760, 1175], 0.03, 0.06, 0.12 * v); burst(2500, 200, 0.2, 0.35 * v); },
      fishcage: v => { burst(5000, 600, 0.3, 0.35 * v); notes('triangle', [659, 880, 1047, 1319], 0.06, 0.3, 0.2 * v); },
      pruner: v => {
        for (let i = 0; i < 9; i++) burst(2400 - i * 220, 60, 0.6, 0.6 * v, i * 0.15, (i % 3 - 1) * 0.6);
        tone('square', 180, 22, 1.8, 0.35 * v);
      },
      fork: v => { tone('sine', 880, 870, 0.7, 0.2 * v); tone('sine', 1320, 1300, 0.5, 0.1 * v); burst(3000, 500, 0.15, 0.2 * v); },
      metronome: v => { tone('square', 420, 100, 0.12, 0.3 * v); burst(1200, 90, 0.5, 0.45 * v); },
      usher: v => { tone('triangle', 440, 110, 0.3, 0.25 * v); burst(1600, 150, 0.3, 0.3 * v); },
      note: v => tone('triangle', 1175, 587, 0.12, 0.2 * v),
      voicejar: v => { burst(7000, 1500, 0.35, 0.35 * v); [523, 659, 784].forEach((f, i) => tone('sine', f, f * 1.01, 1.2, 0.14 * v, i * 0.08)); },
      cantor: v => {
        for (let i = 0; i < 9; i++) burst(2000 - i * 180, 50, 0.6, 0.55 * v, i * 0.16, (i % 3 - 1) * 0.6);
        [110, 117, 156].forEach(f => tone('sawtooth', f, f * 0.3, 2, 0.15 * v));
      },
      part: v => {
        for (let i = 0; i < 3; i++) burst(3000, 80, 0.5, 0.55 * v, i * 0.12, i - 1);
        tone('triangle', 110, 28, 0.9, 0.5 * v);
      }
    };

    const sounds = {
      shot: v => { tone('square', 1040, 260, 0.07, 0.09 * v); burst(7000, 2000, 0.04, 0.07 * v, 0, 0, 'highpass'); },
      chargedShot: (v, e) => {
        tone('sawtooth', 300 + 300 * e.ratio, 50, 0.4, 0.3 * v);
        tone('square', 1200, 200, 0.2, 0.1 * v);
        burst(5000, 250, 0.35, 0.35 * v);
      },
      // Each level adds a layer: a second voice at 2, a deep body at 3.
      weapon: (v, e) => {
        const level = e.level || 1;
        if (e.weapon === 'laser') {
          tone('sine', 1900, 700, 0.14, 0.2 * v, 0, -0.3);
          if (level > 1) tone('sine', 2400, 900, 0.16, 0.16 * v, 0.02, 0.3);
          if (level > 2) { tone('square', 960, 320, 0.2, 0.1 * v, 0.04); burst(9000, 4000, 0.1, 0.1 * v, 0, 0, 'highpass'); }
        } else if (e.weapon === 'missile') {
          burst(600, 4000, 0.3, 0.2 * v);
          if (level > 1) tone('triangle', 200, 520, 0.2, 0.14 * v, 0.03);
          if (level > 2) { burst(300, 2000, 0.45, 0.28 * v, 0.06); tone('sawtooth', 110, 300, 0.3, 0.12 * v); }
        } else if (e.weapon === 'arc') {
          burst(7000, 1800, 0.12, 0.24 * v, 0, 0, 'bandpass');
          tone('sawtooth', 900 + level * 120, 140, 0.1, 0.12 * v);
          if (level > 1) burst(9000, 3000, 0.08, 0.2 * v, 0.05, 0, 'highpass');
          if (level > 2) tone('square', 120, 60, 0.18, 0.2 * v);
        } else if (e.weapon === 'spread') {
          burst(3000, 700, 0.09, (0.18 + level * 0.08) * v, 0, 0, 'bandpass');
          if (level > 1) tone('square', 380, 180, 0.07, 0.12 * v);
          if (level > 2) tone('triangle', 150, 60, 0.12, 0.3 * v);
        } else {
          tone('sawtooth', 160 - level * 25, 90, 0.16 + level * 0.07, 0.22 * v);
          if (level > 1) { tone('sawtooth', 1100, 300, 0.2, 0.12 * v); burst(8000, 3000, 0.18, 0.14 * v, 0, 0, 'highpass'); }
          if (level > 2) { tone('square', 70, 45, 0.45, 0.22 * v); burst(1200, 200, 0.35, 0.3 * v); }
        }
      },
      speedUp: (v, e) => {
        notes('square', [440, 660, 880, 1320].slice(0, 1 + e.level), 0.06, 0.14, 0.18 * v);
        burst(400, 6000, 0.5, 0.3 * v);
        tone('sawtooth', 70, 140 + e.level * 40, 0.6, 0.2 * v);
      },
      autofire: (v, e) => notes('square', e.on ? [660, 990] : [660, 440], 0.06, 0.09, 0.14 * v),
      wind: v => burst(300, 1500, 2.2, 0.3 * v, 0.2, 0, 'bandpass'),
      boltWarning: v => { tone('sawtooth', 90, 900, 1.1, 0.14 * v); notes('square', [1480, 1480, 1480], 0.3, 0.06, 0.1 * v); },
      bolt: v => { burst(9000, 200, 0.5, 0.7 * v); tone('square', 120, 30, 0.6, 0.35 * v); },
      rumble: v => { burst(250, 60, 1.1, 0.5 * v); tone('sine', 55, 34, 0.9, 0.35 * v); },
      lob: v => tone('sine', 420, 150, 0.22, 0.24 * v),
      ventWarn: v => { for (let i = 0; i < 6; i++) tone('sine', 300 + i * 90, 700 + i * 90, 0.08, 0.13 * v, i * 0.16); },
      vent: v => { burst(500, 4000, 0.9, 0.5 * v, 0, 0, 'bandpass'); tone('sine', 70, 45, 0.6, 0.3 * v); },
      // The bell: one deep struck note that hangs in the water.
      toll: v => { [98, 196, 233, 294].forEach((f, i) => tone('sine', f, f * 0.99, 1.6 - i * 0.2, 0.3 * v / (i + 1))); burst(600, 80, 0.3, 0.2 * v); },
      unlock: v => notes('triangle', [523, 784, 1047], 0.07, 0.2, 0.22 * v),
      rescue: v => notes('triangle', [587, 740, 880, 1175], 0.1, 0.45, 0.26 * v),
      allyHit: v => { tone('square', 200, 90, 0.14, 0.2 * v); burst(2000, 500, 0.1, 0.2 * v); },
      // A short beep for every other letter on the radio.
      blip: (v, e) => tone('square', e.pitch, e.pitch * 1.06, 0.035, 0.05 * v),
      chargeFull: v => notes('triangle', [1320, 1760], 0.05, 0.1, 0.2 * v),
      hit: v => { tone('square', 340, 150, 0.05, 0.12 * v); burst(3000, 900, 0.05, 0.12 * v); },
      // A shot that does not bite: a dull clank and the whine of a ricochet.
      clink: v => { tone('triangle', 190, 120, 0.09, 0.3 * v); burst(700, 250, 0.07, 0.22 * v); tone('sine', 1500, 520, 0.14, 0.05 * v, 0.02); },
      explosion: (v, e) => (BOOMS[e.kind] || BOOMS.drone)(v, e),
      playerDeath: v => {
        burst(3500, 50, 1.3, 0.85 * v);
        tone('sawtooth', 440, 28, 1.1, 0.35 * v);
        tone('square', 220, 40, 0.8, 0.2 * v, 0.1);
      },
      shieldLost: v => { tone('sine', 1500, 200, 0.4, 0.35 * v); burst(6000, 1000, 0.3, 0.3 * v); },
      bomb: v => {
        burst(200, 6000, 0.35, 0.4 * v);
        burst(5000, 40, 1.4, 0.8 * v, 0.3);
        tone('sine', 90, 24, 1.4, 0.7 * v, 0.3);
      },
      empty: v => tone('square', 130, 110, 0.1, 0.2 * v),
      pickup: (v, e) => e.quiet || notes('square', [660, 990, 1320], 0.05, 0.12, 0.16 * v),
      moduleGet: v => { notes('triangle', [392, 587, 784, 1175], 0.08, 0.3, 0.25 * v); burst(500, 5000, 0.4, 0.15 * v); },
      moduleToggle: v => { tone('sine', 500, 900, 0.09, 0.22 * v); tone('sine', 900, 700, 0.08, 0.15 * v, 0.07); },
      drop: v => notes('sine', [1175, 880], 0.08, 0.15, 0.2 * v),
      extraLife: v => notes('square', [660, 880, 1320, 1760], 0.09, 0.16, 0.18 * v),
      enemyShot: v => { tone('triangle', 520, 300, 0.09, 0.14 * v); },
      telegraph: v => notes('square', [988, 988], 0.11, 0.07, 0.14 * v),
      dash: v => burst(500, 5000, 0.3, 0.25 * v, 0, 0, 'bandpass'),
      mineDrop: v => tone('sine', 240, 120, 0.14, 0.2 * v),
      split: v => tone('sine', 200, 1200, 0.2, 0.3 * v),
      // Solm: a beam of sunlight, the heat warnings and a mirror swinging round.
      sunbeam: v => { tone('sawtooth', 1500, 420, 0.35, 0.16 * v); burst(5000, 2000, 0.3, 0.14 * v, 0, 0, 'bandpass'); },
      overheat: v => notes('square', [330, 262, 196], 0.14, 0.13, 0.18 * v),
      cooled: v => notes('triangle', [523, 784], 0.1, 0.12, 0.16 * v),
      mirrorTurned: v => notes('triangle', [880, 1320, 1760], 0.07, 0.1, 0.18 * v),
      // Cindra: a horn before the lava rises, its rumble, the guns taking heat, a splash,
      // the hammer on the anvil and lava that pours.
      lavaWarn: (v, e) => {
        if (!e.rising) return;
        for (let i = 0; i < 2; i++) {
          tone('sawtooth', 196, 196, 0.5, 0.2 * v, i * 0.7);
          tone('square', 147, 147, 0.5, 0.12 * v, i * 0.7);
        }
      },
      lavaMove: v => { burst(300, 90, 1.1, 0.24 * v); tone('sine', 55, 40, 0.9, 0.2 * v); },
      glowOn: v => notes('triangle', [440, 659, 880], 0.05, 0.14, 0.16 * v),
      glowOff: v => tone('triangle', 520, 300, 0.18, 0.08 * v),
      splash: v => { burst(1600, 200, 0.45, 0.26 * v, 0, 0, 'bandpass'); tone('sine', 220, 60, 0.3, 0.18 * v); },
      // Windfall: a bellows drawing breath, its gust, a stream turned round, a shot blown
      // back and a thing taken.
      intake: v => burst(200, 1400, 1.4, 0.2 * v, 0, 0, 'bandpass'),
      gust: v => burst(1800, 300, 1.2, 0.24 * v, 0, 0, 'bandpass'),
      reverse: v => { notes('triangle', [392, 587, 784], 0.08, 0.14, 0.2 * v); burst(400, 2400, 0.4, 0.18 * v, 0, 0, 'bandpass'); },
      turned: v => tone('sine', 700, 1400, 0.1, 0.12 * v),
      stolen: v => notes('square', [784, 523], 0.09, 0.1, 0.16 * v),
      anvil: v => { tone('square', 1240, 1200, 0.18, 0.08 * v); tone('square', 1870, 1840, 0.12, 0.05 * v); burst(3000, 800, 0.08, 0.2 * v); },
      lavaPour: v => burst(700, 250, 0.8, 0.18 * v),
      // Horol: the machines stop, tick before they go, and start.
      timeStop: v => { tone('square', 900, 120, 0.5, 0.16 * v); notes('triangle', [1568, 1175, 784], 0.08, 0.1, 0.18 * v); },
      timeWarn: v => { tone('square', 1760, 1760, 0.04, 0.16 * v); tone('square', 1320, 1320, 0.04, 0.12 * v, 0.12); },
      timeStart: v => { tone('sawtooth', 90, 220, 0.3, 0.18 * v); burst(1200, 400, 0.15, 0.12 * v); },
      wound: v => { for (let i = 0; i < 5; i++) tone('square', 300 + i * 90, 300 + i * 90, 0.04, 0.1 * v, i * 0.06); },
      raiderWarning: v => notes('square', [740, 554, 740, 554], 0.14, 0.11, 0.2 * v),
      warning: v => { for (let i = 0; i < 4; i++) { tone('sawtooth', 330, 494, 0.32, 0.22 * v, i * 0.45); tone('square', 165, 247, 0.32, 0.12 * v, i * 0.45); } },
      checkpoint: v => notes('triangle', [523, 784], 0.1, 0.25, 0.22 * v),
      gate: v => { tone('sawtooth', 70, 55, 0.25, 0.14 * v); burst(900, 200, 0.2, 0.1 * v); },
      beamCharge: v => { tone('sawtooth', 80, 700, 1.15, 0.16 * v); tone('sine', 160, 1400, 1.15, 0.12 * v); },
      beamFire: v => { burst(6000, 500, 0.8, 0.45 * v); tone('sawtooth', 220, 180, 0.8, 0.28 * v); },
      claw: v => { burst(800, 3000, 0.25, 0.3 * v); tone('square', 90, 60, 0.3, 0.2 * v); },
      speech: v => notes('square', [196, 165, 208], 0.09, 0.07, 0.12 * v),
      // The crackle of a radio opening and closing.
      squelch: (v, e) => {
        burst(e.on ? 1400 : 2600, e.on ? 2600 : 1400, 0.07, 0.09 * v, 0, 0, 'bandpass');
        tone('square', e.on ? 1500 : 900, e.on ? 1500 : 900, 0.03, 0.03 * v);
      },
      coreOpen: v => tone('sine', 180, 620, 0.4, 0.22 * v),
      bossDown: v => {
        for (let i = 0; i < 12; i++) burst(3000 - i * 150, 50, 0.7, 0.6 * v, i * 0.22, (i % 3 - 1) * 0.6);
        tone('sawtooth', 200, 20, 3, 0.4 * v);
      },
      tally: v => tone('square', 1175, 1175, 0.05, 0.14 * v),
      // A metallic clink: inharmonic partials, struck twice.
      coinDrop: () => [0, 0.09].forEach(d => [2093, 3322, 4699, 6271].forEach((f, i) =>
        tone(i ? 'sine' : 'triangle', f, f * 0.99, 0.32, 0.22 / (i + 1), d, i % 2 ? 0.3 : -0.3))),
      coinAccept: () => {
        tone('square', 988, 988, 0.08, 0.2);
        tone('square', 1319, 1319, 0.4, 0.2, 0.08);
        tone('sine', 2637, 2637, 0.4, 0.08, 0.08);
      },
      count: () => { tone('square', 440, 440, 0.18, 0.22); tone('sine', 220, 220, 0.25, 0.3); },
      go: () => { notes('square', [880, 1108, 1320], 0.02, 0.45, 0.14); burst(1000, 6000, 0.4, 0.15); },
      pause: () => tone('square', 600, 300, 0.1, 0.15),
      resume: () => tone('square', 300, 600, 0.1, 0.15),
      menuMove: () => tone('square', 700, 700, 0.04, 0.12),
      menuSelect: () => tone('square', 700, 1100, 0.08, 0.14),
      menuError: () => tone('square', 180, 120, 0.18, 0.2)
    };

    // Sounds that may come many times in one step are limited.
    const MIN_GAP = { blip: 0.05, allyHit: 0.1, hit: 0.04, clink: 0.09,explosion: 0.03, enemyShot: 0.07, shot: 0.03, drop: 0.1 };
    const DUCK = { playerDeath: [0.25, 1.6], warning: [0.3, 2], bomb: [0.3, 1.5], raiderWarning: [0.55, 0.7], beamCharge: [0.55, 1.2], coinDrop: [0.4, 0.8], bossDown: [0.2, 3], boltWarning: [0.55, 1.1], bolt: [0.4, 0.8] };
    // Heard from the demo, only softly.
    const DEMO = ['shot', 'weapon', 'explosion', 'chargedShot', 'bomb'];

    return {
      unlock,
      get muted() { return muted; },
      get running() { return !!ctx && ctx.state !== 'suspended'; },
      toggleMute() {
        muted = !muted;
        volumes();
      },
      configure(next) {
        settings = next;
        volumes();
      },
      // talking: is a line being read or shown on the radio just now.
      handle(events, flow, talking) {
        // A context that a joystick could not start would play everything at once later.
        if (!ctx || ctx.state === 'suspended') return;
        talk(!!talking);
        for (const e of events) {
          if (e.demo) {
            if (DEMO.includes(e.type)) play(e, 0.25);
            continue;
          }
          if (e.type === 'sceneReset') duckGain.gain.value = 1;
          if (e.type === 'settings') {
            settings = flow.settings;
            volumes();
          }
          if (e.type === 'chargeStart') startCharge();
          else if (e.type === 'resume' && e.charge > 0) startCharge(e.charge);
          else if (e.type === 'chargeEnd' || e.type === 'pause' || e.type === 'coinStart' || e.type === 'sceneReset') stopCharge();
          play(e, 1);
        }
        hum(flow);
        if (player) player.update(flow);
      }
    };

    // The engine: higher and louder for every speed step. Silent while paused.
    function hum(flow) {
      const world = flow.state === 'playing' ? flow.world : null;
      if (!world) {
        if (engine) {
          engine.osc.stop();
          engine.gain.disconnect();
          engine = null;
        }
        return;
      }
      if (!engine) {
        const osc = ctx.createOscillator(), gain = ctx.createGain(), low = ctx.createBiquadFilter();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(50, ctx.currentTime);
        low.type = 'lowpass';
        low.frequency.setValueAtTime(420, ctx.currentTime);
        gain.gain.value = 0;
        osc.connect(low);
        low.connect(gain);
        gain.connect(sfx);
        osc.start();
        engine = { osc, gain, key: '' };
      }
      const on = !flow.paused && !flow.menu && world.live && world.ship.alive;
      const key = world.speedLevel + '' + on;
      if (key === engine.key) return;
      engine.key = key;
      engine.gain.gain.value = on ? 0.05 + world.speedLevel * 0.012 : 0;
      engine.osc.frequency.setValueAtTime(50 + world.speedLevel * 17, ctx.currentTime);
    }

    function play(e, volume) {
      if (!sounds[e.type]) return;
      const key = e.type + (e.kind || '');
      const now = ctx.currentTime;
      if (MIN_GAP[e.type] && now - (recent.get(key) || -1) < MIN_GAP[e.type]) return;
      recent.set(key, now);
      sounds[e.type](volume, e);
      if (DUCK[e.type] && volume === 1) duck(DUCK[e.type][0], DUCK[e.type][1]);
    }
  }

  SL.audio = { create };
})(globalThis.SL || (globalThis.SL = {}));

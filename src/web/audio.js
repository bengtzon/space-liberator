// Sound effects synthesised with Web Audio. No sound files.
(function (SL) {
  'use strict';

  function create() {
    let ctx = null, master = null, noise = null, charger = null;
    let muted = false;

    // Browsers only allow sound after a key press.
    function unlock() {
      const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Ctor) return;
      if (!ctx) {
        ctx = new Ctor();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.5;
        master.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = noise.getChannelData(0);
        const rng = SL.createRng(3);
        for (let i = 0; i < data.length; i++) data[i] = rng() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
    }

    function envelope(volume, start, length) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
      gain.connect(master);
      return gain;
    }

    function tone(type, from, to, length, volume, delay) {
      const start = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(from, start);
      osc.frequency.exponentialRampToValueAtTime(to, start + length);
      osc.connect(envelope(volume, start, length));
      osc.start(start);
      osc.stop(start + length + 0.02);
    }

    function burst(from, to, length, volume) {
      const start = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(from, start);
      filter.frequency.exponentialRampToValueAtTime(to, start + length);
      src.connect(filter);
      filter.connect(envelope(volume, start, length));
      src.start(start);
      src.stop(start + length + 0.02);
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
      gain.gain.value = 0.07;
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      charger = { osc, gain };
    }

    const sounds = {
      shot: v => tone('square', 880, 220, 0.08, 0.12 * v),
      chargedShot: (v, e) => {
        tone('sawtooth', 300 + 300 * e.ratio, 60, 0.35, 0.3 * v);
        burst(4000, 300, 0.3, 0.3 * v);
      },
      chargeFull: v => tone('triangle', 1320, 1760, 0.12, 0.25 * v),
      hit: v => tone('square', 320, 140, 0.06, 0.15 * v),
      explosion: v => {
        burst(2600, 120, 0.35, 0.45 * v);
        tone('triangle', 160, 40, 0.25, 0.3 * v);
      },
      playerDeath: v => {
        burst(3000, 60, 1.1, 0.8 * v);
        tone('sawtooth', 420, 30, 0.9, 0.35 * v);
      },
      extraLife: v => [660, 880, 1320].forEach((f, i) => tone('square', f, f, 0.14, 0.2 * v, i * 0.1)),
      // A metallic clink: inharmonic partials, struck twice.
      coinDrop: () => [0, 0.09].forEach(d => [2093, 3322, 4699].forEach((f, i) =>
        tone(i ? 'sine' : 'triangle', f, f * 0.99, 0.28, 0.22 / (i + 1), d))),
      coinAccept: () => {
        tone('square', 988, 988, 0.08, 0.2);
        tone('square', 1319, 1319, 0.35, 0.2, 0.08);
      },
      count: () => tone('square', 440, 440, 0.18, 0.25),
      go: () => tone('square', 880, 880, 0.4, 0.3),
      gameOver: () => [392, 330, 262, 196].forEach((f, i) => tone('triangle', f, f * 0.97, 0.4, 0.35, i * 0.28)),
      pause: () => tone('square', 600, 300, 0.1, 0.15),
      resume: () => tone('square', 300, 600, 0.1, 0.15)
    };

    return {
      unlock,
      get muted() { return muted; },
      toggleMute() {
        muted = !muted;
        if (master) master.gain.value = muted ? 0 : 0.5;
      },
      handle(events) {
        if (!ctx) return;
        for (const e of events) {
          if (e.demo) {
            // The demo is quiet and has no charge hum.
            if (e.type === 'shot' || e.type === 'explosion' || e.type === 'chargedShot') sounds[e.type](0.3, e);
            continue;
          }
          if (e.type === 'chargeStart') startCharge();
          else if (e.type === 'resume' && e.charge > 0) startCharge(e.charge);
          else if (e.type === 'chargeEnd' || e.type === 'pause' || e.type === 'coinStart') stopCharge();
          if (sounds[e.type]) sounds[e.type](1, e);
        }
      }
    };
  }

  SL.audio = { create };
})(globalThis.SL || (globalThis.SL = {}));

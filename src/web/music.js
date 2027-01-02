// Plays the composed themes with synthesised instruments. Changes of theme happen on a
// bar line.
(function (SL) {
  'use strict';
  const AHEAD = 0.2;   // seconds scheduled in advance

  function create(ctx, output, noise) {
    let theme = null, wanted = null, bar = 0, next = 0, barStart = 0, barNotes = null;

    // Echo shared by melody, arpeggio and bells.
    const echoIn = ctx.createGain();
    let delay = null, feedback = null;
    if (ctx.createDelay) {
      delay = ctx.createDelay(1.5);
      feedback = ctx.createGain();
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.setValueAtTime(2200, ctx.currentTime);
      feedback.gain.value = 0.34;
      echoIn.connect(delay);
      delay.connect(tone);
      tone.connect(feedback);
      feedback.connect(delay);
      tone.connect(output);
    }

    const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);

    function out(node, pan, echo) {
      let last = node;
      if (pan && ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = pan;
        node.connect(p);
        last = p;
      }
      last.connect(output);
      if (echo) {
        const send = ctx.createGain();
        send.gain.value = echo;
        last.connect(send);
        send.connect(echoIn);
      }
    }

    function env(at, attack, peak, length, release) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(peak, at + attack);
      g.gain.linearRampToValueAtTime(peak * 0.75, at + Math.max(attack + 0.01, length));
      g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(attack + 0.02, length) + release);
      return g;
    }

    function osc(type, freq, at, until, to, detune) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq, at);
      if (detune && o.detune) o.detune.value = detune;
      o.connect(to);
      o.start(at);
      o.stop(until);
      return o;
    }

    function filtered(type, freq, to, endFreq, at, length) {
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, at === undefined ? ctx.currentTime : at);
      if (endFreq) f.frequency.exponentialRampToValueAtTime(endFreq, at + length);
      if (f.Q) f.Q.value = 2;
      f.connect(to);
      return f;
    }

    function hiss(at, length, type, freq, peak, pan) {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const g = env(at, 0.002, peak, 0.01, length);
      src.connect(filtered(type, freq, g));
      out(g, pan);
      src.start(at, (at * 7) % 0.5);
      src.stop(at + length + 0.05);
    }

    const PLAY = {
      kick(at, n) {
        const g = env(at, 0.002, 0.9 * n.vel, 0.05, 0.14);
        const o = osc('sine', 150, at, at + 0.22, g);
        o.frequency.exponentialRampToValueAtTime(42, at + 0.14);
        out(g);
      },
      snare(at, n) {
        hiss(at, 0.16, 'highpass', 1400, 0.34 * n.vel, 0.08);
        const g = env(at, 0.002, 0.3 * n.vel, 0.02, 0.09);
        osc('triangle', 190, at, at + 0.14, g);
        out(g);
      },
      rim(at, n) {
        hiss(at, 0.04, 'bandpass', 2600, 0.3 * n.vel, -0.25);
      },
      // A hammer on iron: two clashing tones that ring, and the knock of the blow.
      anvil(at, n) {
        for (const [pitch, level] of [[1240, 0.12], [1870, 0.08], [2930, 0.05]]) {
          const g = env(at, 0.001, level * n.vel, 0.02, 0.3);
          osc('square', pitch, at, at + 0.4, g);
          out(g);
        }
        hiss(at, 0.03, 'highpass', 3000, 0.22 * n.vel, 0.1);
      },
      hat(at, n) {
        hiss(at, 0.035, 'highpass', 7800, 0.16 * n.vel, 0.35);
      },
      ohat(at, n) {
        hiss(at, 0.22, 'highpass', 7000, 0.14 * n.vel, 0.35);
      },
      crash(at, n) {
        hiss(at, 1.3, 'highpass', 4200, 0.2 * n.vel, -0.3);
      },
      tom(at, n) {
        const g = env(at, 0.002, 0.45 * n.vel, 0.04, 0.16);
        const o = osc('sine', hz(n.midi), at, at + 0.24, g);
        o.frequency.exponentialRampToValueAtTime(hz(n.midi) * 0.6, at + 0.18);
        out(g, (n.midi - 46) / 14);
      },
      bass(at, n, len) {
        const g = env(at, 0.008, 0.34 * n.vel, len, 0.06);
        const f = filtered('lowpass', 1100, g, 260, at, Math.max(0.1, len));
        osc('sawtooth', hz(n.midi), at, at + len + 0.1, f);
        osc('square', hz(n.midi - 12), at, at + len + 0.1, f);
        out(g);
      },
      pad(at, n, len) {
        for (const side of [-1, 1]) {
          const g = env(at, Math.min(0.5, len * 0.3), 0.05 * n.vel, len, 0.35);
          const f = filtered('lowpass', 700, g, 1500, at, len);
          osc('sawtooth', hz(n.midi), at, at + len + 0.4, f, side * 9);
          out(g, side * 0.65);
        }
      },
      arp(at, n, len) {
        const g = env(at, 0.004, 0.07 * n.vel, len * 0.5, 0.08);
        osc('square', hz(n.midi), at, at + len + 0.1, filtered('lowpass', 3200, g, 900, at, len + 0.05));
        out(g, (n.midi % 5 - 2) / 3, 0.4);
      },
      lead(at, n, len) {
        const g = env(at, 0.015, 0.14 * n.vel, len, 0.1);
        const f = filtered('lowpass', 3600, g);
        const a = osc('square', hz(n.midi), at, at + len + 0.15, f, 5);
        osc('sawtooth', hz(n.midi), at, at + len + 0.15, f, -6);
        // Vibrato on longer notes.
        if (len > 0.3) {
          const depth = ctx.createGain();
          depth.gain.value = hz(n.midi) * 0.008;
          depth.connect(a.frequency);
          osc('sine', 5.5, at + 0.15, at + len + 0.15, depth);
        }
        out(g, -0.12, 0.5);
      },
      // A single soft voice: a near-sine with slow vibrato.
      voice(at, n, len) {
        const g = env(at, 0.09, 0.2 * n.vel, len, 0.25);
        const a = osc('triangle', hz(n.midi), at, at + len + 0.3, filtered('lowpass', 1900, g, 0, at, len));
        const depth = ctx.createGain();
        depth.gain.value = hz(n.midi) * 0.009;
        depth.connect(a.frequency);
        osc('sine', 4.8, at + 0.25, at + len + 0.3, depth);
        out(g, 0, 0.5);
      },
      // A choir: detuned voices spread wide, shaped by two vowel filters.
      choir(at, n, len) {
        for (const side of [-1, 1]) {
          const g = env(at, Math.min(0.28, len * 0.4), 0.11 * n.vel, len, 0.4);
          const ah = filtered('bandpass', 750, g, 0, at, len), oh = filtered('bandpass', 1150, g, 0, at, len);
          for (const cents of [side * 12, side * 4]) {
            const o = osc('sawtooth', hz(n.midi), at, at + len + 0.45, ah, cents);
            o.connect(oh);
          }
          out(g, side * 0.7, 0.25);
        }
      },
      // A woodwind: a hollow tone with breath at its start and a late, slow vibrato.
      reed(at, n, len) {
        const g = env(at, 0.06, 0.13 * n.vel, len, 0.18);
        const f = filtered('lowpass', 2200, g, 0, at, len);
        const a = osc('square', hz(n.midi), at, at + len + 0.25, f);
        osc('triangle', hz(n.midi) * 2, at, at + len + 0.25, f, 4);
        if (len > 0.3) {
          const depth = ctx.createGain();
          depth.gain.value = hz(n.midi) * 0.007;
          depth.connect(a.frequency);
          osc('sine', 5, at + 0.2, at + len + 0.25, depth);
        }
        hiss(at, 0.07, 'bandpass', hz(n.midi) * 3, 0.05 * n.vel, -0.25);
        out(g, -0.25, 0.4);
      },
      brass(at, n, len) {
        const g = env(at, 0.05, 0.11 * n.vel, len, 0.15);
        const f = filtered('lowpass', 500, g, 2400, at, Math.min(0.25, len));
        osc('sawtooth', hz(n.midi), at, at + len + 0.2, f, 7);
        osc('sawtooth', hz(n.midi), at, at + len + 0.2, f, -7);
        out(g, 0.3, 0.15);
      },
      timp(at, n) {
        const g = env(at, 0.004, 0.55 * n.vel, 0.08, 0.5);
        const o = osc('sine', hz(n.midi) * 1.5, at, at + 0.65, g);
        o.frequency.exponentialRampToValueAtTime(hz(n.midi), at + 0.08);
        out(g, -0.2, 0.2);
        hiss(at, 0.08, 'lowpass', 500, 0.18 * n.vel, -0.2);
      },
      // A dry plucked string: bright at once, gone almost at once.
      pluck(at, n, len) {
        const g = env(at, 0.002, 0.13 * n.vel, 0.02, Math.max(0.12, len * 0.6));
        const f = filtered('lowpass', 2600, g, 500, at, 0.14);
        osc('sawtooth', hz(n.midi), at, at + len + 0.2, f);
        osc('triangle', hz(n.midi) * 2.003, at, at + len + 0.2, f);
      },
      bell(at, n, len) {
        const g = env(at, 0.004, 0.09 * n.vel, 0.05, len);
        osc('sine', hz(n.midi), at, at + len + 0.1, g);
        osc('sine', hz(n.midi) * 2.76, at, at + len + 0.1, g);
        out(g, 0.55, 0.6);
      }
    };

    function beat() {
      return 60 / theme.bpm;
    }

    function begin(name) {
      theme = name ? SL.composer.compose(name) : null;
      bar = 0;
      barNotes = null;
      if (theme && delay) delay.delayTime.setValueAtTime(Math.min(1.4, beat() * 0.75), ctx.currentTime);
    }

    function schedule() {
      const now = ctx.currentTime;
      // After the tab has been hidden, carry on from now.
      // barStart is the start of the bar now playing, so it lies up to one bar back.
      if (theme && barStart + (theme.beats || 4) * beat() < now - 1) {
        barStart = now + 0.05;
        barNotes = null;
      }
      while (theme) {
        if (!barNotes) {
          barNotes = theme.bars[bar % theme.bars.length];
          next = 0;
        }
        while (next < barNotes.length && barStart + barNotes[next].t * beat() < now + AHEAD) {
          const n = barNotes[next++];
          PLAY[n.inst](Math.max(now, barStart + n.t * beat()), n, n.len * beat());
        }
        const end = barStart + (theme.beats || 4) * beat();
        if (next < barNotes.length || end >= now + AHEAD) return;
        barStart = end;
        barNotes = null;
        bar++;
        if (wanted !== theme.name) begin(wanted);
      }
    }

    return {
      update(flow) {
        wanted = SL.composer.themeFor(flow);
        if (!theme || !wanted) {
          // Silence starts at once; from silence a theme starts at once.
          if (wanted !== (theme && theme.name)) {
            begin(wanted);
            barStart = ctx.currentTime + 0.05;
          }
        }
        if (theme) schedule();
      },
      get playing() { return theme && theme.name; }
    };
  }

  SL.music = { create };
})(globalThis.SL || (globalThis.SL = {}));

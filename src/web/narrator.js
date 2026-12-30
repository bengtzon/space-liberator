// Decides what is read aloud: the radio during play, a message that has stopped the game,
// the briefing and the victory scene. It only looks at the game, and never changes it.
(function (SL) {
  'use strict';
  const LEAD = 20;    // steps of quiet before the next line of a scene

  // The lines of the scene that is on screen, or null when the radio is what talks.
  function scene(flow) {
    const S = SL.story, m = flow.mission;
    if (flow.state === 'briefing') return { key: 'briefing' + m, lines: S.briefingLines(m, flow.settings) };
    if (flow.state === 'victory') return { key: 'victory' + m, lines: S.outroLines(m, flow.world.kestSaved) };
    if (flow.state !== 'playing') return { key: flow.state, lines: [] };
    if (flow.dialog) return { key: 'dialog' + flow.dialog.id, lines: S.briefLines(flow.dialog.id, flow.settings) };
    return { key: 'playing' + m + ':' + flow.games, lines: null };
  }

  // voice: from SL.voice. muted: is the sound off.
  function create(voice, muted) {
    let key = null, count = 0, since = 0, wait = 0, scripted = false;
    let heard = null, voiced = null, focused = true, was = false;
    // Set when a scene was silenced on the way: its text then appears by time again.
    let timed = false, inScene = false;

    // Stops the voice. A line of a scene that was cut off is read again later.
    function silence() {
      if (inScene) {
        timed = true;
        if (voice.speaking && count > 0) count--;
      }
      voice.cancel();
    }

    const narrator = {
      focus(on) {
        focused = on;
        if (!on) silence();
      },
      // Once per game step, after the screen has been updated. Adds its sounds to the events.
      update(flow, radio) {
        voice.update();
        const s = flow.settings, now = scene(flow);
        if (now.key !== key) {
          // A radio line that is being read is not cut off by a message that stops the
          // game: the message is read after it.
          const stops = now.key.startsWith('dialog') && !inScene;
          const goesOn = !!key && key.startsWith('dialog') && now.key.startsWith('playing') && count === 0;
          if (!stops && !goesOn) voice.cancel();
          key = now.key;
          count = since = 0;
          wait = LEAD;
          timed = false;
        }
        inScene = !!now.lines && now.lines.length > 0;
        const allowed = s.voices && s.voice > 0 && !muted() && focused && !flow.paused && !flow.menu;
        if (!allowed) silence();
        scripted = allowed && !timed && inScene && voice.available;
        if (allowed && now.lines) {
          since++;
          if (!voice.speaking && count < now.lines.length && --wait <= 0) {
            const [who, text] = now.lines[count];
            if (voice.say(who, text, s.voice / 10)) {
              count++;
              since = 0;
              wait = LEAD;
            }
          }
        } else if (allowed && radio.current && radio.current !== heard) {
          heard = radio.current;
          if (voice.say(heard.who, heard.say, s.voice / 10)) voiced = heard;
        }
        // A short crackle of the radio before and after.
        if (voice.speaking !== was) {
          was = voice.speaking;
          if (allowed) flow.events.push({ type: 'squelch', on: was });
        }
      },
      // Is this radio line being read just now, and was it read at all?
      reading: line => !!line && line === voiced && voice.speaking,
      voiced: line => !!line && line === voiced,
      // Is anybody talking? The music is lowered then, also for a radio line without voice.
      talking(flow, radio) {
        if (flow.paused || flow.menu) return false;
        return voice.speaking || flow.state === 'playing' && (!!flow.dialog || !!radio.current);
      },
      // How far a scene has been read: lines begun, and steps since the last one began.
      get script() { return scripted && count >= 0 ? { count, since } : null; }
    };
    return narrator;
  }

  SL.narrator = { create };
})(globalThis.SL || (globalThis.SL = {}));

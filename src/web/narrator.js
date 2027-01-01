// Decides what is read aloud: the radio during play, a message that has stopped the game,
// the briefing and the victory scene. It only looks at the game, and never changes it.
(function (SL) {
  'use strict';
  const LEAD = 20;          // steps of quiet before the next line of a scene
  const LETTERS = 0.9;      // letters of a scene typed per step (see storyart.js)
  const PRELOAD_EVERY = 6;  // steps between two looks for files to load

  // The lines of the scene that is on screen, or null when the radio is what talks.
  function scene(flow) {
    const S = SL.story, m = flow.mission;
    if (flow.state === 'briefing') return { key: 'briefing' + m, lines: S.briefingLines(m, flow.settings) };
    if (flow.state === 'victory') return { key: 'victory' + m, lines: S.outroLines(m, flow.world.kestSaved) };
    if (flow.state !== 'playing') return { key: flow.state, lines: [] };
    if (flow.dialog) return { key: 'dialog' + flow.dialog.id, lines: S.briefLines(flow.dialog.id, flow.settings) };
    return { key: 'playing' + m + ':' + flow.games, lines: null };
  }

  const pair = line => [line[0], line[2] || SL.speech.spoken(line[1])];

  // What is likely to be said soon, the most urgent first.
  function soon(flow, radio, now, count) {
    const S = SL.story, out = [];
    const add = lines => { for (const line of lines) out.push(pair(line)); };
    // On the map it is the chosen mission that comes next, not the last one played.
    const m = flow.state === 'select' ? flow.choice : flow.mission;
    if (now.lines && now.lines.length) add(now.lines.slice(count));
    if (flow.state !== 'playing') {
      // The briefing that comes next, already while the victory scene is up.
      const next = flow.state === 'result' || flow.state === 'victory' ? m + 1 : m;
      if (flow.state !== 'briefing' && S.MISSIONS[next]) add(S.briefingLines(next, flow.settings));
      return out;
    }
    const world = flow.world;
    if (radio.current) out.push([radio.current.who, radio.current.speak]);
    if (radio.peek) for (const q of radio.peek(2)) out.push([q.who, q.speak]);
    // The next radio lines of the level.
    const data = world && world.level && world.level.data;
    if (data && data.talk) {
      for (const t of data.talk.filter(t => t.x > world.scrollX).slice(0, 2)) {
        if (t.line) for (const [who, text] of S.RADIO[t.line] || []) out.push([who, SL.speech.spoken(text)]);
        else add(S.briefLines(t.brief, flow.settings));
      }
    }
    // In a boss fight: what the boss says, and the scene that follows.
    if (world && world.boss) {
      const boss = SL.bosses[world.boss.impl];
      for (const text of Object.values(boss && boss.LINES || {})) out.push([boss.SPEAKER, SL.speech.spoken(text)]);
      add(S.outroLines(m, world.kestSaved));
    }
    return out;
  }

  // voice: from SL.voice. muted: is the sound off.
  function create(voice, muted) {
    let key = null, count = 0, since = 0, wait = 0, scripted = false, recorded = false;
    let heard = null, voiced = null, token = null, focused = true, was = false, clock = 0;
    // The line of a scene that is playing, to know if it failed.
    let sceneLine = null;
    // Set when a scene was silenced on the way: its text then appears by time again.
    let timed = false, inScene = false;

    // Stops the voice. A line of a scene that was cut off is read again later.
    function silence() {
      if (inScene) {
        timed = true;
        if (voice.speaking && count > 0) count--;
        sceneLine = null;
      } else if (voice.speaking) {
        // A radio line that was cut off is heard again, if it is still on when we go on.
        heard = null;
      }
      voice.cancel();
    }

    const typing = text => Math.ceil(text.length / LETTERS) + LEAD;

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
          sceneLine = null;
          // A scene without a single recording is shown as it is without voices.
          recorded = !!now.lines && now.lines.some(line => voice.may(...pair(line)));
        }
        inScene = !!now.lines && now.lines.length > 0;
        const allowed = s.voices && s.voice > 0 && !muted() && focused && !flow.paused && !flow.menu;
        if (!allowed) silence();
        if (s.voices && s.voice > 0 && clock++ % PRELOAD_EVERY === 0) voice.preload(soon(flow, radio, now, count));
        scripted = allowed && !timed && inScene && recorded;
        // A radio line whose text has left the screen before its file came is not said.
        if (!now.lines && voiced && radio.current !== voiced && voice.speaking && !token.started) voice.cancel();
        if (allowed && inScene && recorded) {
          since++;
          // A scene does not stand waiting for a file: it goes on in reading pace, and the
          // file goes on loading.
          if (voice.speaking && sceneLine && !sceneLine.token.started && since > Math.max(sceneLine.time, 90)) {
            voice.cancel();
            sceneLine = null;
            wait = 1;
          }
          if (!voice.speaking && count < now.lines.length && --wait <= 0) {
            // A line that could not be heard still gets the time it takes to read it.
            if (sceneLine && sceneLine.token.failed && since < sceneLine.time) wait = sceneLine.time - since;
            else {
              const line = now.lines[count];
              const [who, words] = pair(line);
              const playing = voice.say(who, words, s.voice / 10);
              count++;
              since = 0;
              sceneLine = playing ? { token: playing, time: typing(line[1]) } : null;
              // Without a recording the line is only typed, and then the next one comes.
              wait = playing ? LEAD : typing(line[1]);
            }
          }
        } else if (allowed && !now.lines && radio.current && radio.current !== heard) {
          heard = radio.current;
          const playing = voice.say(heard.who, heard.speak, s.voice / 10);
          if (playing) {
            voiced = heard;
            token = playing;
          }
        }
        // A short crackle of the radio before and after.
        if (voice.sounding !== was) {
          was = voice.sounding;
          if (allowed) flow.events.push({ type: 'squelch', on: was });
        }
      },
      // Is this radio line being read just now, and was it read at all?
      // While a file is late the radio goes on as without it, with beeps.
      reading: line => !!line && line === voiced && !token.failed && voice.speaking && (token.started || !token.late),
      voiced: line => !!line && line === voiced && !token.failed && (token.started || !token.late),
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

// The story, as data. A new mission adds a briefing, radio lines and an outro here, and
// a level file in src/missions/.
(function (SL) {
  'use strict';

  const PEOPLE = {
    mira: { name: 'MIRA VALE', pitch: 660 },
    zhurr: { name: 'AUTARCH ZHURR', pitch: 150 },
    kest: { name: 'KEST', pitch: 430 }
  };

  // Radio lines: id -> list of [who, text]. Keep them short.
  const RADIO = {
    m1_start: [['mira', 'Skylark, this is Mira. The blockade is yours to break.']],
    m1_module: [['mira', 'Sending you an Orbiter. It bites. Be nice to it.']],
    m1_turbo: [['mira', 'That is a turbo core. Tap a direction twice and hang on.']],
    m1_cargo: [['zhurr', 'My cargo hall! Do you know what crates COST?']],
    m1_drop: [['mira', 'Emergency call! Prisoners are loose in capsules ahead.'], ['mira', 'Down their guards, then fly right into them.']],
    m1_capsule: [['mira', 'Capsule in sight! Clear the guards around it.']],
    m1_saved: [['mira', 'Got them! Three cheers, quietly.']],
    m1_kest: [['kest', 'Kest here. I had almost picked the lock. Almost.'], ['kest', 'Thanks, Skylark. I owe you one.']],
    m1_kest_escaped: [['kest', 'Kest here. Picked my own lock. No, really, it is fine.'], ['kest', 'I will catch up with you.']],
    m1_missed: [['mira', 'We lost that capsule. Eyes forward.']],
    m1_foreman: [['mira', 'That loader is armoured. Aim for the RED CORE, not the arms.']],
    m1_reactor: [['zhurr', 'Turn back! The reactor is very... delicate. Mostly.']],
    m1_boss: [['zhurr', 'Enough. I will crush you myself. With a machine.']],
    m2_start: [['mira', 'You are under the clouds. Watch the lightning, Skylark.']],
    m2_wind: [['mira', 'Gusts ahead. Lean into them.']],
    m2_city: [['mira', 'This was Lume. My city. Mind the falling bits.']],
    m2_zhurr: [['zhurr', 'Those ruins are a feature. I ORDERED them.']],
    m2_kest: [['kest', 'Told you I would catch up. I brought a slightly stolen fighter.']],
    m2_kest_leaves: [['kest', 'Low on fuel. Do not do anything heroic without me.']],
    m2_canyon: [['mira', 'The camp is past the canyon. Stay between the rocks.']],
    m2_stormcaller: [['mira', 'Airship! Only the glowing ENGINES are soft.']],
    m2_camp: [['mira', 'Refugee transports are lifting off. Keep them alive!']],
    m2_refugee: [['mira', 'Transport coming through from behind you. Cover it.']],
    m2_safe: [['mira', 'That one is clear. They are cheering. I can hear it.']],
    m2_lost: [['mira', 'We lost a transport... Keep going. For the rest.']],
    m2_boss: [['zhurr', 'Meet my Jailer. It has never lost a prisoner.'], ['kest', 'It lost me.']]
  };

  const MISSIONS = [
    {
      title: 'CINDER RING',
      place: 'ORBIT OF ORUNE',
      briefing: [
        ['mira', 'Autarch Zhurr has sealed Orune behind the Cinder Ring.'],
        ['mira', 'Break through, and the planet can breathe again.'],
        ['zhurr', 'One little ship? I have SHELVES bigger than that.']
      ],
      objective: 'BREAK THE BLOCKADE: DESTROY THE TYRANT ENGINE',
      bonus: 'BONUS: RESCUE THE THREE PRISON CAPSULES',
      goal: 'capsules', goalName: 'CAPSULES RESCUED', goalTotal: 3,
      outro: [
        ['mira', 'The ring is broken! Look at it burn.'],
        ['zhurr', 'A tactical descent! I am going DOWN on purpose!']
      ],
      // Said in the outro, depending on whether Kest was picked up.
      kestSaved: ['kest', 'I know where he is running. Follow me down.'],
      kestAlone: ['kest', 'Kest here, late as usual. He is heading for the surface.']
    },
    {
      title: 'SURFACE OF ORUNE',
      place: 'THE DROWNED CITY AND THE CAMP',
      briefing: [
        ['mira', 'Zhurr fled to the prison camp beyond Lume.'],
        ['kest', 'Storms, ruins, a canyon. Lovely. I will join you inside.'],
        ['zhurr', 'Come closer. My weather has been waiting.']
      ],
      objective: 'REACH THE CAMP AND DESTROY THE JAILER',
      bonus: 'BONUS: PROTECT THE THREE REFUGEE TRANSPORTS',
      goal: 'refugees', goalName: 'TRANSPORTS SAVED', goalTotal: 3,
      outro: [
        ['mira', 'The camp is open. Everyone is walking out.'],
        ['zhurr', 'You do not understand! If I fail, he will come!'],
        ['zhurr', 'THE CROWN does not forgive. Not me. Not you.'],
        ['kest', '...Who is the Crown?']
      ],
      ending: 'TO BE CONTINUED'
    }
  ];

  // Breaks a line of speech so that it fits in a box.
  function wrap(text, width) {
    const lines = [''];
    for (const word of text.split(' ')) {
      const last = lines[lines.length - 1];
      if (!last) lines[lines.length - 1] = word;
      else if (last.length + word.length + 1 <= width) lines[lines.length - 1] = last + ' ' + word;
      else lines.push(word);
    }
    return lines;
  }

  const TYPE_STEPS = 2;    // steps per letter
  const HOLD_STEPS = 150;  // how long a finished line stays

  // The queue of radio messages. It never stops the game.
  function createRadio() {
    const queue = [];
    let current = null;
    return {
      say(who, text) {
        // Old news is dropped when too much is waiting.
        if (queue.length >= 3) queue.shift();
        queue.push({ who, text: text.toUpperCase() });
      },
      line(id) {
        for (const [who, text] of RADIO[id] || []) this.say(who, text);
      },
      clear() {
        queue.length = 0;
        current = null;
      },
      get current() { return current; },
      // Advances one step. Returns the pitch of a blip when one should sound.
      step() {
        if (!current) {
          const next = queue.shift();
          if (!next) return null;
          current = { who: next.who, text: next.text, shown: 0, t: 0 };
        }
        current.t++;
        if (current.shown < current.text.length) {
          if (current.t % TYPE_STEPS) return null;
          current.shown++;
          return current.text[current.shown - 1] !== ' ' && current.shown % 2 ? PEOPLE[current.who].pitch : null;
        }
        if (current.t > current.text.length * TYPE_STEPS + HOLD_STEPS) current = null;
        return null;
      }
    };
  }

  SL.story = { PEOPLE, RADIO, MISSIONS, wrap, createRadio };
})(globalThis.SL || (globalThis.SL = {}));

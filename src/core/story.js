// The story, as data. A new mission adds a briefing, radio lines and an outro here, and
// a level file in src/missions/.
(function (SL) {
  'use strict';

  const PEOPLE = {
    mira: { name: 'MIRA VALE', pitch: 660 },
    zhurr: { name: 'AUTARCH ZHURR', pitch: 150 },
    kest: { name: 'KEST', pitch: 430 },
    tavi: { name: 'TAVI ORRO', pitch: 540 },
    sill: { name: 'MATRON SILL', pitch: 260 }
  };

  // Radio lines: id -> list of [who, text]. Keep them short.
  const RADIO = {
    m1_start: [['mira', 'Skylark, this is Mira. The blockade is yours to break.']],
    m1_module: [['mira', 'Sending you an Orbiter. It bites. Be nice to it.']],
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
    m2_boss: [['zhurr', 'Meet my Jailer. It has never lost a prisoner.'], ['kest', 'It lost me.']],
    m3_hull: [['mira', 'That is one of his warships. Fly along it, low and careful.'], ['zhurr', 'Do not scratch the paint!']],
    m3_inside: [['mira', 'Straight through the hull. Watch the bulkhead doors.']],
    m3_kest: [['kest', 'Did someone order a slightly stolen fighter? Again?']],
    m3_kest_leaves: [['kest', 'I do not fit in there. Well, the ship does not. Go!']],
    m3_broadside: [['mira', 'Gunship! Only the port that is OPEN can be hurt.']],
    m3_tx: [['mira', 'A transmitter! Knock it out and the fleet goes deaf.']],
    m3_tx_down: [['mira', 'One voice less for Zhurr. Lovely.']],
    m3_tx_missed: [['mira', 'That transmitter got away. Leave it.']],
    m4_pumps: [['tavi', 'Her pump works. The gates shut and the water drags.']],
    m4_city: [['tavi', 'She switched the city off. Whatever glows can bite.']],
    m4_current: [['tavi', 'Current! Do not fight it all the way. Lean.']],
    m4_dredger: [['tavi', 'That digger stole my summer house. Hit the lit cab!']],
    m4_clam: [['tavi', 'Big clam! Wait till it yawns, then let it have it.']],
    m4_pearl: [['tavi', 'Got one! Each pearl holds a song.']],
    m4_clam_missed: [['tavi', 'It kept its pearl. Stingy.']],
    m4_dark: [['sill', 'Lights out, dear. Little ones should be sleeping.']]
  };

  // Messages that stop the game: id -> list of [who, text]. A few per mission, each in
  // a quiet moment, with several lines together.
  const BRIEFS = {
    m1_start: [['mira', 'Skylark, this is Mira. The blockade is yours to break.'], ['mira', 'Press {auto} to switch autofire. Hold {fire} to charge a big shot, then let go.']],
    m1_drop: [['mira', 'Emergency call! Prisoners are loose in capsules ahead.'], ['mira', 'Shoot their guards, then fly right into the capsules.']],
    m1_boss: [['zhurr', 'Enough. I will crush you myself. With a machine.'], ['mira', 'Big one ahead. Shoot the parts that glow.']],
    m2_start: [['mira', 'You are under the clouds. Flashing lines mean lightning.'], ['mira', 'Gusts will push you. Lean into them.']],
    m2_camp: [['mira', 'Refugee transports are lifting off behind you.'], ['mira', 'Keep them alive. Please.']],
    m2_boss: [['zhurr', 'Meet my Jailer. It has never lost a prisoner.'], ['kest', 'It lost me.']],
    m3_start: [['mira', 'The asteroid belt. His fleet hides on the far side.'], ['mira', 'I left you an ARC up ahead. Its lightning leaps between foes.']],
    m3_picket: [['mira', 'The picket line. Three transmitters tie the fleet together.'], ['mira', 'A ship with a green field SHIELDS its friends. Break it first.']],
    m3_boss: [['zhurr', 'Welcome to the Sovereign. Admire it before it admires you.'], ['mira', 'Guns first, then the shields. Then him.']],
    m4_start: [['tavi', 'Tavi Orro, diver and mechanic. I made your ship swim.'], ['sill', 'Quietly, please. On Veyra we do not shout, sing or splash.']],
    m4_trench: [['tavi', 'The trench. Bubbles mean a vent is about to boil.'], ['tavi', 'A dashed line means an eel. Be somewhere else.']],
    m4_boss: [['sill', 'My bell will tuck you in. Hush now.'], ['tavi', 'Each ring has a way through. Watch where it lights up!']],
    mod_orbiter: [['mira', 'You have an ORBITER. It circles you, bites, and stops shots.'], ['mira', 'Press {module}: CLOSE protects you, WIDE reaches further.']],
    mod_aegis: [['mira', 'That is an AEGIS shield. It stops shots dead.'], ['mira', 'Press {module}: FRONT for what comes at you, REAR for raiders.']],
    mod_hunter: [['mira', 'A HUNTER. It flies off and shoots on its own.'], ['mira', 'Press {module}: HUNT sends it out, FOLLOW keeps it by you.']]
  };

  const MISSIONS = [
    {
      title: 'CINDER RING',
      place: 'ORBIT OF ORUNE',
      world: 'orune', art: 'orbit',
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
      world: 'orune', art: 'camp',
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
      ]
    },
    {
      title: "ZHURR'S FLEET",
      place: 'BEYOND THE ASTEROID BELT',
      world: 'orune', art: 'fleet',
      briefing: [
        ['mira', 'Zhurr ran to his fleet beyond the asteroid belt.'],
        ['mira', 'Break it, and Orune is free for good.'],
        ['zhurr', 'I have nine hundred guns and a very comfortable chair.']
      ],
      objective: "DESTROY THE SOVEREIGN AND END ZHURR'S RULE",
      bonus: 'BONUS: KNOCK OUT THE THREE FLEET TRANSMITTERS',
      goal: 'transmitters', goalName: 'TRANSMITTERS DOWN', goalTotal: 3,
      outro: [
        ['zhurr', 'Very well. Arrest me. Gently. I bruise.'],
        ['mira', 'Orune is free. Listen. They are singing.'],
        ['kest', 'His papers say the Crown owns five more worlds.'],
        ['mira', 'Then we have five more songs to bring back.']
      ],
      winTitle: 'ORUNE IS FREE', anthem: true
    },
    {
      title: 'THE SILENT DEEP',
      place: 'VEYRA, BENEATH THE ICE',
      world: 'veyra', art: 'deep',
      briefing: [
        ['mira', 'Veyra: one great sea under ice. The next world of the Crown.'],
        ['tavi', 'Matron Sill banned singing. Then talking. Then splashing.'],
        ['sill', 'Such noise you made at Orune. That will not do here, dear.']
      ],
      objective: 'DIVE TO THE BELL HALL AND CRACK THE HUSH BELL',
      bonus: 'BONUS: OPEN THE THREE GIANT CLAMS AND TAKE THEIR PEARLS',
      goal: 'pearls', goalName: 'PEARLS SAVED', goalTotal: 3,
      outro: [
        ['tavi', 'Listen! Someone in the city is humming. Badly. Lovely.'],
        ['sill', 'You broke my bell. I have others, dear. Deeper down.'],
        ['mira', 'Then we go deeper.'],
        ['kest', 'Do I have to learn to swim?']
      ],
      ending: 'TO BE CONTINUED', nextTime: 'NEXT TIME: THE PRESSURE GARDENS',
      winTitle: 'TO BE CONTINUED'
    }
  ];

  // The worlds on the map and the missions of each. `later` are those still to come.
  const WORLDS = [
    { id: 'orune', name: 'ORUNE', tyrant: 'AUTARCH ZHURR', missions: [0, 1, 2], later: [] },
    { id: 'veyra', name: 'VEYRA', tyrant: 'MATRON SILL', missions: [3], later: ['THE PRESSURE GARDENS', 'THE CHOIR VAULT'] }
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
  const HOLD_STEPS = 260;  // how long a finished line stays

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

  SL.story = { PEOPLE, RADIO, BRIEFS, MISSIONS, WORLDS, wrap, createRadio };
})(globalThis.SL || (globalThis.SL = {}));

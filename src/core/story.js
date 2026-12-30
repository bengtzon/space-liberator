// The story, as data. A new mission adds a briefing, radio lines and an outro here, and
// a level file in src/missions/.
(function (SL) {
  'use strict';

  const PEOPLE = {
    mira: { name: 'MIRA VALE', pitch: 660 },
    zhurr: { name: 'AUTARCH ZHURR', pitch: 150 },
    kest: { name: 'KEST', pitch: 430 },
    tavi: { name: 'TAVI ORRO', pitch: 540 },
    sill: { name: 'MATRON SILL', pitch: 260 },
    vesk: { name: 'PROPRIETOR VESK', pitch: 340 },
    quill: { name: 'DIRECTOR QUILL', pitch: 580 }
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
    m4_dark: [['sill', 'Lights out, dear. Little ones should be sleeping.']],

    // Said again, in other words, to who has not yet done it (see coach.js).
    coach_charge_1: [['mira', 'Your guns can do more. Keep the fire button down, then let go.']],
    coach_charge_2: [['mira', 'Armour in the way? A charged shot goes right through it.']],
    coach_module_1: [['mira', 'That gadget of yours has two settings. Try its button.']],
    coach_module_2: [['mira', 'Switch the module when the fight changes. It helps.']],
    coach_bomb_1: [['mira', 'You still carry bombs. They clear shots. Use one early.']],
    coach_bomb_2: [['mira', 'A bomb saved is no use to a lost ship. Drop it!']],
    coach_capsule_1: [['mira', 'Those people cannot wait. Clear the guards and touch it.']],
    coach_capsule_2: [['mira', 'Guards first, then fly into the capsule. It will not bite.']],
    coach_bulwark_1: [['mira', 'Nothing gets through that green bubble. Break its maker.']],
    coach_bulwark_2: [['mira', 'The shield bearer is the one to shoot. The rest can wait.']],
    coach_transmitter_1: [['mira', 'That antenna is how he shouts at his fleet. Silence it.']],
    coach_transmitter_2: [['mira', 'Another relay. Put your fire on it before it slips past.']],
    coach_clam_1: [['tavi', 'Shells are too hard. Hit it when the mouth is open.']],
    coach_clam_2: [['tavi', 'Patience. It has to yawn some time. Then let fly.']],
    coach_cage_1: [['mira', 'That cage will break. Shoot it, then pick up what is inside.']],
    coach_cage_2: [['mira', 'Another caged singer. Do not leave this one behind.']],
    coach_jar_1: [['tavi', 'That jar! Smash it and catch what comes out.']],
    coach_jar_2: [['tavi', 'More voices in glass. Break it, please.']],

    // Mission 5.
    m5_creeper: [['tavi', 'Vines! They shake first. Wait, or cut them down.']],
    m5_cage: [['mira', 'A songfish cage. Break it open.']],
    m5_fish: [['tavi', 'Swim! Go on. It is singing as it goes.']],
    m5_fish_missed: [['tavi', 'We passed that one by...']],
    m5_wave: [['tavi', 'Pressure wave. Let it push, then steer back.']],
    m5_reeds: [['mira', 'Hush reeds. I can barely hear you in there.']],
    m5_pruner: [['tavi', 'Her pruner! Hit the eye. Mind those blades.']],
    m5_glass: [['mira', 'Glass houses. Every bed has a name plate.']],
    m5_roots: [['tavi', 'The roots all lead one way. Down.']],

    // Mission 6.
    m6_beat: [['tavi', 'Hear that? All of it moves on the beat.']],
    m6_jar: [['mira', 'A voice jar. Do not let it pass.']],
    m6_voice: [['tavi', 'It is out! Somebody just said hello.']],
    m6_voice_missed: [['tavi', 'That one stays shut. For now.']],
    m6_shelves: [['kest', 'Rows of empty jars. Where did they go?']],
    m6_cantor: [['mira', 'The conductor! Aim high, at the head.']],
    m6_clock: [['kest', 'Clockwork. I could sell this. I will not.']],
    m6_nave: [['sill', 'Walk, do not run, in the nave, dear.']],
    m7_ray: [['kest', 'Sand rays. See the sand boil? Then they jump.']],
    m7_sun: [['mira', 'Sun and foes at once. Cool down between fights.']],
    m7_town: [['vesk', 'Fine cloth, fair prices. No refunds at noon.']],
    m7_sail: [['kest', 'Rolled sails. Shoot one and it opens. Free shade!']],
    m7_parasol: [['mira', 'Parasol guards. Shade below them, until you shoot them.']],
    m7_crawler: [['mira', 'A walking tent! Hit the lantern under the cloth.']],
    m7_mirrors: [['kest', 'Mirror towers. A dotted line comes first. Move, or hide.']],
    m7_cart: [['kest', 'Shade carts roll when you shoot them. Old trick.']],
    m7_barge: [['mira', 'A cargo barge overhead. Ride its shadow.']],
    m7_meter: [['mira', 'A shade meter, ticking. Break it open.']],
    m7_meter_got: [['kest', 'Those hours go back to the tents. Good.']],
    m7_meter_missed: [['kest', 'That one keeps on ticking.']],
    m7_yard: [['vesk', 'The meter yard. Please take a number.']],
    m8_turned: [['mira', 'The mirror is ours! Its beam goes for them.']],
    m8_lens: [['kest', 'Lens flies pour the sun straight down. Get under cloth.']],
    m8_roller: [['kest', 'Collectors. They roll up your shade. Stop them.']],
    m8_barge: [['mira', 'A lens barge. Hit the glass at its bow.']],
    m8_dunes: [['vesk', 'Kest! Still my best seller. I kept your old apron.']],
    m8_ledger: [['mira', 'A debt book in an iron case. Turn a mirror on it.']],
    m8_ledger_got: [['kest', 'Ash. Nobody owes that any more.']],
    m8_ledger_missed: [['kest', 'That debt still stands. For now.']],
    m8_well: [['vesk', 'The Sun Well. Admission by the second.']],
    // Mission 9.
    m9_stopped: [['mira', 'Everything stopped! The machines only. Move while you can.']],
    m9_courier: [['kest', 'Errand bots. They drop parcels. Do not sign for any.']],
    m9_press: [['tavi', 'Presses. They twitch before they strike. Or stop them.']],
    m9_belt: [['kest', 'A parcel line. Let it run and it flattens their own bots.']],
    m9_timeclock: [['mira', 'A time clock. Aim for its face.']],
    m9_shaft: [['tavi', 'Gears and doors. Pick your moment.']],
    m9_house: [['quill', 'Visitors are allowed ninety seconds. Yours began some time ago.']],
    m9_counter: [['mira', 'A counter. It holds stolen minutes. Break it.']],
    m9_counter_got: [['tavi', 'Those minutes are theirs again.']],
    m9_counter_missed: [['mira', 'That one counts on.']],

    // Mission 10.
    m10_street: [['quill', 'The archive closes at once. It has no visiting hours.']],
    m10_winder: [['kest', 'Winding keys! They start the clocks early. Shoot them first.']],
    m10_pendulum: [['tavi', 'Big weight on a rod. Go under it, or stop the clock.']],
    m10_auditor: [['mira', 'Auditors. That ring only drops while time stands still.']],
    m10_warden: [['mira', 'That warden swings a weight. The dial below holds it.']],
    m10_works: [['quill', 'Each of you is entered. None of you is carried forward.']],
    m10_heart: [['kest', 'Quiet in here. Just one very big tick.']],
    m10_sheet: [['mira', 'A filing cabinet. There are names inside. Open it.']],
    m10_sheet_got: [['mira', 'I have the page. Thank you.']],
    m10_sheet_missed: [['mira', 'We left that page behind.']],

    coach_clock_1: [['mira', 'See the dial? Shoot it and the machines stand still.']],
    coach_clock_2: [['kest', 'The white dial stops the clocks. Very handy. Shoot it.']],
    coach_counter_1: [['mira', 'That counter will break. Put your shots into it.']],
    coach_counter_2: [['tavi', 'Break the counter, then fly into what drops out.']],
    coach_cabinet_1: [['mira', 'Open the cabinet. Shoot until it gives.']],
    coach_cabinet_2: [['tavi', 'Then fly into the page before it blows away.']],
    coach_heat_1: [['mira','You are overheating. Find shade to fire fast again.']],
    coach_heat_2: [['kest', 'Hot ship, slow guns. Tuck under a cloth for a bit.']],
    coach_meter_1: [['mira', 'That meter will break. Put your shots into it.']],
    coach_meter_2: [['kest', 'Break the meter, then fly into what drops out.']],
    coach_ledger_1: [['mira', 'Shoot the mirror, not the case. The beam burns it.']],
    coach_ledger_2: [['kest', 'Turn a mirror near the debt book. It does the rest.']]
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
    m5_start: [['tavi', 'Gardens ahead. Vines grow out of the floor here.'], ['tavi', 'They shake before they grow. Shoot them down.']],
    m5_boss: [['sill', 'My roots are very old, dear. Wipe your feet.'], ['tavi', 'Buds first. Then the sacs. Then its heart.']],
    m6_start: [['mira', 'The vault is open. Listen for the beat.'], ['tavi', 'Whatever will shoot blinks one beat before.']],
    m6_boss: [['sill', 'Sit down. It is time for your lesson.'], ['mira', 'Pipes first. Leave the rows she marks.']],
    m7_start: [['mira', 'See that big tent? Fly into its shade and cool off.'], ['mira', 'Your heat gauge is on the bottom row. Watch it.']],
    m7_boss: [['vesk', 'My tally tower. It has counted every minute you owe.'], ['mira', 'Mirrors first. Rest under the cloths between shots.']],
    m8_start: [['kest', 'Palewater. My street is under that dune.'], ['kest', 'Shoot the turning mirror. Make it work for us.']],
    m8_boss: [['vesk', 'Sit in my shade? That is extra.'], ['kest', 'His spokes first. Then turn his own mirrors on him.']],
    m9_start: [['mira', 'Horol. Everything here runs on a schedule. Even us, now.'], ['mira', 'See the white dial? Shoot it, and the machines stop.']],
    m9_boss: [['quill', 'You are entered in my book. Please hold still while I count.'], ['mira', 'His counting frame. Rails first.']],
    m10_start: [['mira', 'The Great Clock. My mother worked somewhere in there.'], ['kest', 'Then we go in politely. And break things.']],
    m10_boss: [['quill', 'Captain Vale. Your mother sat at the third desk.'], ['mira', 'Shoot the dial to hold the ring. Then open him up.']],
    mod_orbiter: [['mira','You have an ORBITER. It circles you, bites, and stops shots.'], ['mira', 'Press {module}: CLOSE protects you, WIDE reaches further.']],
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
      notes: [
        ['mira', 'Hold {fire} to charge a big shot. {bomb} drops a bomb.'],
        ['mira', 'Modules: ORBITER circles, AEGIS shields, HUNTER hunts.'],
        ['mira', 'Press {module} to change how your module behaves.']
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
      notes: [
        ['mira', 'Lightning shows itself first: a flashing line. Get off it.'],
        ['mira', 'Refugee transports will need cover. Stay close to them.']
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
      notes: [
        ['mira', 'I left you an ARC on the way. Its lightning leaps between foes.'],
        ['mira', 'A green field SHIELDS its friends. Break the ship that makes it.']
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
      notes: [
        ['tavi', 'Bubbles mean a vent will boil. A dashed line means an eel.'],
        ['tavi', 'Big clams hold pearls. Shoot them while they yawn.']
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
    },
    {
      title: 'THE PRESSURE GARDENS',
      place: 'VEYRA, THE DEEP BEDS',
      world: 'veyra', art: 'deep',
      briefing: [
        ['tavi', 'Her gardens. The reeds here drink every sound.'],
        ['tavi', 'My sister Lio sang louder than anyone. They took her down.'],
        ['sill', 'Such a pretty voice. It is perfectly safe with me, dear.']
      ],
      notes: [
        ['tavi', 'A vine shakes before it grows. Shoot it and the way stays open.'],
        ['mira', 'Three songfish are caged down there. Break them out.']
      ],
      objective: 'CROSS THE GARDENS AND TEAR OUT THE ROOTHEART',
      bonus: 'BONUS: FREE THE THREE CAGED SONGFISH',
      goal: 'songs', goalName: 'SONGFISH FREED', goalTotal: 3,
      outro: [
        ['tavi', 'Look inside the root. It is hollow. It is a pipe.'],
        ['mira', 'It carries the songs down. She never silenced them.'],
        ['mira', 'She has been collecting them.'],
        ['tavi', 'Then Lio is at the other end. Come on!']
      ]
    },
    {
      title: 'THE CHOIR VAULT',
      place: 'VEYRA, THE LOWEST DOOR',
      world: 'veyra', art: 'deep',
      briefing: [
        ['mira', 'The vault. Every voice on Veyra, in jars.'],
        ['kest', 'I have broken into worse. Not wetter. Worse.'],
        ['sill', 'Come in quietly, dears. The recital is about to begin.']
      ],
      notes: [
        ['tavi', 'Everything here keeps time. Count with it and move between.'],
        ['mira', 'Smash three voice jars on the way. Let them out.']
      ],
      objective: "STOP MATRON SILL AT HER ORGAN AND FREE VEYRA'S VOICES",
      bonus: 'BONUS: BREAK THE THREE VOICE JARS',
      goal: 'voices', goalName: 'VOICES FREED', goalTotal: 3,
      outro: [
        ['sill', 'The Crown takes the loudest. I hid them by taking them first.'],
        ['sill', 'I sent it the rest. I kept one. Her name is Lio.'],
        ['tavi', 'Lio! Do not try to talk. No... talk. Please talk.'],
        ['mira', 'Half these shelves are empty. Shipped to Solm, as shade.'],
        ['kest', 'Solm. That bill she is holding has my name on it.']
      ],
      winTitle: 'VEYRA SINGS', anthem: true
    },
    {
      title: 'THE HOURLY SHADE',
      place: 'SOLM, THE WHITE DUNES',
      world: 'solm', art: 'dunes',
      briefing: [
        ['mira', 'Solm: one sun, no clouds. Here shade is sold by the hour.'],
        ['vesk', 'Welcome! The first minute of shade is free. Just the first.'],
        ['kest', 'He sent me a bill. I will frame it. Maybe pay it in jokes.']
      ],
      notes: [
        ['mira', 'In the sun your ship heats up. In shade it cools fast.'],
        ['mira', 'Too hot, and your guns slow down until you have cooled.']
      ],
      objective: 'CROSS THE TENT TOWNS AND TOPPLE THE TALLY TOWER',
      bonus: 'BONUS: BREAK OPEN THE THREE SHADE METERS',
      goal: 'meters', goalName: 'METERS BROKEN', goalTotal: 3,
      outro: [
        ['mira', 'The tower is down. People are walking out into the shade.'],
        ['vesk', 'An old tent woman says she knows that voice. Free of charge.'],
        ['mira', 'Kest? How does she know you?'],
        ['kest', 'Because I was born here. Under that very cloth.']
      ]
    },
    {
      title: 'THE MIRROR DUNES',
      place: 'SOLM, PALEWATER AND THE SUN WELL',
      world: 'solm', art: 'dunes',
      briefing: [
        ['kest', 'No joke. As a boy I sold shade here for Vesk.'],
        ['kest', 'Who could not pay, I rolled up their cloth. At noon.'],
        ['kest', 'Now I fly in front. If you will still have me.']
      ],
      notes: [
        ['kest', 'Shoot a turning mirror. For a while its beam is ours.'],
        ['mira', 'Three debt books are locked away. Only a mirror burns them.']
      ],
      objective: 'REACH THE SUN WELL AND UNSEAT PROPRIETOR VESK',
      bonus: 'BONUS: BURN THE THREE DEBT BOOKS',
      goal: 'ledgers', goalName: 'DEBTS BURNED', goalTotal: 3,
      outro: [
        ['vesk', 'My chair! My umbrella! Name your price, anyone!'],
        ['mira', 'The sun is fading. It was never this strong.'],
        ['mira', 'The Crown had mirrors up there, feeding it.'],
        ['kest', 'I am staying. Not for pay. Somebody has to carry water.'],
        ['mira', 'His book is kept in hours, sent to Horol.'],
        ['mira', 'Skylark is in it. Dated two years before the war.'],
        ['mira', '...And I know that handwriting.']
      ],
      winTitle: 'SOLM IS FREE', anthem: true
    },
    {
      title: 'THE COUNTED MINUTE',
      place: 'HOROL, THE MACHINE CITY',
      world: 'horol', art: 'city',
      briefing: [
        ['mira', 'Horol. Our name stood in a book here, before the war.'],
        ['kest', 'Every soul down there has a number of minutes. Stamped.'],
        ['quill', 'You are expected. You were expected some years ago.']
      ],
      notes: [
        ['mira', 'Shoot a white dial and the machines stop for a while.'],
        ['mira', 'Lamps blink red before they start again. Mind them.']
      ],
      objective: 'CROSS THE CITY AND BREAK THE ABACUS IN THE COUNTING HOUSE',
      bonus: 'BONUS: SHUT OFF THE THREE COUNTERS',
      goal: 'minutes', goalName: 'COUNTERS SHUT', goalTotal: 3,
      outro: [
        ['tavi', 'The counting stopped. People are just standing about.'],
        ['kest', 'They do not know what to do with a spare minute.'],
        ['mira', 'These account pages. Look at the sevens. The little hooks.'],
        ['mira', 'That is how my mother writes. That is her handwriting.']
      ]
    },
    {
      title: 'THE STOPPED CLOCK',
      place: 'HOROL, INSIDE THE GREAT CLOCK',
      world: 'horol', art: 'city',
      briefing: [
        ['mira', 'My mother went away to do sums. She never said where.'],
        ['tavi', 'Then we find her desk. All of us.'],
        ['quill', 'The Great Clock admits no one. You have been refused in advance.']
      ],
      notes: [
        ['kest', 'Keys fly about winding things up. Shoot them first.'],
        ['mira', 'Three cabinets hold pages of the old lists. I want them.']
      ],
      objective: 'ENTER THE GREAT CLOCK AND END THE COUNT OF DIRECTOR QUILL',
      bonus: 'BONUS: SAVE THE THREE PAGES',
      goal: 'sheets', goalName: 'PAGES SAVED', goalTotal: 3,
      outro: [
        ['mira', 'His book. Line six. Elin Vale, counter. She wrote Skylark.'],
        ['mira', 'She put us on a list. Before there was any war.'],
        ['kest', 'She wrote it neat. Look. She took her time over it.'],
        ['mira', 'I have missed her for years. I can be angry at her and still miss her.'],
        ['tavi', 'Every clock in the city has stopped. Listen. Nothing.'],
        ['mira', 'One thing was sent on. A copy of the list, to the forges of Cindra.'],
        ['kest', 'Cindra. Where they make the Crown, one piece at a time.']
      ],
      ending: 'TO BE CONTINUED', nextTime: 'NEXT TIME: THE FORGES OF CINDRA',
      winTitle: 'HOROL IS FREE', anthem: true
    }
  ];

  // The nine worlds on the map and the missions of each. `later` are those still to come;
  // a new mission moves from there to `missions`. `colors` are the ramps of the globe.
  const world = (id, name, tyrant, colors, missions, later) => ({ id, name, tyrant, colors, missions, later: later || [] });
  const WORLDS = [
    world('orune', 'ORUNE', 'AUTARCH ZHURR', ['blue', 'green'], [0, 1, 2]),
    world('veyra', 'VEYRA', 'MATRON SILL', ['cyan', 'teal'], [3, 4, 5]),
    world('solm', 'SOLM', 'PROPRIETOR VESK', ['gold', 'rust'], [6, 7]),
    world('horol', 'HOROL', 'DIRECTOR QUILL', ['orange', 'gun'], [8, 9]),
    world('cindra', 'CINDRA', 'BARON GRUDD', ['red', 'smoke'], [], ['THE GLOW MINES', 'THE CROWN FORGE']),
    world('windfall', 'WINDFALL', 'CHAIRMAN BELLOWS', ['hull', 'violet'], [], ['RENT DAY', 'THE LAST BREATH']),
    world('glassen', 'GLASSEN', 'LADY VAINE', ['violet', 'cyan'], [], ['HALL OF FACES', 'THE FAIREST SKY']),
    world('limbra', 'LIMBRA', 'ARCHIVIST NULL', ['deep', 'olive'], [], ['THE NIGHT SHELVES', 'THE TRUE PAGE']),
    world('crown', 'CROWN', 'THE CROWN', ['gold', 'red'], [], ['OLD ENEMIES', 'NINE VOICES', 'THE LAST SONG'])
  ];

  // The number on the map of a world's first mission.
  const firstNumber = index => 1 + WORLDS.slice(0, index).reduce((n, w) => n + w.missions.length + w.later.length, 0);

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
  const HOLD_STEPS = 200;  // how long a finished line stays, and two more for every letter
  const GAP_STEPS = 40;    // quiet between two lines
  const CALM_WAIT = 60 * 8;    // how long the rest of a message waits for a calm moment
  const STUCK_STEPS = 60 * 20; // a voice that never finishes does not hold the box for ever
  // By importance: 1 is talk, 2 is what the player needs to know, 3 is a boss speaking,
  // which belongs to the moment and so comes next.
  const PATIENCE = [0, 60 * 10, 60 * 40, 60 * 25], ROOM = [0, 3, 8, 3];

  // A long message is said as short lines, one sentence at a time. Very short sentences
  // keep each other company, judged by what is said, so that the split, and with it the
  // recordings, are the same whatever the keys are called.
  const sentences = text => text.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g).reduce((out, part) => {
    const last = out[out.length - 1];
    if (last && SL.speech.spoken(last).length + SL.speech.spoken(part.trim()).length < 34) {
      out[out.length - 1] = last + ' ' + part.trim();
    } else out.push(part.trim());
    return out;
  }, []);

  // The queue of radio messages. It never stops the game, and a line that has begun is
  // never cut off by a new one. Talk that has waited too long is dropped.
  function createRadio() {
    let queue = [], current = null, gap = 0;
    function say(who, text, opts) {
      const prio = opts && opts.prio || 1;
      const same = queue.filter(q => q.prio === prio);
      // Old news is dropped when too much is waiting.
      if (same.length >= ROOM[prio]) queue.splice(queue.indexOf(same[0]), 1);
      const speak = opts && opts.spoken || SL.speech.spoken(text);
      queue.push({ who, say: text, speak, prio, follow: !!(opts && opts.follow), tip: opts && opts.tip, age: 0 });
    }
    return {
      say,
      taunt(who, text) {
        say(who, text, { prio: 3 });
      },
      line(id) {
        const tip = /^coach_(\w+)_\d$/.exec(id);
        const opts = { prio: tip ? 2 : 1, tip: tip && tip[1] };
        (RADIO[id] || []).forEach(([who, text], i) => say(who, text, Object.assign({ follow: i > 0 }, opts)));
      },
      // A message from before a mission or about a module, in short lines.
      brief(lines) {
        let first = true;
        for (const [who, text, , parts] of lines) {
          for (const [part, spoken] of parts || sentences(text).map(p => [p])) {
            say(who, part, { prio: 2, follow: !first, spoken });
            first = false;
          }
        }
      },
      // The lines that are next in turn.
      peek: n => queue.slice().sort((a, b) => b.prio - a.prio).slice(0, n),
      clear() {
        queue = [];
        current = null;
        gap = 0;
      },
      get current() { return current; },
      get waiting() { return queue.length; },
      // Advances one step. Returns the pitch of a blip when one should sound.
      // now: { speaking: a voice is still reading, busy: the fight is hot,
      // done(tip): has the player done what that tip is about }.
      step(now) {
        for (const q of queue) q.age++;
        queue = queue.filter(q => q.age <= PATIENCE[q.prio] && !(q.tip && now && now.done && now.done(q.tip)));
        if (!current) {
          if (gap > 0) {
            gap--;
            return null;
          }
          // The most important first, otherwise in the order asked for.
          const next = queue.reduce((best, q) => !best || q.prio > best.prio ? q : best, null);
          if (!next || next.follow && now && now.busy && next.age < CALM_WAIT) return null;
          queue.splice(queue.indexOf(next), 1);
          current = { who: next.who, say: next.say, speak: next.speak, text: next.say.toUpperCase(), shown: 0, t: 0 };
        }
        current.t++;
        if (current.shown < current.text.length) {
          if (current.t % TYPE_STEPS) return null;
          current.shown++;
          return current.text[current.shown - 1] !== ' ' && current.shown % 2 ? PEOPLE[current.who].pitch : null;
        }
        const length = current.text.length;
        const read = current.t > length * (TYPE_STEPS + 2) + HOLD_STEPS;
        if (read && (!(now && now.speaking) || current.t > length * (TYPE_STEPS + 2) + STUCK_STEPS)) {
          current = null;
          gap = GAP_STEPS;
        }
        return null;
      }
    };
  }

  // The hint at the bottom of the field. A new one waits until the one shown has had its
  // time, and is dropped if it no longer applies when its turn comes.
  // about: { foe: true } while a mid boss is unbeaten, { boss: phase } in that phase.
  const HINT_GAP = 30, HINT_PATIENCE = 900;
  function stale(about, world) {
    if (!about || !world) return false;
    if (about.foe) return !!world.midDown || !!world.boss;
    return !!world.won || !!world.boss && (world.boss.phase !== about.boss || world.boss.dying > 0);
  }
  function createHints() {
    let queue = [], current = null, free = 0;
    return {
      push(text, steps, clock, about) {
        if (current && current.text === text && clock < current.until || queue.some(h => h.text === text)) return;
        queue.push({ text, steps, about, asked: clock });
      },
      // Once per step. Returns the hint to show, or null.
      step(clock, world) {
        if (current && clock >= current.until) {
          current = null;
          free = clock + HINT_GAP;
        }
        while (!current && queue.length && clock >= free) {
          const next = queue.shift();
          if (clock - next.asked > HINT_PATIENCE || stale(next.about, world)) continue;
          current = { text: next.text, until: clock + next.steps };
        }
        return current;
      },
      clear() {
        queue = [];
        current = null;
        free = 0;
      }
    };
  }

  // Names the keys in a text, so that a change of keys shows at once.
  const fill = (text, settings) => text.replace(/\{(\w+)\}/g, (m, action) => SL.keys.name(settings.keys[action]));
  // [who, shown, spoken, the sentences as [shown, spoken]].
  const filled = (lines, settings) => lines.map(([who, text]) => [who, fill(text, settings), SL.speech.spoken(text),
    sentences(text).map(part => [fill(part, settings), SL.speech.spoken(part)])]);

  // What is said before a mission: the story, and then what is worth knowing.
  const briefingLines = (mission, settings) => filled(MISSIONS[mission].briefing.concat(MISSIONS[mission].notes || []), settings);
  const briefLines = (id, settings) => filled(BRIEFS[id], settings);
  function outroLines(mission, kestSaved) {
    const m = MISSIONS[mission];
    return m.kestSaved ? m.outro.concat([kestSaved ? m.kestSaved : m.kestAlone]) : m.outro;
  }

  SL.story = { PEOPLE, RADIO, BRIEFS, MISSIONS, WORLDS, firstNumber, wrap, sentences, createRadio, createHints, fill, briefingLines, briefLines, outroLines };
})(globalThis.SL || (globalThis.SL = {}));

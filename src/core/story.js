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
    quill: { name: 'DIRECTOR QUILL', pitch: 580 },
    grudd: { name: 'BARON GRUDD', pitch: 110 },
    bellows: { name: 'CHAIRMAN BELLOWS', pitch: 210 }
  };

  // Radio lines: id -> list of [who, text]. Keep them short.
  const RADIO = {
    m1_start: [['mira', 'Skylark, this is Mira. You must break the blockade.']],
    m1_module: [['mira', 'I am sending you an Orbiter. It circles you and bites enemies.']],
    m1_cargo: [['zhurr', 'My cargo hall! Do you know what crates COST?']],
    m1_drop: [['mira', 'Emergency call! Prisoners are loose in capsules ahead.'], ['mira', 'Shoot their guards, then fly right into the capsules.']],
    m1_capsule: [['mira', 'Capsule in sight! Clear the guards around it.']],
    m1_saved: [['mira', 'Got them! Three cheers, quietly.']],
    m1_kest: [['kest', 'Kest here. I had almost picked the lock. Almost.'], ['kest', 'Thanks, Skylark. I owe you one.']],
    m1_kest_escaped: [['kest', 'Kest here. Picked my own lock. No, really, it is fine.'], ['kest', 'I will catch up with you.']],
    m1_missed: [['mira', 'We lost that capsule. Eyes forward.']],
    m1_foreman: [['mira', 'That loader is armoured. Aim for the RED CORE, not the arms.']],
    m1_reactor: [['zhurr', 'Turn back! The reactor is very... delicate. Mostly.']],
    m1_boss: [['zhurr', 'Enough. I will crush you myself. With a machine.']],
    m2_start: [['mira', 'You are under the clouds. Watch the lightning, Skylark.']],
    m2_wind: [['mira', 'Strong wind ahead. Steer against it.']],
    m2_city: [['mira', 'This was Lume, my home city. Watch out for falling walls.']],
    m2_zhurr: [['zhurr', 'Those ruins are there on purpose. I ORDERED them.']],
    m2_kest: [['kest', 'Told you I would catch up. I brought a slightly stolen fighter.']],
    m2_kest_leaves: [['kest', 'Low on fuel. Do not do anything heroic without me.']],
    m2_canyon: [['mira', 'The camp is past the canyon. Stay between the rocks.']],
    m2_stormcaller: [['mira', 'An airship! You can only hurt its glowing ENGINES.']],
    m2_camp: [['mira', 'Refugee transports are lifting off. Keep them alive!']],
    m2_refugee: [['mira', 'Transport coming through from behind you. Cover it.']],
    m2_safe: [['mira', 'That one is clear. They are cheering. I can hear it.']],
    m2_lost: [['mira', 'We lost a transport... Keep going, for the others.']],
    m2_boss: [['zhurr', 'Meet my Jailer. It has never lost a prisoner.'], ['kest', 'It lost me.']],
    m3_hull: [['mira', 'That is one of his warships. Fly along it, low and careful.'], ['zhurr', 'Do not scratch the paint!']],
    m3_inside: [['mira', 'Straight through the hull. Watch the bulkhead doors.']],
    m3_kest: [['kest', 'Did someone order a slightly stolen fighter? Again?']],
    m3_kest_leaves: [['kest', 'I do not fit in there. Well, the ship does not. Go!']],
    m3_broadside: [['mira', 'A gunship! Shoot the gun door that is OPEN.']],
    m3_tx: [['mira', 'A transmitter! Knock it out and the fleet goes deaf.']],
    m3_tx_down: [['mira', 'One voice less for Zhurr. Lovely.']],
    m3_tx_missed: [['mira', 'That transmitter got away. Leave it.']],
    m4_pumps: [['tavi', 'These are Sill\'s pumps. The gates close and the water pulls you.']],
    m4_city: [['tavi', 'Sill turned off the city lights. What glows here can hurt you.']],
    m4_current: [['tavi', 'The water is pulling you. Steer against it, but gently.']],
    m4_dredger: [['tavi', 'That digger took my summer house. Shoot the lit cabin!']],
    m4_clam: [['tavi', 'Big clam! Wait until it opens, then shoot.']],
    m4_pearl: [['tavi', 'Got one! Each pearl holds a song.']],
    m4_clam_missed: [['tavi', 'It kept its pearl. Stingy.']],
    m4_dark: [['sill', 'Lights out, dear. Little ones should be sleeping.']],

    // Said again, in other words, to who has not yet done it (see coach.js).
    coach_charge_1: [['mira', 'Your guns can do more. Keep the fire button down, then let go.']],
    coach_charge_2: [['mira', 'Armour in the way? A charged shot goes right through it.']],
    coach_module_1: [['mira', 'Your module has two settings. Press the module button.']],
    coach_module_2: [['mira', 'Switch the module when the fight changes. It helps.']],
    coach_bomb_1: [['mira', 'You still carry bombs. They clear shots. Use one early.']],
    coach_bomb_2: [['mira', 'Do not save your bombs for later. Drop one now!']],
    coach_capsule_1: [['mira', 'Those people cannot wait. Clear the guards and touch it.']],
    coach_capsule_2: [['mira', 'Guards first, then fly into the capsule. It will not bite.']],
    coach_bulwark_1: [['mira', 'Shots cannot pass the green shield. Shoot the ship that makes it.']],
    coach_bulwark_2: [['mira', 'Shoot the ship with the shield first. The others can wait.']],
    coach_transmitter_1: [['mira', 'Zhurr gives orders through that antenna. Destroy it.']],
    coach_transmitter_2: [['mira', 'Another antenna. Shoot it before it gets away.']],
    coach_clam_1: [['tavi', 'Shells are too hard. Hit it when the mouth is open.']],
    coach_clam_2: [['tavi', 'Patience. It has to yawn some time. Then let fly.']],
    coach_cage_1: [['mira', 'That cage will break. Shoot it, then pick up what is inside.']],
    coach_cage_2: [['mira', 'Another caged singer. Do not leave this one behind.']],
    coach_jar_1: [['tavi', 'That jar! Smash it and catch what comes out.']],
    coach_jar_2: [['tavi', 'More voices in glass. Break it, please.']],

    // Mission 5.
    m5_creeper: [['tavi', 'Vines! They shake before they grow. Wait, or shoot them.']],
    m5_cage: [['mira', 'A songfish cage. Break it open.']],
    m5_fish: [['tavi', 'Swim! Go on. It is singing as it goes.']],
    m5_fish_missed: [['tavi', 'We passed that one by...']],
    m5_wave: [['tavi', 'Pressure wave. Let it push, then steer back.']],
    m5_reeds: [['mira', 'These reeds eat sound. I can hardly hear you in there.']],
    m5_pruner: [['tavi', 'Sill\'s cutting machine! Shoot its eye. Watch the blades.']],
    m5_glass: [['mira', 'Glass houses. Each plant bed has a name on it.']],
    m5_roots: [['tavi', 'The roots all lead one way. Down.']],

    // Mission 6.
    m6_beat: [['tavi', 'Hear that? Everything here moves with the beat.']],
    m6_jar: [['mira', 'A jar with a voice in it. Break it, do not let it pass.']],
    m6_voice: [['tavi', 'It is out! Somebody just said hello.']],
    m6_voice_missed: [['tavi', 'That one stays shut. For now.']],
    m6_shelves: [['kest', 'Rows of empty jars. Where did they go?']],
    m6_cantor: [['mira', 'The conductor! Aim high, at the head.']],
    m6_clock: [['kest', 'Clockwork. I could sell this. I will not.']],
    m6_nave: [['sill', 'Walk, do not run, in my great hall, dear.']],
    m7_ray: [['kest', 'Sand rays. See the sand boil? Then they jump.']],
    m7_sun: [['mira', 'Sun and enemies at once. Cool off in shade between fights.']],
    m7_town: [['vesk', 'Fine cloth, fair prices. No refunds at noon.']],
    m7_sail: [['kest', 'Rolled sails. Shoot one and it opens. Free shade!']],
    m7_parasol: [['mira', 'Guards with sunshades. Their shade is gone if you shoot them.']],
    m7_crawler: [['mira', 'A walking tent! Hit the lantern under the cloth.']],
    m7_mirrors: [['kest', 'Mirror towers. A dotted line comes first. Move, or hide.']],
    m7_cart: [['kest', 'Shade carts roll when you shoot them. Old trick.']],
    m7_barge: [['mira', 'A big cargo ship above. Stay in its shade.']],
    m7_meter: [['mira', 'A shade meter. It makes people pay for shade. Break it.']],
    m7_meter_got: [['kest', 'Those hours go back to the people. Good.']],
    m7_meter_missed: [['kest', 'That one keeps on ticking.']],
    m7_yard: [['vesk', 'The meter yard. Please take a number.']],
    m8_turned: [['mira', 'The mirror is ours! Its beam now burns the enemy.']],
    m8_lens: [['kest', 'Lens flies shine the sun straight down. Get under a tent.']],
    m8_roller: [['kest', 'Vesk\'s collectors. They roll away your shade. Shoot them.']],
    m8_barge: [['mira', 'A ship with a big lens. Shoot the glass at its front.']],
    m8_dunes: [['vesk', 'Kest! Still my best seller. I kept your old apron.']],
    m8_ledger: [['mira', 'A debt book in an iron box. Only a mirror beam can burn it.']],
    m8_ledger_got: [['kest', 'Ash. Nobody owes that any more.']],
    m8_ledger_missed: [['kest', 'That debt still stands. For now.']],
    m8_well: [['vesk', 'The Sun Well. Admission by the second.']],
    // Mission 9.
    m9_stopped: [['mira', 'The machines have stopped! Only the machines. Move now!']],
    m9_courier: [['kest', 'Delivery robots. They drop parcels. Do not sign for any.']],
    m9_press: [['tavi', 'Presses. They jerk before they hit. Or you can stop them.']],
    m9_belt: [['kest', 'A belt with parcels. While it runs, it crushes their own robots.']],
    m9_timeclock: [['mira', 'A giant punch clock. Shoot the round dial on its front.']],
    m9_shaft: [['tavi', 'Gears and doors. Pick your moment.']],
    m9_house: [['quill', 'Visitors are allowed ninety seconds. Yours began some time ago.']],
    m9_counter: [['mira', 'A minute box. It holds stolen minutes. Shoot it open.']],
    m9_counter_got: [['tavi', 'Those minutes are theirs again.']],
    m9_counter_missed: [['mira', 'That minute box is still counting.']],

    // Mission 10.
    m10_street: [['quill', 'The archive is now closed. It has never been open to visitors.']],
    m10_winder: [['kest', 'Flying keys! They restart stopped machines. Shoot them first.']],
    m10_pendulum: [['tavi', 'A heavy swinging weight. Dodge it, or shoot a stop clock.']],
    m10_auditor: [['mira', 'Auditors. Their ring blocks shots. Stop the machines and it drops.']],
    m10_warden: [['mira', 'That warden swings a heavy weight. A stop clock holds it still.']],
    m10_works: [['quill', 'You are all in my book. None of you will leave it.']],
    m10_heart: [['kest', 'Quiet in here. Just one very big tick.']],
    m10_sheet: [['mira', 'A filing cabinet. There are names inside. Open it.']],
    m10_sheet_got: [['mira', 'I have the page. Thank you.']],
    m10_sheet_missed: [['mira', 'We left that page behind.']],
    m12_arm: [['mira', 'A hammer arm. It shakes and blinks before it strikes.'], ['tavi', 'Fly past right after it hits. Then it is slow.']],
    m11_glow: [['tavi', 'Fly low over the lava, but do not touch it. Your guns will glow.']],
    m11_glowing: [['tavi', 'Your guns are glowing! Your shots hit harder for a while.']],
    m11_cart: [['mira', 'Mine carts. Shoot one and it falls. Into the lava is best.']],
    m11_crawler: [['kest', 'Slag crawlers. They leave hot coals behind. Do not touch.']],
    m11_bats: [['kest', 'Ash bats. Each one dives at you once.']],
    m11_cage: [['mira', 'Miners are locked in that cage. Shoot it open.']],
    m11_cage_got: [['tavi', 'Those miners are free. They are climbing out.']],
    m11_cage_missed: [['mira', 'We passed a cage. Those miners are still locked in.']],
    m11_lines: [['grudd', 'You are flying along my cart line. I laid it myself. Mostly.']],
    m11_dark: [['mira', 'The people here have had no fire of their own for years.'], ['kest', 'Grudd owns everything that glows. Even their stoves.']],
    m11_ladle: [['mira', 'A giant ladle. Shoot the round door on its front.']],
    m11_seam: [['grudd', 'You are over my best floor now. Please admire the floor.']],
    m12_halls: [['grudd', 'My hammers! Twelve strikes a minute. Nobody has better ones.']],
    m12_tongs: [['kest', 'Flying tongs. They line up with you, then they charge.']],
    m12_parts: [['mira', 'Look at that part. It has a joint. Guns do not have elbows.'], ['kest', 'So the Crown is not a person. It is a machine.']],
    m12_hammer: [['mira', 'A steam hammer. Shoot the round gauge on its front.']],
    m12_lifts: [['tavi', 'A machine can be broken. That is good news to me.'], ['kest', 'A machine does what it is told. Who is telling it?']],
    m12_grudd: [['grudd', 'What are my parts for? Who cares! Somebody pays me in gold.']],
    m12_plan: [['mira', 'A drawing chest. Shoot it open. I want that drawing.']],
    m12_plan_got: [['mira', 'I have the drawing. Thank you.']],
    m12_plan_missed: [['mira', 'We left a drawing behind.']],

    coach_clock_1: [['mira', 'See the white stop clock? Shoot it and the machines stop.']],
    coach_clock_2: [['kest', 'The white stop clock freezes the machines. Very handy. Shoot it.']],
    coach_counter_1: [['mira', 'You can break that minute box. Keep shooting it.']],
    coach_counter_2: [['tavi', 'Break the minute box, then fly into what falls out.']],
    coach_cabinet_1: [['mira', 'Open the cabinet. Shoot until it gives.']],
    coach_cabinet_2: [['tavi', 'Then fly into the page before it blows away.']],
    coach_heat_1: [['mira','You are overheating. Find shade to fire fast again.']],
    coach_heat_2: [['kest', 'Hot ship, slow guns. Tuck under a cloth for a bit.']],
    coach_meter_1: [['mira', 'You can break that shade meter. Keep shooting it.']],
    coach_meter_2: [['kest', 'Break the meter, then fly into what drops out.']],
    coach_ledger_1: [['mira', 'Shoot the mirror, not the box. The mirror beam burns the book.']],
    coach_ledger_2: [['kest', 'Turn a mirror near the debt book. It does the rest.']],

    // Windfall: Rent Day.
    m13_mines: [['zhurr', 'Balloon mines. Let the wind take them. Not me.'], ['mira', 'A mine that blows into an enemy will hurt that enemy.']],
    m13_nozzle: [['tavi', 'Shoot the mouth of a bellows. Then it blows the other way.']],
    m13_tap: [['mira', 'A locked air tap. Shoot it open. Then people breathe free.']],
    m13_tap_got: [['mira', 'That tap is open. The air there costs nothing now.']],
    m13_tap_missed: [['mira', 'We passed an air tap. It is still locked.']],
    m13_pump: [['tavi', 'Air pumps. They pull you in and then they spit.'], ['zhurr', 'I sold him those pumps. I mean, I saw them once.']],
    m13_bailiff: [['zhurr', 'A rent collector! Behind us! They take anything.'], ['mira', 'Shoot it, and you get back what it took.']],
    m13_meter: [['mira', 'That is the Air Meter. Shoot the round dial.'], ['zhurr', 'It counts every breath. I am holding mine.']],
    m13_fans: [['mira', 'Great fans ahead. Fly out of the stream, or use it.'], ['kest', 'Turn a fan around and their shots go back home.']],
    m13_high: [['bellows', 'You are breathing... very hard. That will cost you.']],

    // The Last Breath.
    m14_family: [['tavi', 'A family in a rescue balloon. Shoot the rope box.']],
    m14_family_got: [['tavi', 'They are safe. The little one waved at you.']],
    m14_family_missed: [['tavi', 'We missed that family. Somebody else must help them.']],
    m14_kites: [['zhurr', 'Dragon ships on ropes. The wind swings them far.'], ['mira', 'Watch the wind. It shows where they will swing.']],
    m14_winch: [['mira', 'A great winch holds the dragon ships. Shoot its lit drum.']],
    m14_props: [['tavi', 'Small drones with propellers. They make their own wind.'], ['tavi', 'Shoot the drone and its wind stops.']],
    m14_high: [['zhurr', 'There is a small boat here. I could just leave.'], ['zhurr', 'No. I will cut his bill ropes first. One of them.'], ['kest', 'One whole rope. Zhurr, are you feeling all right?']]
  };

  // Messages that stop the game: id -> list of [who, text]. A few per mission, each in
  // a quiet moment, with several lines together.
  const BRIEFS = {
    m1_start: [['mira', 'Skylark, this is Mira. You must break the blockade.'], ['mira', 'Press {auto} to switch autofire. Hold {fire} to charge a big shot, then let go.']],
    m1_drop: [['mira', 'Emergency call! Prisoners are loose in capsules ahead.'], ['mira', 'Shoot their guards, then fly right into the capsules.']],
    m1_boss: [['zhurr', 'Enough. I will crush you myself. With a machine.'], ['mira', 'Big one ahead. Shoot the parts that glow.']],
    m2_start: [['mira', 'You are under the clouds. Flashing lines mean lightning.'], ['mira', 'Strong wind will push you. Steer against it.']],
    m2_camp: [['mira', 'Refugee transports are lifting off behind you.'], ['mira', 'Keep them alive. Please.']],
    m2_boss: [['zhurr', 'Meet my Jailer. It has never lost a prisoner.'], ['kest', 'It lost me.']],
    m3_start: [['mira', 'This is the asteroid belt. Zhurr\'s fleet hides behind it.'], ['mira', 'I left you an ARC up ahead. Its lightning leaps between foes.']],
    m3_picket: [['mira', 'His guard line. Three antennas link the fleet together.'], ['mira', 'A ship with a green field SHIELDS its friends. Break it first.']],
    m3_boss: [['zhurr', 'Welcome to the Sovereign. Admire it before it admires you.'], ['mira', 'Destroy its guns first, then its shields, then Zhurr.']],
    m4_start: [['tavi', 'Tavi Orro, diver and mechanic. I made your ship swim.'], ['sill', 'Quietly, please. On Veyra we do not shout, sing or splash.']],
    m4_trench: [['tavi', 'The deep trench. Bubbles mean hot water is about to shoot up.'], ['tavi', 'A dashed line means an eel. Be somewhere else.']],
    m4_boss: [['sill', 'My bell will put you to sleep. Hush now.'], ['tavi', 'Each ring has a way through. Watch where it lights up!']],
    m5_start: [['tavi', 'Gardens ahead. Vines grow out of the floor here.'], ['tavi', 'They shake before they grow. Shoot them down.']],
    m5_boss: [['sill', 'My roots are very old, dear. Wipe your feet.'], ['tavi', 'Shoot the buds first, then the spore sacs, then the heart.']],
    m6_start: [['mira', 'The vault is open. Listen for the beat.'], ['tavi', 'Anything about to shoot blinks first, one beat early.']],
    m6_boss: [['sill', 'Sit down. It is time for your lesson.'], ['mira', 'Shoot the pipes first. Stay out of the rows she marks.']],
    m7_start: [['mira', 'See that big tent? Fly into its shade and cool off.'], ['mira', 'Your heat gauge is on the bottom row. Watch it.']],
    m7_boss: [['vesk', 'My tally tower. It has counted every minute you owe.'], ['mira', 'Shoot the mirrors first. Cool off under the cloths.']],
    m8_start: [['kest', 'Palewater. My street is under that dune.'], ['kest', 'Shoot the mirror. It turns and burns our enemies for a while.']],
    m8_boss: [['vesk', 'Sit in my shade? That is extra.'], ['kest', 'Break the tips of his parasol first. Then use his mirrors on him.']],
    m9_start: [['mira', 'This is Horol, the machine city. Everything here runs on time.'], ['mira', 'That white dial is a stop clock. Shoot it, and machines stop.']],
    m9_boss: [['quill', 'You are entered in my book. Please hold still while I count.'], ['mira', 'This is his counting frame. Shoot the three rows of beads first.']],
    m10_start: [['mira', 'The Great Clock. My mother worked somewhere in there.'], ['kest', 'Then we go in politely. And break things.']],
    m10_boss: [['quill', 'Captain Vale. Your mother sat at the third desk.'], ['mira', 'Shoot the stop clock to hold the wheels. Then shoot what opens.']],
    m11_start: [['mira', 'See the line on the wall? The lava will climb that high.'], ['tavi', 'Wait for the horn. Then fly up and away from it.']],
    m11_boss: [['grudd', 'This is my Great Crusher. You may say it is wonderful.'], ['mira', 'Shoot the two big wheels first. And watch the lava.']],
    m12_start: [['mira', 'We are inside the forge. The lava goes higher here.'], ['kest', 'Look at those hammers. Do not be the thing on the anvil.']],
    m12_gate: [['tavi', 'A lava gate ahead. It drips before it pours.'], ['tavi', 'Shoot the wheel on the gate. That shuts it for good.']],
    m12_boss: [['grudd', 'My walking furnace! I made the chair myself. Admire it.'], ['mira', 'Shoot the hammers first. The lava will open the rest.']],
    m13_start: [['mira', 'See that bellows? It swells up before it blows.'], ['tavi', 'The wind moves you. It moves them and their shots too.']],
    m13_boss: [['bellows', 'My Collection Engine has come for your payment.'], ['mira', 'Shoot the two horns first. Then the tanks.']],
    m14_start: [['mira', 'This city is sinking. Bellows is letting the balloons empty.'], ['zhurr', 'He did that to late payers. I used to watch.']],
    m14_boss: [['bellows', 'Breathe in, friend. Breathe out. Now pay for both.'], ['mira', 'The wind follows his breath. The low valve turns it.']],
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
        ['mira', 'This is Orune. Its ruler, Zhurr, has locked it inside a ring.'],
        ['mira', 'Break the ring. That is the first step to free Orune.'],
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
        ['zhurr', 'This is not a crash! I am going DOWN on purpose!']
      ],
      // Said in the outro, depending on whether Kest was picked up.
      kestSaved: ['kest', 'I know where Zhurr is going. Follow me down to Orune.'],
      kestAlone: ['kest', 'Kest here, late as usual. Zhurr is flying down to the planet.']
    },
    {
      title: 'SURFACE OF ORUNE',
      place: 'THE DROWNED CITY AND THE CAMP',
      world: 'orune', art: 'camp',
      briefing: [
        ['mira', 'Zhurr ran to his prison camp, past the ruined city of Lume.'],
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
        ['kest', '...Who is the Crown?'],
        ['mira', 'Ask Zhurr. He is running to his fleet. We go after him.']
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
        ['mira', 'Then there are five more worlds to free. Veyra is next.']
      ],
      winTitle: 'ORUNE IS FREE', anthem: true
    },
    {
      title: 'THE SILENT DEEP',
      place: 'VEYRA, BENEATH THE ICE',
      world: 'veyra', art: 'deep',
      briefing: [
        ['mira', 'This is Veyra, a sea under ice. The Crown rules here too.'],
        ['tavi', 'Our ruler, Matron Sill, banned singing. Then talking. Then splashing.'],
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
        ['mira', 'Then we follow her down, into her gardens.'],
        ['kest', 'Do I have to learn to swim?']
      ],
    },
    {
      title: 'THE PRESSURE GARDENS',
      place: 'VEYRA, THE DEEP BEDS',
      world: 'veyra', art: 'deep',
      briefing: [
        ['tavi', 'These are Sill\'s gardens. The plants here eat every sound.'],
        ['tavi', 'My sister Lio sang loudest of all. Sill took her down here.'],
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
        ['tavi', 'Then Lio is at the other end, in the vault. Come on!']
      ]
    },
    {
      title: 'THE CHOIR VAULT',
      place: 'VEYRA, THE LOWEST DOOR',
      world: 'veyra', art: 'deep',
      briefing: [
        ['mira', 'This is Sill\'s vault. She keeps Veyra\'s stolen voices here, in jars.'],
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
        ['sill', 'The Crown wants the loudest voices. I hid them by taking them first.'],
        ['sill', 'I sent the others to the Crown. I kept one. Her name is Lio.'],
        ['tavi', 'Lio! Do not try to talk. No... talk. Please talk.'],
        ['mira', 'Many jars are gone. They were sent to Solm, to pay for shade.'],
        ['kest', 'Solm. That bill she is holding has my name on it.']
      ],
      winTitle: 'VEYRA SINGS', anthem: true
    },
    {
      title: 'THE HOURLY SHADE',
      place: 'SOLM, THE WHITE DUNES',
      world: 'solm', art: 'dunes',
      briefing: [
        ['mira', 'This is Solm, a desert. A man called Vesk sells shade by the hour.'],
        ['vesk', 'Welcome! The first minute of shade is free. Just the first.'],
        ['kest', 'Vesk sent me a bill. We are here to close his shop.']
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
        ['vesk', 'An old woman in the tents knows your pilot\'s voice. No charge.'],
        ['mira', 'Kest? How does she know you?'],
        ['kest', 'Because I was born here. In that very tent.']
      ]
    },
    {
      title: 'THE MIRROR DUNES',
      place: 'SOLM, PALEWATER AND THE SUN WELL',
      world: 'solm', art: 'dunes',
      briefing: [
        ['kest', 'No joke. As a boy I sold shade here for Vesk.'],
        ['kest', 'If people could not pay, I took their tent cloth. At noon.'],
        ['kest', 'Now I will lead us to Vesk and stop him. If you still want me.']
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
        ['mira', 'The Crown had mirrors in the sky that made it stronger.'],
        ['kest', 'I am staying. Not for pay. Somebody has to carry water.'],
        ['mira', 'In his book, people pay in hours. The hours go to Horol.'],
        ['mira', 'Skylark, your name is in it. Written two years before the war.'],
        ['mira', '...And I know that handwriting.']
      ],
      winTitle: 'SOLM IS FREE', anthem: true
    },
    {
      title: 'THE COUNTED MINUTE',
      place: 'HOROL, THE MACHINE CITY',
      world: 'horol', art: 'city',
      briefing: [
        ['mira', 'This is Horol. We must learn why Skylark is in Vesk\'s book.'],
        ['kest', 'Here every person gets a number of minutes. Not one more.'],
        ['quill', 'This is Director Quill. I expected you some years ago.']
      ],
      notes: [
        ['mira', 'Shoot a stop clock and the machines stop for a while.'],
        ['mira', 'Lamps blink red before they start again. Mind them.']
      ],
      objective: 'CROSS THE CITY AND BREAK THE ABACUS IN THE COUNTING HOUSE',
      bonus: 'BONUS: BREAK OPEN THE THREE MINUTE BOXES',
      goal: 'minutes', goalName: 'MINUTE BOXES OPENED', goalTotal: 3,
      outro: [
        ['tavi', 'The counting stopped. People are just standing about.'],
        ['kest', 'They do not know what to do with a spare minute.'],
        ['mira', 'These account pages. Look at the sevens. The little hooks.'],
        ['mira', 'That is how my mother writes. That is her handwriting.'],
        ['mira', 'She worked in the Great Clock. We go there next.']
      ]
    },
    {
      title: 'THE STOPPED CLOCK',
      place: 'HOROL, INSIDE THE GREAT CLOCK',
      world: 'horol', art: 'city',
      briefing: [
        ['mira', 'My mother went away to work with numbers. She never said where.'],
        ['tavi', 'Then we find her desk in the Great Clock. All of us.'],
        ['quill', 'Nobody may enter the Great Clock. I have already said no to you.']
      ],
      notes: [
        ['kest', 'Flying keys restart stopped machines. Shoot them first.'],
        ['mira', 'Three cabinets hold pages of the old lists. I want them.']
      ],
      objective: 'ENTER THE GREAT CLOCK AND END THE COUNT OF DIRECTOR QUILL',
      bonus: 'BONUS: SAVE THE THREE PAGES',
      goal: 'sheets', goalName: 'PAGES SAVED', goalTotal: 3,
      outro: [
        ['mira', 'His book, line six. Elin Vale, counter. My mother wrote Skylark.'],
        ['mira', 'She put us on a list. Before there was any war.'],
        ['kest', 'She wrote it neat. Look. She took her time over it.'],
        ['mira', 'I have missed her for years. I can be angry at her and still miss her.'],
        ['tavi', 'Every clock in the city has stopped. Listen. Nothing.'],
        ['mira', 'One thing was sent on. A copy of the list, to the forges of Cindra.'],
        ['kest', 'Cindra. Where they make the Crown, one piece at a time.']
      ],
      winTitle: 'HOROL IS FREE', anthem: true
    },
    {
      title: 'THE GLOW MINES',
      place: 'CINDRA, THE MINES OF BARON GRUDD',
      world: 'cindra', art: 'forge',
      briefing: [
        ['mira', 'This is Cindra. Here are the fire mines of Baron Grudd.'],
        ['mira', 'The copy of the list was sent here. We must find out why.'],
        ['grudd', 'Welcome to my mines! My rock. My fire. Take a good look.']
      ],
      notes: [
        ['mira', 'Lava kills you, just like rock. A horn sounds before it rises.'],
        ['tavi', 'Lines on the walls show how high the lava will come.']
      ],
      objective: 'CROSS THE MINES AND BREAK THE GREAT CRUSHER',
      bonus: 'BONUS: FREE THE THREE GROUPS OF MINERS',
      goal: 'miners', goalName: 'MINER CAGES OPENED', goalTotal: 3,
      outro: [
        ['tavi', 'The crusher is scrap. The miners are coming up.'],
        ['kest', 'Look at this thing they made. It is taller than a house.'],
        ['mira', 'That is not a part for a gun. It is a part of something huge.'],
        ['mira', 'The parts are put together in the forge. We go there next.']
      ]
    },
    {
      title: 'THE CROWN FORGE',
      place: 'CINDRA, THE GREAT FORGE',
      world: 'cindra', art: 'forge',
      briefing: [
        ['mira', 'This is the great forge. The Crown is made here, part by part.'],
        ['mira', 'We must stop the forge and beat Grudd. Then the fire is free.'],
        ['grudd', 'My forge is the best in nine worlds. Do tell me you like it.']
      ],
      notes: [
        ['mira', 'Three chests hold drawings of the Crown. I want those drawings.'],
        ['tavi', 'Hammer arms shake before they strike. Wait, then fly past.']
      ],
      objective: 'CROSS THE FORGE AND BEAT GRUDD IN HIS WALKING FURNACE',
      bonus: 'BONUS: SAVE THE THREE DRAWINGS',
      goal: 'plans', goalName: 'DRAWINGS SAVED', goalTotal: 3,
      outro: [
        ['mira', 'The forge is quiet. Grudd is locked in his own cellar.'],
        ['tavi', 'People are lighting their own stoves. The fire is theirs again.'],
        ['mira', 'Now we know that the Crown is a machine. It is not a person.'],
        ['kest', 'Someone pays for every part of it. I want to know who.'],
        ['mira', 'The last load of parts left by air. It went to Windfall.'],
        ['tavi', 'Windfall? The cities in the clouds, where air costs money?'],
        ['mira', 'A message just came in. It is Zhurr. He says he knows the way.']
      ],
      winTitle: 'CINDRA IS FREE', anthem: true
    },
    {
      title: 'RENT DAY',
      place: 'WINDFALL, THE CITIES IN THE CLOUDS',
      world: 'windfall', art: 'sky',
      briefing: [
        ['mira', 'This is Windfall. The last load of Crown parts flew here.'],
        ['zhurr', 'It is me, Zhurr. You took my station. I have been here before.'],
        ['mira', 'Here Chairman Bellows makes people pay for every breath.']
      ],
      notes: [
        ['mira', 'A city that cannot pay is lowered into the clouds.'],
        ['tavi', 'Bellows blow strong wind here. Watch them fill before they blow.']
      ],
      objective: 'CROSS THE CITIES AND BREAK THE COLLECTION ENGINE',
      bonus: 'BONUS: OPEN THE THREE LOCKED AIR TAPS',
      goal: 'taps', goalName: 'AIR TAPS OPENED', goalTotal: 3,
      outro: [
        ['mira', 'The engine is broken. The sunken cities are coming back up.'],
        ['tavi', 'People are taking deep breaths. Nobody is counting them.'],
        ['kest', 'Zhurr. How did you know every door in this place?'],
        ['zhurr', 'I was the first rent collector of the Crown. I started here.'],
        ['zhurr', 'I was very good at it. Then I was given a station.'],
        ['mira', 'We will talk about that. First we stop Bellows.']
      ]
    },
    {
      title: 'THE LAST BREATH',
      place: 'WINDFALL, THE AIRSHIP OF BELLOWS',
      world: 'windfall', art: 'sky',
      briefing: [
        ['mira', 'Bellows flies in a great airship. He still holds the air.'],
        ['kest', 'Zhurr says he knows the way. Do we trust Zhurr?'],
        ['mira', 'I am not sure. We go to beat Bellows anyway.'],
        ['zhurr', 'I am right here. I can hear you on this radio.']
      ],
      notes: [
        ['mira', 'Three families are stuck in rescue balloons. Save them.'],
        ['tavi', 'Dragon ships swing on long ropes in the wind.']
      ],
      objective: 'REACH THE AIRSHIP AND BEAT CHAIRMAN BELLOWS',
      bonus: 'BONUS: SAVE THE THREE FAMILIES',
      goal: 'families', goalName: 'FAMILIES SAVED', goalTotal: 3,
      outro: [
        ['mira', 'Bellows is beaten. The air in Windfall is free.'],
        ['tavi', 'His papers say where the air went. It was pumped far away.'],
        ['kest', 'It says: food for the Crown. The Crown eats air?'],
        ['mira', 'Not eats. Something big in there is breathing.'],
        ['zhurr', 'I cut a rope today. Did everybody see that?'],
        ['mira', 'Look at the last page. There is a face drawn on it.'],
        ['mira', 'It is my face. It was sent from a moon called Glassen.'],
        ['tavi', 'Then we fly to Glassen next. We find out who drew it.']
      ],
      ending: 'TO BE CONTINUED', nextTime: 'NEXT TIME: THE CRYSTAL MOON OF GLASSEN',
      winTitle: 'WINDFALL IS FREE', anthem: true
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
    world('cindra', 'CINDRA', 'BARON GRUDD', ['red', 'smoke'], [10, 11]),
    world('windfall', 'WINDFALL', 'CHAIRMAN BELLOWS', ['hull', 'violet'], [12, 13]),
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
  const fill = (text, settings) => text.replace(/\{(\w+)\}/g, (m, action) => SL.keys.label(settings, action));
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

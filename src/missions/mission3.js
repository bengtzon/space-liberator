// Mission 3: Zhurr's Fleet. Through the asteroid belt, past the picket line, along and
// through the great warships to the flagship.
(function (SL) {
  'use strict';

  SL.missions[2] = {
    id: 'fleet', name: "ZHURR'S FLEET", seed: 9157, boss: 'sovereign', pace: 1.18,
    sections: [
      { name: 'THE BELT', seconds: 62, speed: 1.7, shape: null, look: 9 },
      { name: 'THE PICKET LINE', seconds: 56, speed: 1.9, shape: null, look: 10 },
      { name: 'ALONGSIDE', seconds: 66, speed: 1.8, shape: { floor: [40, 120], blocky: true }, look: 11 },
      { name: 'THROUGH THE HULL', seconds: 60, speed: 1.9, shape: { floor: [48, 112], ceil: [48, 112] }, look: 12 },
      { name: 'THE FLAGSHIP', seconds: 11, speed: 1.6, shape: null, look: 13 }
    ],
    mid: [2, 34],
    arena: [0, 0],

    build(m) {
      const rock = (s, t, y, vy) => m.enemy(s, t, 'rock', y, { vy: vy || 0 });
      // A flight of five in a wedge.
      const wedge = (s, t, y) => m.event(s, t, w => {
        [[0, 0], [34, -28], [34, 28], [68, -56], [68, 56]].forEach(([dx, dy], i) => {
          SL.world.spawn(w, 'dart', { x: SL.CONFIG.width + 30 + dx, y: m.y(y) + dy, leader: i === 0 });
        });
      });
      const cannon = (s, t, side) => m.fixed('cannon', s, t, side || 1, 12);
      const bulwark = (s, t, y) => m.enemy(s, t, 'bulwark', y);
      // Once destroyed a transmitter does not come back after a restart.
      const transmitter = (s, t, key) => {
        m.fixed('transmitter', s, t, 1, 38, { key });
        m.radio(s, t - 1, 'm3_tx');
      };

      // Part 1: the belt. Rocks to break or to slip between.
      m.brief(0, 0.1, 'm3_start');
      m.carrier(0, 2, 'weapon', 270, 'arc');
      rock(0, 4, 150, 0.4);
      rock(0, 5.5, 380, -0.3);
      rock(0, 7, 260, 0);
      m.wave(0, 8, { count: 6, y: 420, amp: 30 });
      rock(0, 10, 90, 0.8);
      rock(0, 10.6, 470, -0.8);
      m.carrier(0, 12, 'speed', 200);
      wedge(0, 13, 200);
      rock(0, 15, 320, 0.6);
      rock(0, 16, 140, 0.2);
      m.carrier(0, 18, 'module', 300);
      m.enemy(0, 19, 'sparker', 140);
      rock(0, 21, 420, -0.7);
      rock(0, 22, 270, 0.9);
      rock(0, 23, 100, 0.5);
      wedge(0, 26, 340);
      m.carrier(0, 28, 'shield', 200);
      rock(0, 29, 200, -0.5);
      rock(0, 29.5, 360, 0.5);
      m.enemy(0, 31, 'hunter', 180);
      m.enemy(0, 31.6, 'hunter', 360);
      m.wave(0, 33, { count: 8, amp: 90 });
      rock(0, 35, 70, 1.1);
      rock(0, 35, 480, -1.1);
      rock(0, 36, 270, 0);
      m.carrier(0, 38, 'weapon', 340);
      wedge(0, 40, 140);
      wedge(0, 43, 400);
      rock(0, 45, 240, 0.7);
      rock(0, 46, 330, -0.7);
      rock(0, 47, 110, 0.4);
      rock(0, 48, 440, -0.4);
      m.carrier(0, 50, 'bomb', 270);
      m.enemy(0, 51, 'sparker', 400);
      rock(0, 53, 180, 0.9);
      rock(0, 54, 380, -0.9);
      rock(0, 55, 270, 0.2);
      m.carrier(0, 57, 'speed', 160);
      m.raider(0, 58);

      // The belt itself: a steady stream of rocks between everything else.
      [[3, 90], [6.5, 470], [9, 330], [11, 200], [14, 430], [17, 80], [20, 250], [24, 460], [25, 180], [27, 330],
        [30, 90], [32, 420], [34, 210], [37, 300], [39, 100], [41, 460], [44, 170], [49, 280], [52, 90], [56, 450], [59, 160], [60, 380]]
        .forEach(([t, y], i) => rock(0, t, y, ((i % 5) - 2) * 0.35));

      // Part 2: the picket line. Flights, shield bearers and the first transmitter.
      m.brief(1, 0.5, 'm3_picket');
      wedge(1, 3, 270);
      m.carrier(1, 4, 'weapon', 200);
      bulwark(1, 6, 180);
      m.enemy(1, 7, 'splitter', 150);
      m.enemy(1, 7.4, 'splitter', 230);
      wedge(1, 10, 130);
      wedge(1, 11, 410);
      m.carrier(1, 13, 'module', 320);
      bulwark(1, 15, 340);
      m.enemy(1, 15.5, 'guard', 300);
      m.enemy(1, 16, 'guard', 390);
      m.raider(1, 18);
      transmitter(1, 21, 'tx1');
      m.enemy(1, 22, 'miner', 200);
      m.carrier(1, 24, 'shield', 270);
      wedge(1, 26, 200);
      bulwark(1, 28, 270);
      m.wave(1, 28.5, { count: 7, y: 200, amp: 40 });
      m.wave(1, 29, { count: 7, y: 340, amp: 40 });
      m.enemy(1, 32, 'sparker', 140);
      m.enemy(1, 33, 'sparker', 400);
      m.carrier(1, 35, 'weapon', 270);
      wedge(1, 37, 100);
      wedge(1, 38, 270);
      wedge(1, 39, 440);
      m.carrier(1, 41, 'speed', 340);
      bulwark(1, 43, 150);
      bulwark(1, 45, 390);
      m.enemy(1, 44, 'hunter', 150);
      m.enemy(1, 46, 'hunter', 390);
      m.raider(1, 47);
      m.carrier(1, 49, 'bomb', 200);
      m.enemy(1, 50, 'miner', 340);
      wedge(1, 52, 270);

      // Part 3: alongside a warship. Its guns, and the Broadside.
      m.radio(2, 0.5, 'm3_hull');
      m.carrier(2, 2, 'shield', 270);
      cannon(2, 4);
      m.turret(2, 6, 1);
      m.carrier(2, 7, 'weapon', 160);
      wedge(2, 9, 150);
      cannon(2, 11);
      cannon(2, 13);
      m.radio(2, 15, 'm3_kest');
      m.event(2, 15, w => SL.allies.kest(w, 42));
      m.enemy(2, 16, 'walker', 200);
      m.fixed('silo', 2, 19, 1, 15);
      transmitter(2, 23, 'tx2');
      m.carrier(2, 25, 'shield', 200);
      m.turret(2, 27, 1);
      bulwark(2, 28, 160);
      wedge(2, 29, 200);
      m.carrier(2, 31, 'bomb', 140);
      m.midboss(2, 34, 'broadside', 'THE BROADSIDE');
      m.radio(2, 34, 'm3_broadside');
      cannon(2, 46);
      m.carrier(2, 48, 'speed', 160);
      m.wave(2, 49, { count: 8, y: 140, amp: 50 });
      cannon(2, 51);
      m.turret(2, 53, 1);
      wedge(2, 54, 180);
      cannon(2, 56);
      m.carrier(2, 58, 'module', 150);
      m.raider(2, 60);
      m.enemy(2, 62, 'guard', 160);

      // Part 4: through the hull. Narrower, with bulkhead gates and guns above and below.
      m.radio(3, 0.5, 'm3_inside');
      m.carrier(3, 1, 'shield', 270);
      m.radio(3, 2, 'm3_kest_leaves');
      m.carrier(3, 3, 'weapon', 270);
      cannon(3, 5, -1);
      m.turret(3, 7, 1);
      m.gate(3, 9, 0);
      wedge(3, 11, 270);
      cannon(3, 13, 1);
      cannon(3, 15, -1);
      m.carrier(3, 17, 'shield', 270);
      m.gate(3, 19, 90);
      m.enemy(3, 21, 'sparker', 270);
      bulwark(3, 23, 270);
      m.turret(3, 23, -1);
      m.turret(3, 24, 1);
      m.carrier(3, 26, 'module', 270);
      m.gate(3, 29, 30);
      m.gate(3, 31, 150);
      cannon(3, 34, 1);
      m.wave(3, 35, { count: 8, y: 270, amp: 40 });
      transmitter(3, 39, 'tx3');
      m.carrier(3, 41, 'speed', 270);
      cannon(3, 42, -1);
      m.enemy(3, 44, 'guard', 270);
      m.gate(3, 46, 200);
      wedge(3, 48, 270);
      m.turret(3, 50, -1);
      m.turret(3, 50, 1);
      m.carrier(3, 52, 'bomb', 270);
      cannon(3, 54, 1);
      m.enemy(3, 56, 'sparker', 270);

      // Part 5: out into open space before the flagship.
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm3_boss');
      m.warning(4, 7, 'THE SOVEREIGN', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));

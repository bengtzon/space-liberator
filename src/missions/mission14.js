// Mission 14: The Last Breath, which ends Windfall. Cities are sinking. The wind comes from
// more places at once: kite ships swing on their ropes in it, and propeller drones carry a
// stream of their own.
(function (SL) {
  'use strict';

  SL.missions[13] = {
    id: 'lastbreath', name: 'THE LAST BREATH', seed: 10427, boss: 'landlord', pace: 2.34, wind: true,
    sections: [
      { name: 'THE SINKING QUARTER', seconds: 66, speed: 1.5, shape: { floor: [24, 40], ceil: [24, 32] }, look: 64 },
      { name: 'THE KITE YARDS', seconds: 70, speed: 1.4, shape: { floor: [24, 32], ceil: [24, 40] }, look: 65 },
      { name: 'THE GREAT BELLOWS', seconds: 66, speed: 1.5, shape: { floor: [24, 40], ceil: [24, 40] }, look: 66 },
      { name: 'THE HIGH OFFICE', seconds: 52, speed: 1.6, shape: { floor: [24, 32], ceil: [24, 32] }, look: 67 },
      { name: 'THE LANDLORD', seconds: 10, speed: 1.4, shape: null, look: 68 }
    ],
    mid: [1, 46],
    arena: [0, 0],

    build(m) {
      const up = (s, t, offset) => m.bellows(s, t, 1, { offset, rest: 60 });
      const down = (s, t, offset) => m.bellows(s, t, -1, { offset, rest: 60 });
      const head = (s, t, y) => m.fan(s, t, y, -1, { stay: 600 });
      const tail = (s, t, y) => m.fan(s, t, y, 1, { stay: 600 });
      const mine = (s, t, y) => m.enemy(s, t, 'skymine', y);
      const skiff = (s, t, y) => m.enemy(s, t, 'skiff', y || 200);
      const kite = (s, t, y) => m.enemy(s, t, 'dragonkite', y || 220);
      const prop = (s, t, y) => m.enemy(s, t, 'propdrone', y || 240);
      const pump = (s, t, side) => m.fixed('airpump', s, t, side || 1, 33);
      const bailiff = (s, t, y) => m.enemy(s, t, 'bailiff', y || 260);
      const drones = (s, t, y, count) => m.wave(s, t, { count: count || 5, y, amp: 50, speed: 3 });
      // A family once safe stays safe after a restart.
      const family = (s, t, key) => {
        m.fixed('familyballoon', s, t, 1, 150, { key });
        m.radio(s, t - 1, 'm14_family');
      };

      // Part 1: the sinking quarter.
      m.brief(0, 0.1, 'm14_start');
      m.carrier(0, 4, 'weapon', 200);
      up(0, 6);
      drones(0, 9, 200, 6);
      down(0, 12);
      mine(0, 13, 220);
      skiff(0, 16, 180);
      up(0, 19);
      m.carrier(0, 21, 'speed', 200);
      head(0, 23, 300);
      mine(0, 25, 300);
      skiff(0, 27, 260);
      pump(0, 30);
      family(0, 34, 'family1');
      bailiff(0, 37, 180);
      m.carrier(0, 40, 'module', 220);
      drones(0, 42, 320, 6);
      down(0, 44);
      up(0, 47);
      skiff(0, 50, 160);
      m.turret(0, 53, -1);
      m.carrier(0, 56, 'weapon', 270);
      tail(0, 57, 200);
      drones(0, 60, 180, 7);

      // Part 2: the kite yards, and the Great Winch.
      m.radio(1, 1, 'm14_kites');
      kite(1, 3, 220);
      up(1, 6);
      m.carrier(1, 9, 'weapon', 220);
      drones(1, 11, 240, 5);
      kite(1, 14, 380);
      down(1, 16);
      mine(1, 18, 200);
      skiff(1, 21, 300);
      m.carrier(1, 23, 'shield', 300);
      kite(1, 25, 160);
      head(1, 27, 340);
      bailiff(1, 30, 220);
      pump(1, 33);
      m.carrier(1, 35, 'bomb', 270);
      kite(1, 37, 300);
      m.carrier(1, 40, 'module', 220);
      m.midboss(1, 46, 'winch', 'THE GREAT WINCH', 270);
      m.radio(1, 46, 'm14_winch');
      m.carrier(1, 50, 'speed', 220);
      drones(1, 53, 220, 6);
      kite(1, 55, 240);
      up(1, 58);
      skiff(1, 61, 200);
      m.carrier(1, 66, 'weapon', 270);

      // Part 3: the great bellows.
      m.radio(2, 0.5, 'm14_props');
      prop(2, 2, 240);
      m.carrier(2, 6, 'weapon', 300);
      up(2, 8);
      down(2, 10, 60);
      mine(2, 12, 260);
      mine(2, 13, 320);
      skiff(2, 15, 200);
      family(2, 18, 'family2');
      prop(2, 20, 380);
      drones(2, 23, 180, 7);
      m.carrier(2, 24, 'shield', 220);
      kite(2, 27, 220);
      up(2, 29);
      up(2, 32, 30);
      bailiff(2, 34, 260);
      pump(2, 37, -1);
      prop(2, 40, 180);
      m.carrier(2, 43, 'module', 240);
      head(2, 45, 380);
      mine(2, 47, 360);
      skiff(2, 49, 180);
      down(2, 51);
      kite(2, 54, 300);
      m.carrier(2, 56, 'speed', 400);
      m.turret(2, 58, 1);
      drones(2, 60, 300, 7);

      // Part 4: the high office.
      m.radio(3, 0.5, 'm14_high');
      up(3, 2);
      prop(3, 3, 200);
      m.carrier(3, 6, 'weapon', 240);
      kite(3, 8, 340);
      down(3, 11);
      drones(3, 13, 300, 7);
      head(3, 15, 220);
      mine(3, 16, 220);
      skiff(3, 19, 320);
      family(3, 23, 'family3');
      m.carrier(3, 27, 'speed', 270);
      pump(3, 29);
      bailiff(3, 31, 180);
      prop(3, 33, 360);
      kite(3, 36, 200);
      up(3, 38);
      m.carrier(3, 39, 'module', 220);
      down(3, 41);
      drones(3, 45, 260, 7);
      m.carrier(3, 47, 'bomb', 270);

      // The Chairman's last guards: more of them than anywhere before.
      const gun = (s, t, side) => m.turret(s, t, side);
      const spark = (s, t, y) => m.enemy(s, t, 'sparker', y);
      const hunter = (s, t, y) => m.enemy(s, t, 'hunter', y);
      for (const [s, t, side] of [[0, 8, 1], [0, 28, -1], [0, 48, 1], [1, 5, -1], [1, 19, 1], [1, 38, -1], [1, 59, 1], [2, 4, -1],
        [2, 22, 1], [2, 36, -1], [2, 47, 1], [3, 5, -1], [3, 17, 1], [3, 35, -1], [3, 44, 1]]) gun(s, t, side);
      for (const [s, t, y] of [[0, 15, 300], [0, 32, 180], [0, 55, 330], [1, 12, 160], [1, 32, 330], [1, 63, 200], [2, 7, 180],
        [2, 26, 320], [2, 42, 300], [2, 59, 160], [3, 10, 200], [3, 25, 300], [3, 40, 180]]) spark(s, t, y);
      for (const [s, t, y] of [[0, 18, 240], [0, 45, 200], [0, 62, 300], [1, 15, 300], [1, 45, 220], [2, 17, 340], [2, 39, 200],
        [2, 53, 220], [3, 7, 300], [3, 21, 180], [3, 32, 260], [3, 43, 340]]) hunter(s, t, y);
      for (const [s, t, y] of [[0, 36, 200], [1, 20, 300], [2, 31, 220], [2, 62, 200], [3, 14, 180], [3, 28, 320], [3, 48, 240]]) drones(s, t, y, 7);

      // Part 5: before the Landlord.
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm14_boss');
      m.warning(4, 7, 'THE LANDLORD', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));

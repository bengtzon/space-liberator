// Mission 13: Rent Day, the first on Windfall. Air moves everything. It is taught in three
// steps: first a bellows alone in a safe place, then balloon mines that blow away, then all
// of it at once.
(function (SL) {
  'use strict';

  SL.missions[12] = {
    id: 'rentday', name: 'RENT DAY', seed: 10301, boss: 'collector', pace: 2.2, wind: true,
    sections: [
      { name: 'THE BALLOON HARBOUR', seconds: 68, speed: 1.4, shape: { floor: [24, 32], ceil: [24, 32] }, look: 59 },
      { name: 'THE RENT QUARTER', seconds: 70, speed: 1.4, shape: { floor: [24, 40], ceil: [24, 32] }, look: 60 },
      { name: 'THE ROPE BRIDGES', seconds: 64, speed: 1.5, shape: { floor: [24, 32], ceil: [24, 40] }, look: 61 },
      { name: 'THE COUNTING BALLOON', seconds: 52, speed: 1.5, shape: { floor: [24, 32], ceil: [24, 32] }, look: 62 },
      { name: 'THE COLLECTION ENGINE', seconds: 10, speed: 1.4, shape: null, look: 63 }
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
      const pump = (s, t, side) => m.fixed('airpump', s, t, side || 1, 33);
      const bailiff = (s, t, y) => m.enemy(s, t, 'bailiff', y || 260);
      const drones = (s, t, y, count) => m.wave(s, t, { count: count || 5, y, amp: 50, speed: 2.8 });
      // A tap once opened stays open after a restart.
      const tap = (s, t, key) => {
        m.fixed('airtap', s, t, 1, 32, { key });
        m.radio(s, t - 1, 'm13_tap');
      };

      // Part 1: the balloon harbour. First one bellows in an empty place.
      m.brief(0, 0.1, 'm13_start');
      up(0, 3);
      m.carrier(0, 8, 'weapon', 200);
      // Then mines that the wind blows away.
      m.radio(0, 16, 'm13_mines');
      down(0, 18);
      mine(0, 20, 180);
      mine(0, 21, 300);
      mine(0, 23, 240);
      m.carrier(0, 25, 'speed', 200);
      m.radio(0, 27, 'm13_nozzle');
      up(0, 28);
      drones(0, 31, 200, 5);
      // Then all of it at once.
      up(0, 37);
      drones(0, 39, 260, 5);
      mine(0, 41, 200);
      tap(0, 43, 'tap1');
      m.carrier(0, 45, 'module', 220);
      down(0, 47);
      skiff(0, 49, 160);
      mine(0, 52, 320);
      drones(0, 54, 180, 6);
      up(0, 57);
      skiff(0, 58, 300);
      m.carrier(0, 60, 'weapon', 270);
      drones(0, 63, 330, 5);

      // Part 2: the rent quarter, and the Air Meter.
      m.radio(1, 1, 'm13_pump');
      pump(1, 3);
      m.carrier(1, 8, 'weapon', 220);
      m.radio(1, 10, 'm13_bailiff');
      bailiff(1, 11, 200);
      drones(1, 14, 190, 5);
      down(1, 16);
      mine(1, 18, 220);
      pump(1, 20);
      skiff(1, 23, 170);
      m.carrier(1, 25, 'shield', 300);
      bailiff(1, 27, 340);
      up(1, 28);
      m.turret(1, 31, -1);
      mine(1, 32, 150);
      m.carrier(1, 34, 'bomb', 270);
      drones(1, 36, 300, 6);
      m.carrier(1, 40, 'module', 220);
      m.midboss(1, 46, 'airmeter', 'THE AIR METER', 270);
      m.radio(1, 46, 'm13_meter');
      m.carrier(1, 50, 'speed', 220);
      skiff(1, 53, 220);
      pump(1, 55);
      drones(1, 57, 220, 6);
      bailiff(1, 60, 240);
      down(1, 62);
      m.carrier(1, 66, 'weapon', 270);

      // Part 3: the rope bridges, with the great fans.
      m.radio(2, 0.5, 'm13_fans');
      head(2, 1, 220);
      skiff(2, 5, 200);
      m.carrier(2, 8, 'weapon', 340);
      mine(2, 10, 200);
      mine(2, 11, 260);
      tap(2, 13, 'tap2');
      tail(2, 15, 400);
      drones(2, 17, 200, 7);
      up(2, 20);
      bailiff(2, 23, 180);
      m.carrier(2, 24, 'shield', 220);
      head(2, 26, 360);
      mine(2, 28, 330);
      mine(2, 29, 390);
      skiff(2, 31, 300);
      m.turret(2, 33, 1);
      down(2, 35);
      pump(2, 38);
      m.carrier(2, 43, 'module', 240);
      head(2, 44, 200);
      mine(2, 46, 180);
      drones(2, 48, 160, 6);
      skiff(2, 51, 180);
      bailiff(2, 54, 300);
      m.carrier(2, 55, 'speed', 400);
      up(2, 56);
      skiff(2, 60, 260);

      // Part 4: under the counting balloon.
      m.radio(3, 0.5, 'm13_high');
      up(3, 2);
      down(3, 5);
      m.carrier(3, 6, 'weapon', 240);
      skiff(3, 8, 180);
      mine(3, 10, 300);
      pump(3, 12);
      drones(3, 14, 300, 7);
      head(3, 16, 240);
      mine(3, 18, 220);
      mine(3, 19, 280);
      bailiff(3, 21, 200);
      tap(3, 25, 'tap3');
      m.carrier(3, 27, 'speed', 270);
      up(3, 29);
      skiff(3, 31, 300);
      down(3, 34);
      drones(3, 36, 200, 7);
      m.turret(3, 38, -1);
      m.carrier(3, 39, 'module', 220);
      pump(3, 41);
      drones(3, 45, 260, 6);
      m.carrier(3, 47, 'bomb', 270);

      // Bellows' guards: guns on the decks, sparkers and hunters among the wind.
      const gun = (s, t, side) => m.turret(s, t, side);
      const spark = (s, t, y) => m.enemy(s, t, 'sparker', y);
      const hunter = (s, t, y) => m.enemy(s, t, 'hunter', y);
      for (const [s, t, side] of [[0, 33, 1], [0, 55, -1], [1, 6, -1], [1, 24, 1], [1, 38, -1], [1, 64, 1], [2, 4, -1], [2, 19, 1],
        [2, 41, -1], [2, 58, 1], [3, 7, 1], [3, 24, -1], [3, 43, 1]]) gun(s, t, side);
      for (const [s, t, y] of [[0, 35, 180], [0, 59, 300], [1, 9, 300], [1, 30, 160], [1, 58, 330], [2, 7, 160], [2, 30, 180],
        [2, 47, 340], [3, 9, 320], [3, 23, 180], [3, 37, 300]]) spark(s, t, y);
      for (const [s, t, y] of [[0, 51, 200], [1, 15, 330], [1, 37, 200], [2, 16, 300], [2, 36, 220], [3, 15, 240], [3, 33, 340], [3, 46, 180]]) hunter(s, t, y);
      for (const [s, t, y] of [[1, 21, 320], [1, 63, 200], [2, 22, 340], [2, 61, 300], [3, 20, 160], [3, 40, 280]]) drones(s, t, y, 6);

      // Part 5: before the Collection Engine.
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm13_boss');
      m.warning(4, 7, 'THE COLLECTION ENGINE', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));

// Mission 8: The Mirror Dunes, the last on Solm. Mirrors can be turned on the enemy.
(function (SL) {
  'use strict';

  SL.missions[7] = {
    id: 'mirrors', name: 'THE MIRROR DUNES', seed: 8527, boss: 'parasol', pace: 1.94, sun: true,
    sections: [
      { name: 'PALEWATER', seconds: 64, speed: 1.5, shape: { floor: [24, 64] }, look: 34 },
      { name: 'THE LENS FIELDS', seconds: 72, speed: 1.6, shape: { floor: [32, 72] }, look: 35 },
      { name: 'THE MIRROR DUNES', seconds: 70, speed: 1.6, shape: { floor: [24, 80] }, look: 36 },
      { name: 'THE SUN WELL', seconds: 48, speed: 1.5, shape: { floor: [32, 48] }, look: 37 },
      { name: "VESK'S COURT", seconds: 10, speed: 1.4, shape: null, look: 38 }
    ],
    mid: [1, 44],
    arena: [0, 0],

    build(m) {
      const ray = (s, t) => m.enemy(s, t, 'sandray', 470);
      const guard = (s, t, y) => m.enemy(s, t, 'parasolguard', y);
      const lens = (s, t) => m.enemy(s, t, 'lensfly', 80);
      const roller = (s, t, y) => m.enemy(s, t, 'roller', y || 90);
      const tower = (s, t) => m.fixed('mirrortower', s, t, 1, 37);
      // A tame mirror never burns at the ship; the others do until they are turned.
      const mirror = (s, t, side, tame) => m.fixed('turnmirror', s, t, side || 1, 40, { tame: !!tame });
      const awning = (s, t, lift) => m.fixed('awning', s, t, 1, lift || 190);
      const sail = (s, t) => m.fixed('sail', s, t, -1, 60);
      const cart = (s, t) => m.fixed('shadecart', s, t, 1, 190);
      const dune = (s, t, width) => m.shade(s, t, 'dune', 330, width || 300, 200);
      const tent = (s, t, y, width) => m.shade(s, t, 'tent', y || 90, width || 280, 180);
      const drones = (s, t, y, count) => m.wave(s, t, { count: count || 5, y, amp: 70, speed: 2.8 });
      // A debt book lies under a mirror: a debt once burned stays burned.
      const book = (s, t, key) => {
        m.fixed('debtbook', s, t, 1, 32, { key });
        mirror(s, t + 1.6, -1, true);
        m.radio(s, t - 1, 'm8_ledger');
      };

      // Part 1: Palewater. The mirrors first, with little that can hurt.
      m.brief(0, 0.1, 'm8_start');
      m.shade(0, 0.05, 'tent', 100, 460, 390, 860);
      mirror(0, 3, 1, true);
      drones(0, 6, 200, 4);
      m.carrier(0, 8, 'weapon', 270);
      dune(0, 10);
      mirror(0, 13, -1, true);
      ray(0, 15);
      drones(0, 16, 300, 5);
      m.carrier(0, 18, 'speed', 300);
      awning(0, 21);
      guard(0, 23, 160);
      m.carrier(0, 26, 'module', 270);
      tent(0, 28, 110, 300);
      mirror(0, 31, 1);
      drones(0, 33, 180, 6);
      ray(0, 36);
      book(0, 39, 'ledger1');
      cart(0, 43);
      m.turret(0, 45, 1);
      sail(0, 47);
      guard(0, 49, 130);
      tower(0, 52);
      drones(0, 54, 330, 6);
      m.carrier(0, 56, 'weapon', 270);
      dune(0, 58);
      ray(0, 60);

      // Part 2: the lens fields, and the Lens Barge.
      awning(1, 1);
      m.radio(1, 2, 'm8_lens');
      lens(1, 5);
      tent(1, 8, 100, 300);
      lens(1, 11);
      m.carrier(1, 13, 'weapon', 270);
      m.radio(1, 15, 'm8_roller');
      awning(1, 17);
      roller(1, 20);
      drones(1, 22, 340, 5);
      mirror(1, 25, 1);
      lens(1, 27);
      m.carrier(1, 29, 'bomb', 270);
      sail(1, 31);
      dune(1, 33);
      roller(1, 34);
      ray(1, 36);
      guard(1, 38, 200);
      drones(1, 39, 330, 5);
      tent(1, 40, 90, 300);
      m.midboss(1, 44, 'lensbarge', 'THE LENS BARGE', 270);
      m.radio(1, 44, 'm8_barge');
      dune(1, 52);
      m.carrier(1, 54, 'weapon', 270);
      lens(1, 56);
      awning(1, 58);
      drones(1, 60, 200, 6);
      roller(1, 62);
      m.carrier(1, 64, 'module', 270);
      guard(1, 66, 150);

      // Part 3: the mirror dunes.
      m.radio(2, 0.5, 'm8_dunes');
      tent(2, 1, 100, 300);
      tower(2, 3);
      mirror(2, 5, -1);
      ray(2, 7);
      m.carrier(2, 8, 'weapon', 270);
      m.barge(2, 10, 380);
      guard(2, 12, 140);
      drones(2, 14, 320, 6);
      book(2, 17, 'ledger2');
      lens(2, 20);
      awning(2, 22);
      tower(2, 25);
      roller(2, 27);
      drones(2, 29, 240, 7);
      mirror(2, 31, 1);
      lens(2, 32);
      m.turret(2, 34, 1);
      ray(2, 33);
      ray(2, 34.5);
      m.barge(2, 36, 360);
      drones(2, 38, 160, 6);
      lens(2, 40);
      tower(2, 42);
      sail(2, 44);
      m.carrier(2, 46, 'bomb', 270);
      guard(2, 48, 200);
      cart(2, 50);
      mirror(2, 52, -1);
      tower(2, 54);
      roller(2, 56);
      awning(2, 58);
      m.carrier(2, 60, 'speed', 270);
      drones(2, 62, 260, 6);
      drones(2, 64, 180, 6);
      dune(2, 66);

      // Part 4: the Sun Well, under the Crown's own light.
      m.radio(3, 0.5, 'm8_well');
      awning(3, 1);
      m.carrier(3, 3, 'weapon', 270);
      tower(3, 5);
      lens(3, 7);
      sail(3, 9);
      guard(3, 11, 180);
      mirror(3, 13, 1);
      drones(3, 15, 200, 6);
      book(3, 18, 'ledger3');
      awning(3, 21);
      roller(3, 23);
      tower(3, 25);
      m.carrier(3, 27, 'module', 270);
      m.barge(3, 29, 400);
      lens(3, 31);
      ray(3, 33);
      m.turret(3, 35, 1);
      guard(3, 36, 150);
      lens(3, 37);
      drones(3, 38, 320, 6);
      m.carrier(3, 40, 'bomb', 270);
      tent(3, 43, 100, 320);

      // The court is well guarded.
      tower(0, 34);
      guard(2, 37, 130);
      drones(3, 14, 300, 6);
      tower(3, 32);
      lens(3, 39);

      // Part 5: the court.
      tent(4, 0, 100, 340);
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm8_boss');
      m.warning(4, 7, 'THE GILDED PARASOL', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));

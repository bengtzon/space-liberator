// Mission 1: Cinder Ring. Break the blockade around Orune.
(function (SL) {
  'use strict';

  SL.missions[0] = {
    id: 'cinder', name: 'CINDER RING', seed: 2024, boss: 'engine', pace: 0.86,
    sections: [
      { name: 'THE APPROACH', seconds: 45, speed: 1.8, shape: null, look: 0 },
      { name: 'CARGO HALL', seconds: 50, speed: 1.8, shape: { floor: [40, 88], ceil: [40, 88] }, look: 1 },
      { name: 'MACHINE PASSAGE', seconds: 60, speed: 1.8, shape: { floor: [56, 88], ceil: [56, 88] }, look: 2 },
      { name: 'THE REACTOR', seconds: 50, speed: 2.1, shape: { floor: [40, 80], ceil: [40, 80] }, look: 3 },
      { name: 'THE CORE', seconds: 11, speed: 1.5, shape: { floor: [32, 56], ceil: [32, 56] }, look: 4 }
    ],
    mid: [2, 28],
    arena: [24, 24],

    build(m) {
      // Part 1: open space, busy from the start.
      m.brief(0, 0.1, 'm1_start');
      m.wave(0, 1, { count: 6, y: 150, amp: 40 });
      m.wave(0, 3, { count: 6, y: 390, amp: 40 });
      m.carrier(0, 4, 'weapon', 260);
      m.hint(0, 5, '{auto} SWITCHES AUTOFIRE. OFF: TAP {fire} TO SHOOT');
      m.wave(0, 6, { count: 7, amp: 70 });
      m.wave(0, 8, { count: 5, y: 120, amp: 30 });
      m.carrier(0, 9, 'speed', 340);
      m.wave(0, 10, { count: 8, y: 270, amp: 140 });
      m.enemy(0, 11, 'splitter', 140);
      m.hint(0, 12, 'HOLD {fire} TO CHARGE');
      m.wave(0, 13, { count: 10, y: 270, amp: 6, speed: 2.4 });
      m.enemy(0, 15, 'mine', 100);
      m.enemy(0, 15.4, 'mine', 440);
      m.event(0, 16, w => {
        if (!w.module) SL.items.drop(w, 'module', SL.CONFIG.width - 40, m.y(270), { fixed: 'orbiter', homing: true });
      });
      m.radio(0, 17, 'm1_module');
      m.hint(0, 18, 'PRESS {module} TO CHANGE YOUR MODULE');
      m.wave(0, 18, { count: 6, y: 270, amp: 150, mirrored: true });
      m.enemy(0, 20, 'hunter', 140);
      m.carrier(0, 21, 'weapon', 300);
      m.enemy(0, 23, 'splitter', 380);
      m.wave(0, 24, { count: 8, amp: 80 });
      m.enemy(0, 26, 'hunter', 120);
      m.enemy(0, 26.5, 'hunter', 420);
      m.carrier(0, 27, 'speed', 220);
      m.wave(0, 29, { count: 7, y: 140, amp: 40 });
      m.wave(0, 30, { count: 7, y: 400, amp: 40 });
      m.raider(0, 31);
      m.carrier(0, 33, 'shield', 270);
      m.enemy(0, 34, 'miner', 180);
      m.wave(0, 36, { count: 7, amp: 90 });
      m.enemy(0, 37, 'splitter', 200);
      m.enemy(0, 38, 'splitter', 360);
      m.carrier(0, 39, 'bomb', 270);
      m.wave(0, 41, { count: 8, y: 270, amp: 150, mirrored: true });
      m.enemy(0, 43, 'hunter', 270);

      // More on the large screen: extra waves, drifting mine fields and items.
      for (const [t, y] of [[2.5, 270], [5, 450], [7, 270], [11.5, 90], [14.5, 430], [19.5, 100], [22, 440], [25, 270], [28, 90], [32, 430], [35, 110], [40.5, 400], [44, 270]]) {
        m.wave(0, t, { count: 6, y, amp: 34 });
      }
      for (const [t, y] of [[7.5, 120], [8, 210], [8.5, 90], [18.5, 420], [19, 340], [31.5, 130], [32, 220], [32.5, 160]]) {
        m.enemy(0, t, 'mine', y);
      }
      m.enemy(0, 17.5, 'splitter', 420);
      m.enemy(0, 29.5, 'miner', 380);
      m.enemy(0, 41.5, 'hunter', 130);
      m.enemy(0, 42, 'hunter', 420);
      m.carrier(0, 19, 'bomb', 120);
      m.carrier(0, 24, 'module', 380);
      m.carrier(1, 31, 'shield', 190);
      m.carrier(3, 20, 'speed', 300);

      // Part 2: the cargo hall.
      m.turret(1, 3, 1);
      m.turret(1, 7, -1);
      m.carrier(1, 8, 'weapon', 270);
      m.crate(1, 10, 270, 90, 260);
      m.radio(1, 0.5, 'm1_cargo');
      m.wave(1, 12, { count: 7, y: 200, amp: 40 });
      m.turret(1, 14, 1);
      m.turret(1, 15, -1);
      m.crate(1, 17, 190, 70, 220);
      m.carrier(1, 18, 'module', 270);
      m.crate(1, 20, 360, 60, 200);
      m.wave(1, 21, { count: 7, y: 320, amp: 50 });
      m.raider(1, 24);
      m.turret(1, 25, -1);
      m.turret(1, 26, 1);
      m.carrier(1, 27, 'speed', 240);
      m.enemy(1, 29, 'hunter', 190);
      m.enemy(1, 30, 'hunter', 350);
      m.crate(1, 33, 270, 120, 300);
      m.wave(1, 34, { count: 8, y: 330, amp: 40 });
      m.enemy(1, 37, 'miner', 240);
      m.carrier(1, 39, 'weapon', 300);
      m.turret(1, 41, -1);
      m.turret(1, 42, 1);
      m.raider(1, 43);
      m.wave(1, 45, { count: 9, amp: 60 });
      m.carrier(1, 46, 'bomb', 270);

      // Part 3: the machine passage, with gates, guards and the Foreman.
      m.enemy(2, 4, 'guard', 270);
      m.hint(2, 4, 'GUARD: USE A FULL CHARGE ON ITS SHIELD');
      m.gate(2, 8);
      m.wave(2, 11, { count: 6, y: 270, amp: 30 });
      m.turret(2, 12, -1);
      m.gate(2, 14, 90);
      m.enemy(2, 16, 'hunter', 270);
      m.carrier(2, 17, 'weapon', 270);
      m.turret(2, 20, 1);
      m.raider(2, 22);
      m.carrier(2, 23, 'shield', 240);
      // The emergency call, then three capsules to rescue. Kest is in the second.
      m.brief(2, 39, 'm1_drop');
      m.event(2, 43, w => SL.allies.capsule(w, m.y(270), 'c1'));
      m.event(3, 15, w => SL.allies.capsule(w, m.y(250), 'c2', true));
      m.event(3, 37, w => SL.allies.capsule(w, m.y(290), 'c3'));
      m.carrier(2, 24, 'bomb', 300);
      m.midboss(2, 28, 'foreman', 'THE FOREMAN');
      m.radio(2, 30, 'm1_foreman');
      m.enemy(2, 37, 'guard', 200);
      m.enemy(2, 39, 'guard', 340);
      m.gate(2, 40);
      m.carrier(2, 42, 'module', 270);
      m.enemy(2, 44, 'hunter', 240);
      m.turret(2, 45, 1);
      m.gate(2, 47, 140);
      m.turret(2, 49, -1);
      m.turret(2, 50, 1);
      m.wave(2, 52, { count: 8, y: 270, amp: 36 });
      m.carrier(2, 53, 'speed', 270);
      m.raider(2, 55);
      m.enemy(2, 56, 'hunter', 270);

      // Part 4: the reactor. Faster and mixed.
      m.radio(3, 0.5, 'm1_reactor');
      m.carrier(3, 2, 'shield', 270);
      m.wave(3, 3, { count: 7, y: 270, amp: 120, mirrored: true });
      m.turret(3, 4, 1);
      m.enemy(3, 6, 'miner', 190);
      m.enemy(3, 8, 'miner', 360);
      m.raider(3, 9);
      m.turret(3, 11, 1);
      m.turret(3, 12, -1);
      m.carrier(3, 13, 'weapon', 270);
      m.enemy(3, 16, 'splitter', 190);
      m.enemy(3, 18, 'splitter', 350);
      m.turret(3, 19, -1);
      m.enemy(3, 21, 'hunter', 160);
      m.enemy(3, 22, 'hunter', 270);
      m.enemy(3, 23, 'hunter', 380);
      m.enemy(3, 24, 'guard', 190);
      m.carrier(3, 25, 'module', 320);
      m.enemy(3, 26, 'guard', 300);
      m.raider(3, 27);
      m.crate(3, 28, 270, 110, 190);
      m.wave(3, 30, { count: 9, amp: 60 });
      m.carrier(3, 32, 'speed', 270);
      m.enemy(3, 34, 'miner', 270);
      m.raider(3, 36);
      m.turret(3, 37, 1);
      m.turret(3, 39, -1);
      m.enemy(3, 40, 'splitter', 270);
      m.raider(3, 41);
      m.wave(3, 42, { count: 8, y: 270, amp: 100, mirrored: true });
      m.turret(3, 43, 1);
      m.carrier(3, 45, 'weapon', 270);
      m.enemy(3, 46, 'hunter', 200);
      m.enemy(3, 47, 'hunter', 340);

      // Part 5: a short calm, a warning, the boss.
      m.carrier(4, 1, 'shield', 200);
      m.carrier(4, 3, 'weapon', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 6, 'm1_boss');
      m.warning(4, 7, 'THE TYRANT ENGINE', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));

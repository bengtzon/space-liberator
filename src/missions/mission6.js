// Mission 6: The Choir Vault, the last on Veyra. Everything here keeps time.
(function (SL) {
  'use strict';

  SL.missions[5] = {
    id: 'vault', name: 'THE CHOIR VAULT', seed: 6343, boss: 'organ', pace: 1.75,
    sections: [
      { name: 'THE LONG STAIR', seconds: 60, speed: 1.6, shape: { floor: [40, 80], ceil: [32, 56], blocky: true }, look: 24 },
      { name: 'THE JAR SHELVES', seconds: 70, speed: 1.6, shape: { floor: [40, 88], ceil: [40, 72], blocky: true }, look: 25 },
      { name: 'THE CLOCKWORK', seconds: 62, speed: 1.7, shape: { floor: [40, 80], ceil: [40, 80] }, look: 26 },
      { name: 'THE NAVE', seconds: 58, speed: 1.6, shape: { floor: [40, 88], ceil: [40, 88], blocky: true }, look: 27 },
      { name: 'THE ORGAN LOFT', seconds: 10, speed: 1.4, shape: null, look: 28 }
    ],
    mid: [1, 40],
    arena: [0, 0],

    build(m) {
      const fork = (s, t, y) => m.enemy(s, t, 'fork', y);
      const usher = (s, t, y) => m.enemy(s, t, 'usher', y);
      const notes = (s, t, list) => list.forEach((y, i) => m.enemy(s, t + i * 0.4, 'note', y));
      const swing = (s, t, side) => m.fixed('metronome', s, t, side || 1, 20);
      const draught = (s, t, x, y, seconds) => m.event(s, t, w => SL.hazards.current(w, x, y, seconds));
      // A voice once freed stays free after a restart.
      const jar = (s, t, key) => {
        m.fixed('voicejar', s, t, 1, 28, { key });
        m.radio(s, t - 1, 'm6_jar');
      };

      // Part 1: the long stair.
      m.brief(0, 0.1, 'm6_start');
      notes(0, 3, [180, 220, 260, 300]);
      fork(0, 6, 160);
      m.carrier(0, 7, 'weapon', 250);
      fork(0, 9, 340);
      usher(0, 12, 200);
      m.carrier(0, 14, 'speed', 200);
      notes(0, 16, [330, 290, 250, 210]);
      m.radio(0, 18, 'm6_beat');
      swing(0, 20, 1);
      fork(0, 23, 200);
      m.carrier(0, 24, 'module', 250);
      usher(0, 26, 300);
      jar(0, 30, 'voice1');
      notes(0, 33, [150, 200, 250, 300, 350]);
      swing(0, 36, -1);
      fork(0, 38, 140);
      fork(0, 39, 360);
      m.carrier(0, 41, 'shield', 220);
      usher(0, 43, 160);
      usher(0, 44, 340);
      swing(0, 47, 1);
      m.carrier(0, 49, 'weapon', 180);
      notes(0, 50, [200, 260, 320]);
      fork(0, 53, 250);
      usher(0, 55, 220);
      m.raider(0, 57);

      // Part 2: the shelves of jars, and the Cantor.
      m.radio(1, 0.5, 'm6_shelves');
      swing(1, 4, 1);
      swing(1, 7, -1);
      m.carrier(1, 9, 'weapon', 270);
      notes(1, 11, [220, 260, 300, 340]);
      usher(1, 14, 250);
      fork(1, 16, 180);
      fork(1, 17, 360);
      m.turret(1, 19, 1);
      m.carrier(1, 21, 'shield', 270);
      draught(1, 23, -1.3, 0, 3);
      notes(1, 24, [180, 240, 300, 360, 300]);
      swing(1, 28, 1);
      usher(1, 30, 200);
      usher(1, 31, 340);
      m.turret(1, 33, -1);
      m.carrier(1, 34, 'bomb', 270);
      m.carrier(1, 36, 'weapon', 270);
      m.midboss(1, 40, 'cantor', 'THE CANTOR');
      m.radio(1, 40, 'm6_cantor');
      swing(1, 53, -1);
      m.carrier(1, 55, 'speed', 270);
      fork(1, 57, 220);
      notes(1, 59, [200, 250, 300]);
      m.carrier(1, 62, 'module', 270);
      usher(1, 64, 270);
      fork(1, 66, 320);

      // Part 3: the clockwork.
      m.radio(2, 0.5, 'm6_clock');
      m.carrier(2, 1.5, 'shield', 270);
      m.carrier(2, 36, 'shield', 270);
      swing(2, 4, 1);
      swing(2, 6, -1);
      m.carrier(2, 7, 'weapon', 270);
      m.gate(2, 9, 0);
      fork(2, 11, 200);
      fork(2, 11.5, 340);
      m.gate(2, 14, 80);
      jar(2, 17, 'voice2');
      usher(2, 20, 250);
      notes(2, 22, [200, 260, 320, 260]);
      m.carrier(2, 25, 'weapon', 270);
      draught(2, 27, 0, -1.3, 3);
      m.gate(2, 30, 40);
      swing(2, 32, 1);
      m.gate(2, 35, 150);
      m.turret(2, 37, -1);
      usher(2, 39, 180);
      usher(2, 40, 360);
      m.carrier(2, 42, 'bomb', 270);
      swing(2, 44, -1);
      m.gate(2, 47, 200);
      fork(2, 49, 270);
      m.turret(2, 51, 1);
      m.carrier(2, 52, 'speed', 270);
      m.gate(2, 54, 20);
      notes(2, 56, [220, 280, 340]);
      m.raider(2, 58);

      // Part 4: the nave.
      m.radio(3, 0.5, 'm6_nave');
      m.carrier(3, 2, 'weapon', 270);
      notes(3, 4, [160, 220, 280, 340]);
      swing(3, 7, 1);
      usher(3, 9, 270);
      fork(3, 11, 160);
      fork(3, 12, 380);
      m.carrier(3, 13, 'module', 270);
      swing(3, 15, -1);
      swing(3, 18, 1);
      draught(3, 20, -1.2, 0, 3);
      notes(3, 21, [360, 320, 280, 240, 200]);
      jar(3, 25, 'voice3');
      usher(3, 28, 200);
      usher(3, 29, 340);
      m.turret(3, 31, 1);
      m.turret(3, 31, -1);
      m.carrier(3, 33, 'shield', 270);
      fork(3, 35, 220);
      fork(3, 36, 320);
      swing(3, 38, 1);
      notes(3, 40, [200, 270, 340]);
      m.carrier(3, 43, 'bomb', 270);
      usher(3, 45, 270);
      swing(3, 47, -1);
      m.carrier(3, 49, 'weapon', 270);
      notes(3, 51, [180, 240, 300, 360]);
      fork(3, 53, 270);

      // Part 5: the organ loft.
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm6_boss');
      m.warning(4, 7, 'THE IRON ORGAN', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));

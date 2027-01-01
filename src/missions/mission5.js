// Mission 5: The Pressure Gardens. Matron Sill grows reeds that drink sound.
(function (SL) {
  'use strict';

  SL.missions[4] = {
    id: 'gardens', name: 'THE PRESSURE GARDENS', seed: 5209, boss: 'rootheart', pace: 1.66,
    sections: [
      { name: 'THE SEED BEDS', seconds: 60, speed: 1.6, shape: { floor: [40, 88] }, look: 19 },
      { name: 'THE HUSH REEDS', seconds: 70, speed: 1.6, shape: { floor: [40, 88], ceil: [32, 64] }, look: 20 },
      { name: 'THE GLASS HOUSES', seconds: 62, speed: 1.7, shape: { floor: [40, 72], ceil: [40, 72], blocky: true }, look: 21 },
      { name: 'THE ROOT WALLS', seconds: 58, speed: 1.6, shape: { floor: [40, 88], ceil: [40, 88] }, look: 22 },
      { name: 'THE HEART BED', seconds: 10, speed: 1.4, shape: null, look: 23 }
    ],
    mid: [1, 40],
    arena: [0, 0],

    build(m) {
      const pod = (s, t, y) => m.enemy(s, t, 'pod', y);
      const puffer = (s, t, y) => m.enemy(s, t, 'puffer', y);
      const shears = (s, t, y) => m.enemy(s, t, 'shears', y);
      const swarm = (s, t, list) => list.forEach((y, i) => m.enemy(s, t + i * 0.45, 'jelly', y));
      // side 1 grows up from the floor, -1 down from the ceiling.
      const creeper = (s, t, side, phase) => m.fixed('creeper', s, t, side || 1, 16, { phase: phase || 0 });
      // A wave of pressure shoves the ship.
      const wave = (s, t, x, y, seconds) => m.event(s, t, w => SL.hazards.current(w, x, y, seconds));
      // A fish once freed stays free after a restart.
      const cage = (s, t, key) => {
        m.fixed('fishcage', s, t, 1, 28, { key });
        m.radio(s, t - 1, 'm5_cage');
      };

      // Part 1: the seed beds.
      m.brief(0, 0.1, 'm5_start');
      pod(0, 3, 200);
      pod(0, 5, 320);
      m.carrier(0, 6, 'weapon', 250);
      swarm(0, 8, [150, 200, 250]);
      pod(0, 11, 140);
      shears(0, 13, 300);
      m.carrier(0, 14, 'speed', 200);
      m.radio(0, 16, 'm5_creeper');
      creeper(0, 18, 1);
      puffer(0, 21, 180);
      m.carrier(0, 23, 'module', 250);
      shears(0, 25, 150);
      shears(0, 25.6, 340);
      cage(0, 29, 'fish1');
      pod(0, 32, 250);
      creeper(0, 34, 1, 60);
      puffer(0, 36, 300);
      m.radio(0, 38, 'm5_wave');
      wave(0, 39, 0, -1.2, 3.5);
      swarm(0, 40, [260, 300, 340, 380]);
      m.carrier(0, 42, 'shield', 220);
      pod(0, 44, 160);
      creeper(0, 46, 1, 120);
      shears(0, 49, 240);
      m.carrier(0, 50, 'weapon', 180);
      puffer(0, 52, 160);
      pod(0, 54, 330);
      shears(0, 56, 200);
      m.raider(0, 57);

      // Part 2: the hush reeds, and the Pruner.
      m.radio(1, 0.5, 'm5_reeds');
      creeper(1, 4, 1);
      creeper(1, 7, -1, 90);
      m.carrier(1, 9, 'weapon', 270);
      puffer(1, 10, 270);
      pod(1, 13, 220);
      creeper(1, 15, 1, 40);
      shears(1, 17, 200);
      shears(1, 18, 340);
      m.carrier(1, 20, 'shield', 270);
      wave(1, 22, -1.4, 0, 3.5);
      swarm(1, 23, [180, 240, 300, 360]);
      creeper(1, 26, -1);
      puffer(1, 28, 320);
      m.turret(1, 30, 1);
      pod(1, 32, 200);
      m.carrier(1, 34, 'bomb', 270);
      m.carrier(1, 36, 'weapon', 270);
      m.midboss(1, 40, 'pruner', 'THE PRUNER');
      // At the same spot as the Pruner: it holds the screen, so anything later in the
      // level would not be said until it was beaten.
      m.radio(1, 40, 'm5_pruner');
      creeper(1, 54, 1);
      m.carrier(1, 55, 'speed', 270);
      puffer(1, 57, 200);
      pod(1, 59, 300);
      creeper(1, 61, -1, 70);
      m.carrier(1, 62, 'module', 270);
      shears(1, 64, 270);
      swarm(1, 66, [220, 280, 340]);

      // Part 3: the glass houses.
      m.radio(2, 0.5, 'm5_glass');
      m.carrier(2, 1.5, 'shield', 270);
      m.carrier(2, 34, 'shield', 270);
      m.turret(2, 4, 1);
      m.turret(2, 5, -1);
      m.carrier(2, 6, 'weapon', 270);
      m.gate(2, 8, 0);
      shears(2, 11, 200);
      shears(2, 11.5, 340);
      m.gate(2, 14, 80);
      cage(2, 17, 'fish2');
      puffer(2, 20, 250);
      pod(2, 22, 200);
      pod(2, 23, 340);
      m.carrier(2, 25, 'weapon', 270);
      wave(2, 27, 0, 1.3, 3.5);
      m.gate(2, 30, 40);
      swarm(2, 31, [200, 260, 320]);
      m.gate(2, 33, 150);
      creeper(2, 36, 1);
      m.turret(2, 38, -1);
      puffer(2, 40, 180);
      m.carrier(2, 42, 'bomb', 270);
      shears(2, 44, 150);
      shears(2, 45, 390);
      m.gate(2, 47, 200);
      pod(2, 49, 270);
      m.turret(2, 51, 1);
      m.carrier(2, 52, 'speed', 270);
      m.gate(2, 54, 20);
      puffer(2, 56, 300);

      // Part 4: the root walls.
      m.radio(3, 0.5, 'm5_roots');
      m.carrier(3, 2, 'weapon', 270);
      creeper(3, 5, 1);
      creeper(3, 8, -1, 100);
      pod(3, 10, 270);
      m.carrier(3, 12, 'module', 270);
      shears(3, 14, 220);
      wave(3, 17, -1.3, 0, 3.5);
      swarm(3, 18, [200, 240, 280, 320, 360]);
      cage(3, 23, 'fish3');
      puffer(3, 25, 200);
      m.carrier(3, 12, 'bomb', 270);
      creeper(3, 28, -1);
      creeper(3, 31, 1, 60);
      m.carrier(3, 33, 'shield', 270);
      shears(3, 35, 200);
      shears(3, 36, 340);
      pod(3, 38, 240);
      pod(3, 39, 300);
      m.turret(3, 41, 1);
      m.turret(3, 41, -1);
      m.carrier(3, 43, 'bomb', 270);
      puffer(3, 45, 270);
      creeper(3, 48, 1);
      m.carrier(3, 50, 'weapon', 270);
      swarm(3, 52, [220, 270, 320]);
      m.raider(3, 54);

      // Part 5: the heart bed.
      m.carrier(4, 1, 'weapon', 200);
      m.carrier(4, 3, 'shield', 340);
      m.carrier(4, 5, 'bomb', 270);
      m.brief(4, 5, 'm5_boss');
      m.warning(4, 7, 'THE ROOTHEART', 200);
    }
  };
})(globalThis.SL || (globalThis.SL = {}));

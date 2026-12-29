// What Zhurr's fleet and the asteroid belt throw at you (mission 3), and its mid boss.
(function (SL) {
  'use strict';
  const C = SL.CONFIG;
  const W = () => SL.world;
  const E = () => SL.enemies;
  const MID = (C.play.top + C.play.bottom) / 2;

  const CANNON = Object.freeze({ cycle: 210, warn: 70, fire: 40, half: 11 });
  const FIELD = 150;                 // reach of a shield bearer
  const PORTS = Object.freeze({ y: Object.freeze([-150, -50, 50, 150]), order: Object.freeze([0, 2, 1, 3]), half: 24, turn: 150, opening: 40 });
  const TRANSMITTER_POINTS = 1500;

  // Drifts up and down between the edges of the field.
  function drift(e) {
    e.y += e.vy;
    if (e.y < C.play.top + e.h / 2 && e.vy < 0 || e.y > C.play.bottom - e.h / 2 && e.vy > 0) e.vy = -e.vy;
  }

  Object.assign(E().types, {
    // A big asteroid: breaks into two quick stones.
    rock: {
      w: 56, h: 52, hp: 6, points: 250, sturdy: true,
      update(world, e) {
        e.x -= 1.5;
        drift(e);
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        for (const side of [-1, 1]) W().spawn(world, 'pebble', { x: e.x + 6, y: e.y + side * 12, vy: side * 1.9 });
        W().emit(world, 'split', { x: e.x, y: e.y });
      }
    },

    pebble: {
      w: 28, h: 26, hp: 2, points: 80, harmlessSteps: 24,
      update(world, e) {
        e.x -= e.t < 20 ? 0.5 : 2.6;
        drift(e);
      }
    },

    // Flies in a formation, then the whole flight turns in on the ship's height.
    dart: {
      w: 30, h: 16, hp: 2, points: 200,
      update(world, e) {
        e.x -= 3.1;
        if (e.turnY === undefined && e.x < C.width * 0.66) {
          e.turnY = W().clamp((world.ship.y - e.y) / 90, -2.4, 2.4);
          if (e.leader) W().emit(world, 'telegraph', { x: e.x, y: e.y });
        }
        if (e.turnY !== undefined) {
          e.x -= 1.2;
          e.y = W().clamp(e.y + e.turnY, C.play.top + 10, C.play.bottom - 10);
        }
        if (e.leader && !e.fired && e.x < C.width * 0.5 && E().mayShoot(world, e)) {
          e.fired = true;
          W().aim(world, e.x - 14, e.y, 3.8);
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
      }
    },

    // A gun in the hull of a warship. Dashed lines warn, then a beam stands across the
    // whole field for a moment.
    cannon: {
      w: 40, h: 24, hp: 6, points: 600, sturdy: true,
      update(world, e) {
        e.x = e.worldX - world.scrollX;
        if (e.clock === undefined) e.clock = 0;
        if (e.x < C.width - 30) e.clock++;
        const t = e.clock % CANNON.cycle;
        e.charging = e.clock > 0 && t >= 60 && t < 60 + CANNON.warn;
        e.firing = t >= 60 + CANNON.warn && t < 60 + CANNON.warn + CANNON.fire;
        if (t === 60 && e.clock > 0) W().emit(world, 'beamCharge', { x: e.x, y: e.y });
        if (t === 60 + CANNON.warn) W().emit(world, 'beamFire', { x: e.x, y: e.y });
        if (e.firing && world.ship.alive && Math.abs(world.ship.x - e.x) < CANNON.half + C.ship.hitW / 2 &&
          (e.side > 0 ? world.ship.y < e.y : world.ship.y > e.y)) W().hurtShip(world, 'cannon');
      }
    },

    // Carries a shield: nothing near it can be hurt until it is gone.
    bulwark: {
      w: 46, h: 46, hp: 8, points: 900, sturdy: true,
      update(world, e) {
        e.x -= 1.15;
        e.y += W().clamp(world.ship.y - e.y, -0.5, 0.5);
        if (world.level) e.y = SL.level.freeY(world, e.x, e.y, e.h * 0.6);
      }
    },

    // One of the fleet's three transmitters: the bonus goal.
    transmitter: {
      w: 40, h: 76, hp: 16, points: TRANSMITTER_POINTS, sturdy: true,
      update(world, e) {
        e.x = e.worldX - world.scrollX;
        if (e.x < -e.w && !e.told) {
          e.told = true;
          W().emit(world, 'radio', { line: 'm3_tx_missed' });
        }
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        // Stays destroyed after a restart.
        world.rescued[e.key] = true;
        world.goals.transmitters = (world.goals.transmitters || 0) + 1;
        W().emit(world, 'rescue', { x: e.x, y: e.y, label: 'TRANSMITTER DOWN' });
        W().emit(world, 'radio', { line: 'm3_tx_down' });
      }
    },

    // The mid boss: a gunship lying broadside on. Its four ports open in turn, and only
    // an open port can be hurt.
    broadside: {
      w: 170, h: 380, hp: 120, points: 12000, sturdy: true, holds: true, title: 'THE BROADSIDE',
      tip: 'HIT THE PORT THAT IS OPEN - THE REST IS ARMOUR',
      aimPoints(e) { return e.open === undefined ? [] : [{ x: e.x - 80, y: e.y + PORTS.y[e.open] }]; },
      blocks(e, source) {
        if (!source || source.kind === 'bomb') return false;
        return e.open === undefined || source.y === undefined || Math.abs(source.y - e.y - PORTS.y[e.open]) > PORTS.half + 8;
      },
      update(world, e) {
        if (e.mode === undefined) e.mode = 'enter';
        if (e.mode === 'enter') {
          e.x -= 2.4;
          if (e.x <= C.width - 130) {
            e.mode = 'fight';
            e.t = 0;
          }
          return;
        }
        if (e.mode === 'leave' || e.t > 60 * 45) {
          e.mode = 'leave';
          e.open = undefined;
          e.x += 3;
          e.vx = 3;
          return;
        }
        e.y = MID + Math.sin(e.t / 160) * 60;
        const t = e.t % PORTS.turn;
        const port = PORTS.order[Math.floor(e.t / PORTS.turn) % PORTS.order.length];
        const y = e.y + PORTS.y[port];
        if (t === 1) W().emit(world, 'telegraph', { x: e.x - 90, y });
        e.opening = t < PORTS.opening ? port : undefined;
        e.open = t >= PORTS.opening ? port : undefined;
        if ((t === 70 || t === 110) && world.ship.alive) {
          for (let i = -1; i <= 1; i++) W().aim(world, e.x - 92, y, 3.3, i * 0.2);
          W().emit(world, 'enemyShot', { x: e.x, y });
        }
        // Between the ports, a row of straight shots with one gap to slip through.
        if (e.t % 450 === 300) W().emit(world, 'telegraph', { x: e.x - 90, y: e.y });
        if (e.t % 450 === 345) {
          const gap = Math.floor(world.rng() * 6);
          for (let i = 0; i < 9; i++) {
            if (i === gap || i === gap + 1) continue;
            W().addBullet(world, e.x - 92, e.y - 180 + i * 45, -2.6, 0);
          }
          W().emit(world, 'enemyShot', { x: e.x, y: e.y });
        }
      },
      onDeath(world, e, scoring) {
        if (!scoring) return;
        world.midDown = true;
        SL.items.drop(world, 'weapon', e.x - 110, e.y - 60);
        SL.items.drop(world, 'bomb', e.x - 110, e.y + 60);
        SL.items.drop(world, 'module', e.x - 140, e.y);
      }
    }
  });

  // Is this enemy inside the field of a shield bearer?
  E().shielded = (world, target) => target.type !== 'bulwark' &&
    world.enemies.some(e => e.type === 'bulwark' && !e.dead && Math.hypot(e.x - target.x, e.y - target.y) < FIELD);

  E().CANNON = CANNON;
  E().PORTS = PORTS;
  E().FIELD = FIELD;
})(globalThis.SL || (globalThis.SL = {}));

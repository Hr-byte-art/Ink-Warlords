import { getEnemyStat } from '../config/enemies';
import { addAdouHit } from './effects';
import { getPathLength } from './board';

export const tickEnemies = (state, layout, deltaMs) => {
  if (state.phase !== 'playing') return;

  const pathLength = getPathLength(layout, state.board.pathCells);
  const cellSize = layout.board.cellSize;

  Object.values(state.enemies).forEach((enemy) => {
    const stat = getEnemyStat(enemy.type);
    enemy.status = enemy.status || {};
    enemy.status.stunMs = Math.max(0, (enemy.status.stunMs || 0) - deltaMs);
    enemy.status.slowMs = Math.max(0, (enemy.status.slowMs || 0) - deltaMs);

    if (enemy.status.stunMs <= 0) {
      let currentSpeed = stat.speed;

      if (stat.trait && stat.trait.type === 'charge') {
        if (enemy.chargeRemaining === undefined) {
          enemy.chargeRemaining = pathLength * stat.trait.ratio;
        }
        if (enemy.chargeRemaining > 0) {
          currentSpeed = stat.speed * stat.trait.multiplier;
          enemy.chargeRemaining = Math.max(0, enemy.chargeRemaining - currentSpeed * pathLength * (deltaMs / 1000));
        }
      }

      if (enemy.status.slowMs > 0) {
        currentSpeed *= 0.5;
      }

      Object.values(state.enemies).forEach((other) => {
        if (other.id === enemy.id) return;
        const otherStat = getEnemyStat(other.type);
        if (otherStat.trait && otherStat.trait.type === 'aura') {
          const dist = Math.abs(other.distance - enemy.distance);
          if (dist <= otherStat.trait.radius * cellSize) {
            currentSpeed *= (1 + otherStat.trait.speedBoost);
          }
        }
      });

      enemy.distance += currentSpeed * pathLength * (deltaMs / 1000);
    }

    enemy.hitFlashMs = Math.max(0, enemy.hitFlashMs - deltaMs);

    if (enemy.distance >= pathLength) {
      state.adou.hp = Math.max(0, state.adou.hp - stat.damage);
      state.ui.lowHpPulseMs = 360;
      addAdouHit(state, {
        x: layout.adou.x + layout.adou.width / 2,
        y: layout.adou.y + layout.adou.height / 2,
      }, stat.damage);
      delete state.enemies[enemy.id];
    }
  });
};

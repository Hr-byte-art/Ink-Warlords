import { getEnemyStat } from '../config/enemies';
import { getItemConfig } from '../config/items';
import { getPathLength, getPointOnPath } from './board';
import { addBaoziFly, addFloatText, addItemBurst } from './effects';

const getSortedEnemies = (state) => Object.values(state.enemies)
  .sort((left, right) => right.distance - left.distance);

const damageEnemy = (state, enemy, damage, point, layout) => {
  if (!state.enemies[enemy.id]) return;

  const stat = getEnemyStat(enemy.type);
  let actualDamage = damage;
  if (stat.trait && stat.trait.type === 'armor') {
    actualDamage = Math.max(1, Math.floor(damage * (1 - stat.trait.reduction)));
  }

  enemy.hp -= actualDamage;
  enemy.hitFlashMs = 140;
  addFloatText(state, point, `-${actualDamage}`, 'skill');

  if (enemy.hp <= 0) {
    if (stat.trait && stat.trait.type === 'deathSlow') {
      Object.values(state.enemies).forEach((other) => {
        if (other.id !== enemy.id) {
          const dist = Math.abs(other.distance - enemy.distance);
          if (dist <= stat.trait.radius * layout.board.cellSize) {
            other.status = other.status || {};
            other.status.slowMs = Math.max(other.status.slowMs || 0, stat.trait.slowMs);
          }
        }
      });
    }

    state.baozi += stat.reward;
    addFloatText(state, point, `+${stat.reward} 包子`, 'reward');
    addBaoziFly(state, point, stat.reward);
    delete state.enemies[enemy.id];
  }
};

const runRetreat = (state, layout, item) => {
  const pathLength = getPathLength(layout, state.board.pathCells);
  const pushDistance = pathLength * item.pushBackRatio;
  const targets = getSortedEnemies(state).slice(0, item.maxTargets);

  targets.forEach((enemy) => {
    enemy.distance = Math.max(0, enemy.distance - pushDistance);
    enemy.hitFlashMs = 160;
    addFloatText(state, getPointOnPath(layout, state.board.pathCells, enemy.distance), '退', 'skill');
  });

  const point = targets[0]
    ? getPointOnPath(layout, state.board.pathCells, targets[0].distance)
    : getPointOnPath(layout, state.board.pathCells, pathLength * 0.82);

  addItemBurst(state, point, item.name, item.color);
  return targets.length > 0;
};

const runFire = (state, layout, item) => {
  const pathLength = getPathLength(layout, state.board.pathCells);
  const center = pathLength * item.centerRatio;
  const radius = pathLength * item.radiusRatio;
  const targets = getSortedEnemies(state)
    .filter((enemy) => Math.abs(enemy.distance - center) <= radius)
    .slice(0, item.maxTargets);

  const point = getPointOnPath(layout, state.board.pathCells, center);
  targets.forEach((enemy) => damageEnemy(state, enemy, item.damage, getPointOnPath(layout, state.board.pathCells, enemy.distance), layout));

  addItemBurst(state, point, item.name, item.color);
  return targets.length > 0;
};

export const useBattleItem = (state, layout, itemId) => {
  const item = getItemConfig(itemId);
  if (!item || state.phase !== 'playing') return { ok: false, reason: 'invalid' };
  if ((state.items[itemId] || 0) <= 0) return { ok: false, reason: 'empty' };

  const used = itemId === 'retreat'
    ? runRetreat(state, layout, item)
    : runFire(state, layout, item);

  if (!used) return { ok: false, reason: 'no-target' };

  state.items[itemId] -= 1;
  return { ok: true, item };
};
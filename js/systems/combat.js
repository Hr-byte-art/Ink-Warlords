import { parseCellKey } from '../config/board';
import { getEnemyStat } from '../config/enemies';
import { getUnitStat } from '../config/units';
import { getCellCenter, getEnemyPoint } from './board';
import { addBaoziFly, addFloatText } from './effects';
import { distributeKillExp } from './leveling';

const distance = (a, b) => {
  const dx = a.x - b.x;
  const dy = a.y - b.y;

  return Math.sqrt(dx * dx + dy * dy);
};

const getUnitPoint = (layout, unit) => {
  const grid = parseCellKey(unit.position.cellKey);

  return getCellCenter(layout, grid.row, grid.col);
};

const getEnemiesInRange = (state, layout, origin, rangePx) => Object.values(state.enemies)
  .map((enemy) => ({
    enemy,
    point: getEnemyPoint(layout, enemy, state.board.pathCells),
  }))
  .filter((item) => distance(origin, item.point) <= rangePx)
  .sort((a, b) => b.enemy.distance - a.enemy.distance);

const getSplashTargets = (enemies, target, radiusPx, maxTargets) => enemies
  .filter((item) => distance(item.point, target.point) <= radiusPx)
  .slice(0, maxTargets);

const getPierceTargets = (enemies, target, depthPx, maxTargets) => enemies
  .filter((item) => item.enemy.distance <= target.enemy.distance)
  .filter((item) => target.enemy.distance - item.enemy.distance <= depthPx)
  .slice(0, maxTargets);

const getAttackTargets = (state, layout, unit, stat) => {
  const origin = getUnitPoint(layout, unit);
  const rangePx = stat.range * layout.board.cellSize;
  const enemies = getEnemiesInRange(state, layout, origin, rangePx);
  const target = enemies[0];

  if (!target) return [];

  const attack = stat.attack || { mode: 'single' };

  if (attack.mode === 'cleave' || attack.mode === 'splash') {
    return getSplashTargets(
      enemies,
      target,
      (attack.splash || 0.6) * layout.board.cellSize,
      attack.maxTargets || 3
    );
  }

  if (attack.mode === 'pierce') {
    return getPierceTargets(
      enemies,
      target,
      (attack.pierce || 1.2) * layout.board.cellSize,
      attack.maxTargets || 3
    );
  }

  return [target];
};

const addHitEffect = (state, type, from, to, color, radius = 0) => {
  state.effects.push({
    id: `fx_${state.frame}_${state.effects.length}`,
    type,
    from,
    to,
    color,
    radius,
    life: 160,
    maxLife: 160,
  });
};

const damageEnemy = (state, enemy, damage, point, layout) => {
  if (!state.enemies[enemy.id]) return;

  const stat = getEnemyStat(enemy.type);
  let actualDamage = damage;
  if (stat.trait && stat.trait.type === 'armor') {
    actualDamage = Math.max(1, Math.floor(damage * (1 - stat.trait.reduction)));
  }

  enemy.hp -= actualDamage;
  enemy.hitFlashMs = 90;
  addFloatText(state, point, `-${actualDamage}`, 'damage');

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

    // 分配击杀经验给范围内的武将
    const expResults = distributeKillExp(state, layout, point, stat.reward);
    expResults.forEach((result) => {
      if (result.leveled) {
        addFloatText(state, point, `升级! Lv${result.newLevel}`, 'levelup');
      }
    });

    delete state.enemies[enemy.id];
  }
};

const getEffectType = (mode) => {
  if (mode === 'pierce') return 'pierceLine';
  if (mode === 'splash') return 'splashRing';
  if (mode === 'cleave') return 'cleaveArc';

  return 'hitLine';
};

export const tickCombat = (state, layout, deltaMs) => {
  if (state.phase !== 'playing') return;

  Object.values(state.units).forEach((unit) => {
    if (unit.position.type !== 'board') return;

    const stat = getUnitStat(unit.type);
    if (stat.combat === false) return;

    const attack = stat.attack || { mode: 'single' };
    unit.cooldown = Math.max(0, unit.cooldown - deltaMs);

    if (unit.cooldown > 0) return;

    const targets = getAttackTargets(state, layout, unit, stat);
    if (!targets.length) return;

    const origin = getUnitPoint(layout, unit);
    const effectType = getEffectType(attack.mode);
    const primary = targets[0];

    targets.forEach((item, index) => {
      const damage = index === 0 ? stat.atk : Math.ceil(stat.atk * 0.72);
      damageEnemy(state, item.enemy, damage, item.point, layout);
    });

    addHitEffect(
      state,
      effectType,
      origin,
      primary.point,
      stat.color,
      (attack.splash || attack.pierce || 0.5) * layout.board.cellSize
    );

    unit.cooldown = stat.interval;
  });
};

export const tickEffects = (state, deltaMs) => {
  state.effects.forEach((effect) => {
    effect.life -= deltaMs;
  });

  state.effects = state.effects.filter((effect) => effect.life > 0);
  state.ui.lowHpPulseMs = Math.max(0, (state.ui.lowHpPulseMs || 0) - deltaMs);
};
import { getEnemyStat } from '../config/enemies';
import { getSkillConfig } from '../config/skills';
import { getUnitStat } from '../config/units';
import { getCellCenter, getEnemyPoint } from './board';
import { addBaoziFly, addFloatText } from './effects';
import { playFeedback } from './audio';
import { parseCellKey } from '../config/board';

const distance = (a, b) => {
  const dx = a.x - b.x;
  const dy = a.y - b.y;

  return Math.sqrt(dx * dx + dy * dy);
};

const getUnitPoint = (layout, unit) => {
  const { row, col } = parseCellKey(unit.position.cellKey);

  return getCellCenter(layout, row, col);
};

const getEnemyItems = (state, layout) => Object.values(state.enemies)
  .map((enemy) => ({
    enemy,
    point: getEnemyPoint(layout, enemy, state.board.pathCells),
  }))
  .sort((a, b) => b.enemy.distance - a.enemy.distance);

const getTargetsInRange = (state, layout, origin, rangePx) => getEnemyItems(state, layout)
  .filter((item) => distance(origin, item.point) <= rangePx);

const damageEnemy = (state, enemy, damage, point, layout) => {
  if (!state.enemies[enemy.id]) return;

  const stat = getEnemyStat(enemy.type);
  let actualDamage = damage;
  if (stat.trait && stat.trait.type === 'armor') {
    actualDamage = Math.max(1, Math.floor(damage * (1 - stat.trait.reduction)));
  }

  enemy.hp -= actualDamage;
  enemy.hitFlashMs = 120;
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

const skillColorMap = {
  stunBurst: '#d8792e',
  arrowRain: '#4f6f9f',
  dragonPierce: '#d8a442',
  virtueAura: '#4f9a5f',
  chargeShock: '#a84535',
};

const addSkillEffect = (state, skill, from, to, radius) => {
  state.effects.push({
    id: `skill_${state.frame}_${state.effects.length}`,
    type: skill.effect,
    label: skill.name,
    from,
    to,
    color: skillColorMap[skill.effect] || '#d8a442',
    radius,
    life: 520,
    maxLife: 520,
  });
};

const applyEnemyStatus = (enemy, patch) => {
  enemy.status = enemy.status || {};
  Object.assign(enemy.status, patch);
};

const runEnemyDamageSkill = (state, layout, unit, skill, mode) => {
  const stat = getUnitStat(unit.type);
  const origin = getUnitPoint(layout, unit);
  const enemies = getTargetsInRange(state, layout, origin, skill.range * layout.board.cellSize);
  const primary = enemies[0];

  if (!primary) return false;

  let targets = [];

  if (mode === 'radius') {
    targets = enemies
      .filter((item) => distance(item.point, primary.point) <= skill.radius * layout.board.cellSize)
      .slice(0, skill.maxTargets);
  } else {
    targets = enemies
      .filter((item) => item.enemy.distance <= primary.enemy.distance)
      .filter((item) => primary.enemy.distance - item.enemy.distance <= skill.depth * layout.board.cellSize)
      .slice(0, skill.maxTargets);
  }

  targets.forEach((item) => damageEnemy(state, item.enemy, Math.ceil(stat.atk * skill.damageScale), item.point, layout));
  addSkillEffect(state, skill, origin, primary.point, (skill.radius || skill.depth || 1) * layout.board.cellSize);
  playFeedback(state, 'skill');

  return true;
};

const runStunSkill = (state, layout, unit, skill) => {
  const origin = getUnitPoint(layout, unit);
  const targets = getTargetsInRange(state, layout, origin, skill.range * layout.board.cellSize);

  if (!targets.length) return false;

  targets.forEach((item) => applyEnemyStatus(item.enemy, { stunMs: skill.stunMs }));
  addSkillEffect(state, skill, origin, origin, skill.range * layout.board.cellSize);
  playFeedback(state, 'skill');

  return true;
};

const runVirtueSkill = (state, layout, unit, skill) => {
  const origin = getUnitPoint(layout, unit);
  let affected = 0;

  Object.values(state.units).forEach((target) => {
    if (target.position.type !== 'board' || target.id === unit.id) return;

    const point = getUnitPoint(layout, target);
    const targetStat = getUnitStat(target.type);
    if (targetStat.combat === false) return;

    if (distance(origin, point) <= skill.range * layout.board.cellSize) {
      target.cooldown = Math.max(0, target.cooldown - skill.cooldownReduceMs);
      affected += 1;
    }
  });

  if (!affected) return false;

  addSkillEffect(state, skill, origin, origin, skill.range * layout.board.cellSize);
  playFeedback(state, 'skill');

  return true;
};

const runSkill = (state, layout, unit, skill) => {
  if (skill.effect === 'stunBurst') return runStunSkill(state, layout, unit, skill);
  if (skill.effect === 'arrowRain') return runEnemyDamageSkill(state, layout, unit, skill, 'radius');
  if (skill.effect === 'dragonPierce') return runEnemyDamageSkill(state, layout, unit, skill, 'line');
  if (skill.effect === 'chargeShock') return runEnemyDamageSkill(state, layout, unit, skill, 'line');
  if (skill.effect === 'virtueAura') return runVirtueSkill(state, layout, unit, skill);

  return false;
};

export const tickSkills = (state, layout, deltaMs) => {
  if (state.phase !== 'playing') return;

  Object.values(state.units).forEach((unit) => {
    if (unit.position.type !== 'board') return;

    const stat = getUnitStat(unit.type);
    if (stat.combat === false) return;

    const skill = getSkillConfig(stat.skillId);
    if (!skill) return;

    unit.skillCooldown = Math.max(0, (unit.skillCooldown || 0) - deltaMs);
    if (unit.skillCooldown > 0) return;

    if (runSkill(state, layout, unit, skill)) {
      unit.skillCooldown = skill.cooldown;
    }
  });
};
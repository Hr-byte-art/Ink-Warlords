import { getUnitStat } from '../config/units';
import { parseCellKey } from '../config/board';
import { getCellCenter } from './board';

// 士兵升级经验需求（5级）
export const soldierExpRequirements = [0, 10, 25, 50, 100];

// 武将升级经验需求（5级）
export const heroExpRequirements = [0, 15, 40, 80, 150];

// 武将每级属性成长倍率
export const heroLevelMultipliers = {
  atk: [1.0, 1.15, 1.30, 1.50, 1.75],
  hp: [1.0, 1.10, 1.20, 1.35, 1.50],
  range: [1.0, 1.05, 1.10, 1.15, 1.20],
};

// 姓名碎片提供的经验值
export const nameFragmentExp = 25;

/**
 * 获取单位当前等级
 */
export const getUnitLevel = (unit) => {
  return unit.level || 1;
};

/**
 * 获取单位当前经验
 */
export const getUnitExp = (unit) => {
  return unit.exp || 0;
};

/**
 * 判断是否为武将
 */
export const isHeroUnit = (unit) => {
  const stat = getUnitStat(unit.type);
  return stat && (stat.role === 'hero' || stat.role === 'pierceHero');
};

/**
 * 获取单位升级所需经验
 */
export const getExpToNextLevel = (unit) => {
  const level = getUnitLevel(unit);
  if (level >= 5) return Infinity;

  const requirements = isHeroUnit(unit) ? heroExpRequirements : soldierExpRequirements;
  return requirements[level] || Infinity;
};

/**
 * 获取单位当前等级进度百分比
 */
export const getExpProgress = (unit) => {
  const level = getUnitLevel(unit);
  if (level >= 5) return 1;

  const exp = getUnitExp(unit);
  const required = getExpToNextLevel(unit);
  return Math.min(1, exp / required);
};

/**
 * 为单位增加经验
 */
export const addExpToUnit = (unit, amount) => {
  const level = getUnitLevel(unit);
  if (level >= 5) return { leveled: false, newLevel: level };

  unit.exp = (unit.exp || 0) + amount;
  const required = getExpToNextLevel(unit);

  if (unit.exp >= required) {
    unit.exp -= required;
    unit.level = level + 1;

    // 应用属性成长
    applyLevelUpStats(unit);

    return { leveled: true, newLevel: unit.level };
  }

  return { leveled: false, newLevel: level };
};

/**
 * 应用升级后的属性成长
 */
const applyLevelUpStats = (unit) => {
  const baseStat = getUnitStat(unit.type);
  if (!baseStat) return;

  const level = getUnitLevel(unit);
  const multipliers = heroLevelMultipliers[level - 1];

  if (!multipliers) return;

  const hpRatio = unit.maxHp > 0 ? unit.hp / unit.maxHp : 1;
  const newMaxHp = Math.floor(baseStat.hp * multipliers.hp);

  unit.atk = Math.floor(baseStat.atk * multipliers.atk);
  unit.maxHp = newMaxHp;
  unit.hp = Math.max(1, Math.floor(newMaxHp * hpRatio));
  unit.range = baseStat.range * multipliers.range;
};

/**
 * 击杀敌人时分配经验给范围内的武将
 */
export const distributeKillExp = (state, layout, enemyPosition, enemyReward) => {
  const expPerKill = 1;
  const results = [];

  Object.values(state.units).forEach((unit) => {
    if (unit.position.type !== 'board') return;

    const unitStat = getUnitStat(unit.type);
    if (!unitStat || unitStat.combat === false) return;

    const grid = parseCellKey(unit.position.cellKey);
    const unitPoint = getCellCenter(layout, grid.row, grid.col);

    const dx = unitPoint.x - enemyPosition.x;
    const dy = unitPoint.y - enemyPosition.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const range = (unitStat.range || 1) * layout.board.cellSize;

    if (distance <= range) {
      const result = addExpToUnit(unit, expPerKill);
      results.push({
        unit,
        ...result,
      });
    }
  });

  return results;
};

/**
 * 使用姓名碎片给武将持续经验
 */
export const applyNameFragment = (state, unitId, fragmentChar) => {
  const unit = state.units[unitId];
  if (!unit || !isHeroUnit(unit)) return { success: false, reason: 'invalid' };

  const level = getUnitLevel(unit);
  if (level >= 5) return { success: false, reason: 'max_level' };

  const result = addExpToUnit(unit, nameFragmentExp);

  return {
    success: true,
    leveled: result.leveled,
    newLevel: result.newLevel,
  };
};

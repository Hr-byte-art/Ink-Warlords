import { summonCharTypes } from './heroes';
import { caps } from './difficulty';

export const baseRecruitCost = 10;
export const recruitCostIncrement = 2;
export const initialBaozi = 20;
export const recruitBatchSize = 5;
export const shovelChance = 0.15;
export const killBaoziReward = 1;

export const getRecruitCost = (recruitCount = 0) => Math.min(baseRecruitCost + recruitCount * recruitCostIncrement, caps.maxRecruitCost);

export const basicUnitTypes = ['刀', '弓', '骑', '枪', '兵'];

const recruitWeights = {
  basic: 12,
  summonChar: 3,
  shovel: 10,
};

export const recruitPool = basicUnitTypes
  .map((type) => ({ kind: 'unit', type, weight: recruitWeights.basic, group: 'basic' }))
  .concat(summonCharTypes.map((type) => ({ kind: 'unit', type, weight: recruitWeights.summonChar, group: 'summonChar' })))
  .concat([{ kind: 'shovel', type: '铲', weight: recruitWeights.shovel, group: 'tool' }]);

export const mergeChains = [
  ['刀', '盾', '重盾', '铁卫', '神盾'],
  ['弓', '弩', '强弩', '神射', '天弓'],
  ['骑', '骁骑', '铁骑', '龙骑', '神骑'],
  ['枪', '长矛', '龙胆枪', '霸王枪', '圣枪'],
  ['兵', '义兵', '精锐', '禁军', '天兵'],
];

export const mergeResultMap = mergeChains.reduce((result, chain) => {
  chain.forEach((type, index) => {
    if (chain[index + 1]) {
      result[type] = chain[index + 1];
    }
  });

  return result;
}, {});

const palette = {
  guard: '#6f5137',
  ranged: '#355f7a',
  cavalry: '#7d3f3a',
  pierce: '#446a46',
  support: '#826b2f',
  hero: '#8d2f2f',
  summon: '#9a6a24',
};

const createSummonCharStat = (type) => ({
  role: 'summonChar',
  hp: 1,
  atk: 0,
  range: 0,
  interval: 0,
  color: palette.summon,
  attack: { mode: 'none' },
  combat: false,
  tags: ['summon-char'],
  hint: `武将单字「${type}」需要相邻组名召唤`,
});

export const unitStats = {
  // 刀盾系（5级）
  刀: { role: 'guard', hp: 80, atk: 10, range: 1.15, interval: 720, color: palette.guard, attack: { mode: 'cleave', splash: 0.55, maxTargets: 2 } },
  盾: { role: 'guard', hp: 130, atk: 15, range: 1.2, interval: 720, color: palette.guard, attack: { mode: 'cleave', splash: 0.65, maxTargets: 3 } },
  重盾: { role: 'guard', hp: 210, atk: 22, range: 1.3, interval: 700, color: palette.guard, attack: { mode: 'cleave', splash: 0.75, maxTargets: 3 } },
  铁卫: { role: 'guard', hp: 320, atk: 32, range: 1.4, interval: 680, color: palette.guard, attack: { mode: 'cleave', splash: 0.85, maxTargets: 4 } },
  神盾: { role: 'guard', hp: 480, atk: 48, range: 1.5, interval: 660, color: palette.guard, attack: { mode: 'cleave', splash: 0.95, maxTargets: 5 } },
  张飞: { role: 'hero', hp: 360, atk: 40, range: 1.7, interval: 680, color: palette.hero, attack: { mode: 'cleave', splash: 1.05, maxTargets: 5 }, skillId: 'zhangfei_stun', tags: ['hero', 'taoyuan'] },

  // 弓弩系（5级）
  弓: { role: 'ranged', hp: 48, atk: 10, range: 3.2, interval: 900, color: palette.ranged, attack: { mode: 'single' } },
  弩: { role: 'ranged', hp: 70, atk: 17, range: 3.7, interval: 850, color: palette.ranged, attack: { mode: 'single' } },
  强弩: { role: 'ranged', hp: 96, atk: 28, range: 4.1, interval: 800, color: palette.ranged, attack: { mode: 'single' } },
  神射: { role: 'ranged', hp: 130, atk: 42, range: 4.6, interval: 750, color: palette.ranged, attack: { mode: 'single' } },
  天弓: { role: 'ranged', hp: 180, atk: 65, range: 5.2, interval: 700, color: palette.ranged, attack: { mode: 'splash', splash: 0.6, maxTargets: 2 } },
  黄忠: { role: 'hero', hp: 150, atk: 46, range: 5.2, interval: 760, color: palette.hero, attack: { mode: 'splash', splash: 0.9, maxTargets: 5 }, skillId: 'huangzhong_rain', tags: ['hero', 'wuhu'] },

  // 骑系（5级）
  骑: { role: 'cavalry', hp: 62, atk: 12, range: 2.3, interval: 700, color: palette.cavalry, attack: { mode: 'splash', splash: 0.65, maxTargets: 3 } },
  骁骑: { role: 'cavalry', hp: 96, atk: 19, range: 2.7, interval: 660, color: palette.cavalry, attack: { mode: 'splash', splash: 0.75, maxTargets: 4 } },
  铁骑: { role: 'cavalry', hp: 142, atk: 29, range: 3.1, interval: 620, color: palette.cavalry, attack: { mode: 'splash', splash: 0.9, maxTargets: 4 } },
  龙骑: { role: 'cavalry', hp: 200, atk: 42, range: 3.5, interval: 580, color: palette.cavalry, attack: { mode: 'splash', splash: 1.0, maxTargets: 5 } },
  神骑: { role: 'cavalry', hp: 280, atk: 62, range: 3.9, interval: 540, color: palette.cavalry, attack: { mode: 'splash', splash: 1.1, maxTargets: 6 } },
  马超: { role: 'hero', hp: 220, atk: 42, range: 3.5, interval: 560, color: palette.hero, attack: { mode: 'splash', splash: 1.05, maxTargets: 6 }, skillId: 'machao_charge', tags: ['hero', 'wuhu'] },

  // 枪系（5级）
  枪: { role: 'pierce', hp: 60, atk: 11, range: 2.2, interval: 720, color: palette.pierce, attack: { mode: 'pierce', pierce: 1.2, maxTargets: 2 } },
  长矛: { role: 'pierce', hp: 92, atk: 18, range: 2.6, interval: 680, color: palette.pierce, attack: { mode: 'pierce', pierce: 1.5, maxTargets: 3 } },
  龙胆枪: { role: 'pierce', hp: 138, atk: 28, range: 3.1, interval: 620, color: palette.pierce, attack: { mode: 'pierce', pierce: 1.9, maxTargets: 4 } },
  霸王枪: { role: 'pierce', hp: 195, atk: 40, range: 3.6, interval: 580, color: palette.pierce, attack: { mode: 'pierce', pierce: 2.3, maxTargets: 5 } },
  圣枪: { role: 'pierce', hp: 270, atk: 58, range: 4.1, interval: 540, color: palette.pierce, attack: { mode: 'pierce', pierce: 2.8, maxTargets: 6 } },
  赵云: { role: 'pierceHero', hp: 240, atk: 38, range: 4.8, interval: 520, color: palette.hero, attack: { mode: 'pierce', pierce: 2.6, maxTargets: 6 }, skillId: 'zhaoyun_dash', tags: ['hero', 'wuhu', 'protect-adou'] },

  // 兵系（5级）
  兵: { role: 'support', hp: 55, atk: 8, range: 1.8, interval: 780, color: palette.support, attack: { mode: 'single' } },
  义兵: { role: 'support', hp: 82, atk: 12, range: 2.0, interval: 740, color: palette.support, attack: { mode: 'single' } },
  精锐: { role: 'support', hp: 118, atk: 19, range: 2.3, interval: 700, color: palette.support, attack: { mode: 'single' } },
  禁军: { role: 'support', hp: 165, atk: 28, range: 2.6, interval: 660, color: palette.support, attack: { mode: 'single' } },
  天兵: { role: 'support', hp: 230, atk: 40, range: 2.9, interval: 620, color: palette.support, attack: { mode: 'single' } },
  刘备: { role: 'hero', hp: 170, atk: 25, range: 3.0, interval: 700, color: palette.hero, attack: { mode: 'single' }, skillId: 'liubei_virtue', tags: ['hero', 'taoyuan'] },
};

summonCharTypes.forEach((type) => {
  unitStats[type] = createSummonCharStat(type);
});

export const canMerge = (type) => Boolean(mergeResultMap[type]);
export const getMergeResult = (type) => mergeResultMap[type] || null;
export const getUnitStat = (type) => unitStats[type];
export const skillConfigs = {
  zhangfei_stun: {
    name: '震慑',
    cooldown: 3800,
    range: 1.8,
    stunMs: 900,
    effect: 'stunBurst',
  },
  huangzhong_rain: {
    name: '箭雨',
    cooldown: 3600,
    range: 4.8,
    radius: 1.2,
    damageScale: 0.85,
    maxTargets: 6,
    effect: 'arrowRain',
  },
  zhaoyun_dash: {
    name: '七进七出',
    cooldown: 4200,
    range: 4.8,
    depth: 3.2,
    damageScale: 1.05,
    maxTargets: 7,
    effect: 'dragonPierce',
  },
  liubei_virtue: {
    name: '仁德',
    cooldown: 4500,
    range: 2.8,
    cooldownReduceMs: 260,
    effect: 'virtueAura',
  },
  machao_charge: {
    name: '冲阵',
    cooldown: 3800,
    range: 3.4,
    depth: 2.2,
    damageScale: 0.95,
    maxTargets: 5,
    effect: 'chargeShock',
  },
};

export const getSkillConfig = (skillId) => skillConfigs[skillId] || null;
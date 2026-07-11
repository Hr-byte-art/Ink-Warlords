export const dailyBuffs = [
  {
    id: 'baozi_supply',
    name: '粮草先行',
    description: '本局开局额外获得 45 包子。',
    effects: {
      initialBaoziBonus: 45,
    },
  },
  {
    id: 'extra_shovel',
    name: '先开一地',
    description: '本局开局额外获得 1 把铲子。',
    effects: {
      startingTools: {
        shovel: 1,
      },
    },
  },
  {
    id: 'summon_focus',
    name: '名将将至',
    description: '本局征兵时武将单字权重提升。',
    effects: {
      recruitWeight: {
        summonCharMultiplier: 1.8,
      },
    },
  },
  {
    id: 'more_retreat',
    name: '留有后手',
    description: '本局额外获得 1 个退兵令。',
    effects: {
      items: {
        retreat: 1,
      },
    },
  },
  {
    id: 'fire_plan',
    name: '火攻预备',
    description: '本局额外获得 1 个火计。',
    effects: {
      items: {
        fire: 1,
      },
    },
  },
];

export const dailyOptionCount = 3;

export const getDailyBuff = (buffId) => dailyBuffs.find((buff) => buff.id === buffId) || null;
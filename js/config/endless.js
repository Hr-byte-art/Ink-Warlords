import { selectEndlessMap, getMapConfig } from './board';
import { calculateHpMultiplier, calculateEnemyCount, calculateSpawnDelay, getDifficultyTier } from './difficulty';

export const createEndlessConfig = (lastMapId = null) => {
  const selectedMap = selectEndlessMap(lastMapId);
  const mapConfig = getMapConfig(selectedMap.id);

  return {
    id: 'endless',
    name: '无尽模式',
    description: '挑战极限，看你能坚持多少波',
    difficulty: 0,
    targetDurationMs: 0,
    recommendedTips: ['合理分配资源', '优先合成高阶单位', '注意防守节奏'],
    initialBaozi: 20,
    adouHp: 15,
    board: {
      rows: mapConfig.rows,
      cols: mapConfig.cols,
      pathCells: mapConfig.pathCells.slice(),
      initialUnlocked: mapConfig.initialUnlocked.slice(),
    },
    waves: [],
    rewards: {
      coins: 0,
    },
    selectedMapId: selectedMap.id,
    selectedMapName: selectedMap.name,
  };
};

export const endlessConfig = createEndlessConfig();

const enemyTypes = ['scout', 'runner', 'raider', 'shield', 'brute', 'elite', 'boss'];

const waveNames = [
  '先锋试探', '散兵游勇', '铁骑突袭', '盾甲推进', '精锐压阵',
  '猛将冲锋', '大军压境', '死士突击', '铁壁合围', '终极考验',
];

const generateNormalWave = (waveIndex, enemyCount) => {
  const difficultyTier = Math.floor(waveIndex / 5);
  const availableTypes = enemyTypes.slice(0, Math.min(enemyTypes.length, 3 + difficultyTier));
  const spawns = [];

  for (let i = 0; i < enemyCount; i += 1) {
    let typeIndex;
    if (i === enemyCount - 1 && waveIndex > 0 && waveIndex % 5 === 4) {
      typeIndex = availableTypes.length - 1;
    } else {
      typeIndex = Math.floor(Math.random() * Math.min(availableTypes.length, 3 + Math.floor(i / 3)));
    }

    const type = availableTypes[Math.min(typeIndex, availableTypes.length - 1)];
    const hpMultiplier = calculateHpMultiplier(waveIndex, type, 'endless');
    const delay = calculateSpawnDelay(waveIndex, 'endless') + Math.random() * 300;

    spawns.push({ type, delay, hpMultiplier });
  }

  return spawns;
};

const generateCavalryRush = (waveIndex, enemyCount) => {
  const spawns = [];
  const hpMul = calculateHpMultiplier(waveIndex, 'scout', 'endless');
  const rushCount = Math.ceil(enemyCount * 0.7);
  for (let i = 0; i < rushCount; i += 1) {
    const type = i % 2 === 0 ? 'scout' : 'runner';
    spawns.push({ type, delay: 300 + Math.random() * 200, hpMultiplier: hpMul });
  }
  const archerCount = Math.ceil(enemyCount * 0.2);
  for (let i = 0; i < archerCount; i += 1) {
    spawns.push({ type: 'raider', delay: 500 + Math.random() * 200, hpMultiplier: calculateHpMultiplier(waveIndex, 'raider', 'endless') });
  }
  while (spawns.length < enemyCount) {
    spawns.push({ type: 'shield', delay: 700, hpMultiplier: calculateHpMultiplier(waveIndex, 'shield', 'endless') });
  }
  return spawns;
};

const generateEliteSquad = (waveIndex, enemyCount) => {
  const spawns = [];
  const types = [
    { type: 'raider', ratio: 0.4 },
    { type: 'elite', ratio: 0.3 },
    { type: 'runner', ratio: 0.3 },
  ];
  types.forEach(({ type, ratio }) => {
    const count = Math.round(enemyCount * ratio);
    for (let i = 0; i < count && spawns.length < enemyCount; i += 1) {
      spawns.push({
        type,
        delay: 500 + Math.random() * 300,
        hpMultiplier: calculateHpMultiplier(waveIndex, type, 'endless'),
      });
    }
  });
  return spawns;
};

const generateShieldWall = (waveIndex, enemyCount) => {
  const spawns = [];
  const shieldCount = Math.ceil(enemyCount * 0.5);
  for (let i = 0; i < shieldCount; i += 1) {
    spawns.push({ type: 'shield', delay: 600 + Math.random() * 200, hpMultiplier: calculateHpMultiplier(waveIndex, 'shield', 'endless') });
  }
  const heavyCount = Math.ceil(enemyCount * 0.3);
  for (let i = 0; i < heavyCount; i += 1) {
    spawns.push({ type: 'brute', delay: 900 + Math.random() * 200, hpMultiplier: calculateHpMultiplier(waveIndex, 'brute', 'endless') });
  }
  while (spawns.length < enemyCount) {
    spawns.push({ type: 'elite', delay: 700, hpMultiplier: calculateHpMultiplier(waveIndex, 'elite', 'endless') });
  }
  return spawns;
};

const generateBossAssault = (waveIndex, enemyCount) => {
  const spawns = [];
  const bossCount = waveIndex >= 20 ? 2 : 1;
  for (let i = 0; i < bossCount; i += 1) {
    const bossType = waveIndex >= 30 ? 'warlord' : 'boss';
    spawns.push({
      type: bossType,
      delay: 1200 + i * 800,
      hpMultiplier: calculateHpMultiplier(waveIndex, bossType, 'endless'),
    });
  }
  const escortTypes = ['scout', 'raider', 'shield', 'brute'];
  while (spawns.length < enemyCount) {
    const type = escortTypes[spawns.length % escortTypes.length];
    spawns.push({
      type,
      delay: 400 + Math.random() * 300,
      hpMultiplier: calculateHpMultiplier(waveIndex, type, 'endless'),
    });
  }
  return spawns;
};

const specialWaveTemplates = [
  {
    name: '主将亲征',
    trigger: (w) => w > 0 && w % 10 === 9,
    generate: generateBossAssault,
  },
  {
    name: '铁骑突袭',
    trigger: (w) => w > 0 && w % 8 === 3,
    generate: generateCavalryRush,
  },
  {
    name: '精锐尽出',
    trigger: (w) => w > 0 && w % 8 === 5,
    generate: generateEliteSquad,
  },
  {
    name: '盾墙推进',
    trigger: (w) => w > 0 && w % 8 === 7,
    generate: generateShieldWall,
  },
];

export const generateEndlessWave = (waveIndex) => {
  const enemyCount = calculateEnemyCount(waveIndex, 'endless');

  let template = null;
  for (const t of specialWaveTemplates) {
    if (t.trigger(waveIndex)) {
      template = t;
      break;
    }
  }

  let spawns;
  let waveName;

  if (template) {
    spawns = template.generate(waveIndex, enemyCount);
    waveName = template.name;
  } else {
    spawns = generateNormalWave(waveIndex, enemyCount);
    const nameIndex = waveIndex % waveNames.length;
    const tier = Math.floor(waveIndex / 10);
    waveName = tier > 0 ? `${waveNames[nameIndex]}·${tier + 1}` : waveNames[nameIndex];
  }

  return {
    name: waveName,
    spawns,
    difficulty: getDifficultyTier(waveIndex),
  };
};

export const createEndlessState = () => ({
  currentWave: 0,
  bestWave: 0,
  isEndless: true,
});

// 1v1模式波次生成（使用vs1难度缩放）
const generateVs1NormalWave = (waveIndex, enemyCount) => {
  const difficultyTier = Math.floor(waveIndex / 5);
  const availableTypes = enemyTypes.slice(0, Math.min(enemyTypes.length, 3 + difficultyTier));
  const spawns = [];

  for (let i = 0; i < enemyCount; i += 1) {
    let typeIndex;
    if (i === enemyCount - 1 && waveIndex > 0 && waveIndex % 5 === 4) {
      typeIndex = availableTypes.length - 1;
    } else {
      typeIndex = Math.floor(Math.random() * Math.min(availableTypes.length, 3 + Math.floor(i / 3)));
    }

    const type = availableTypes[Math.min(typeIndex, availableTypes.length - 1)];
    const hpMultiplier = calculateHpMultiplier(waveIndex, type, 'vs1');
    const delay = calculateSpawnDelay(waveIndex, 'vs1') + Math.random() * 300;

    spawns.push({ type, delay, hpMultiplier });
  }

  return spawns;
};

const generateVs1CavalryRush = (waveIndex, enemyCount) => {
  const spawns = [];
  const hpMul = calculateHpMultiplier(waveIndex, 'scout', 'vs1');
  const rushCount = Math.ceil(enemyCount * 0.7);
  for (let i = 0; i < rushCount; i += 1) {
    const type = i % 2 === 0 ? 'scout' : 'runner';
    spawns.push({ type, delay: 300 + Math.random() * 200, hpMultiplier: hpMul });
  }
  const archerCount = Math.ceil(enemyCount * 0.2);
  for (let i = 0; i < archerCount; i += 1) {
    spawns.push({ type: 'raider', delay: 500 + Math.random() * 200, hpMultiplier: calculateHpMultiplier(waveIndex, 'raider', 'vs1') });
  }
  while (spawns.length < enemyCount) {
    spawns.push({ type: 'shield', delay: 700, hpMultiplier: calculateHpMultiplier(waveIndex, 'shield', 'vs1') });
  }
  return spawns;
};

const generateVs1EliteSquad = (waveIndex, enemyCount) => {
  const spawns = [];
  const types = [
    { type: 'raider', ratio: 0.4 },
    { type: 'elite', ratio: 0.3 },
    { type: 'runner', ratio: 0.3 },
  ];
  types.forEach(({ type, ratio }) => {
    const count = Math.round(enemyCount * ratio);
    for (let i = 0; i < count && spawns.length < enemyCount; i += 1) {
      spawns.push({
        type,
        delay: 500 + Math.random() * 300,
        hpMultiplier: calculateHpMultiplier(waveIndex, type, 'vs1'),
      });
    }
  });
  return spawns;
};

const generateVs1ShieldWall = (waveIndex, enemyCount) => {
  const spawns = [];
  const shieldCount = Math.ceil(enemyCount * 0.5);
  for (let i = 0; i < shieldCount; i += 1) {
    spawns.push({ type: 'shield', delay: 600 + Math.random() * 200, hpMultiplier: calculateHpMultiplier(waveIndex, 'shield', 'vs1') });
  }
  const heavyCount = Math.ceil(enemyCount * 0.3);
  for (let i = 0; i < heavyCount; i += 1) {
    spawns.push({ type: 'brute', delay: 900 + Math.random() * 200, hpMultiplier: calculateHpMultiplier(waveIndex, 'brute', 'vs1') });
  }
  while (spawns.length < enemyCount) {
    spawns.push({ type: 'elite', delay: 700, hpMultiplier: calculateHpMultiplier(waveIndex, 'elite', 'vs1') });
  }
  return spawns;
};

const generateVs1BossAssault = (waveIndex, enemyCount) => {
  const spawns = [];
  const bossCount = waveIndex >= 20 ? 2 : 1;
  for (let i = 0; i < bossCount; i += 1) {
    const bossType = waveIndex >= 30 ? 'warlord' : 'boss';
    spawns.push({
      type: bossType,
      delay: 1200 + i * 800,
      hpMultiplier: calculateHpMultiplier(waveIndex, bossType, 'vs1'),
    });
  }
  const escortTypes = ['scout', 'raider', 'shield', 'brute'];
  while (spawns.length < enemyCount) {
    const type = escortTypes[spawns.length % escortTypes.length];
    spawns.push({
      type,
      delay: 400 + Math.random() * 300,
      hpMultiplier: calculateHpMultiplier(waveIndex, type, 'vs1'),
    });
  }
  return spawns;
};

const vs1SpecialWaveTemplates = [
  {
    name: '主将亲征',
    trigger: (w) => w > 0 && w % 10 === 9,
    generate: generateVs1BossAssault,
  },
  {
    name: '铁骑突袭',
    trigger: (w) => w > 0 && w % 8 === 3,
    generate: generateVs1CavalryRush,
  },
  {
    name: '精锐尽出',
    trigger: (w) => w > 0 && w % 8 === 5,
    generate: generateVs1EliteSquad,
  },
  {
    name: '盾墙推进',
    trigger: (w) => w > 0 && w % 8 === 7,
    generate: generateVs1ShieldWall,
  },
];

export const generateVs1Wave = (waveIndex) => {
  const enemyCount = calculateEnemyCount(waveIndex, 'vs1');

  let template = null;
  for (const t of vs1SpecialWaveTemplates) {
    if (t.trigger(waveIndex)) {
      template = t;
      break;
    }
  }

  let spawns;
  let waveName;

  if (template) {
    spawns = template.generate(waveIndex, enemyCount);
    waveName = template.name;
  } else {
    spawns = generateVs1NormalWave(waveIndex, enemyCount);
    const nameIndex = waveIndex % waveNames.length;
    const tier = Math.floor(waveIndex / 10);
    waveName = tier > 0 ? `${waveNames[nameIndex]}·${tier + 1}` : waveNames[nameIndex];
  }

  return {
    name: waveName,
    spawns,
    difficulty: getDifficultyTier(waveIndex),
  };
};

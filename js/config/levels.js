import { boardConfig } from './board';
import { waves as defaultWaves } from './waves';

const levelOneWaves = defaultWaves;

const levelTwoWaves = [
  {
    name: '侧路摸营',
    spawns: [
      { type: 'scout', delay: 520 },
      { type: 'scout', delay: 760 },
      { type: 'scout', delay: 820 },
      { type: 'raider', delay: 1100 },
      { type: 'scout', delay: 780 },
    ],
  },
  {
    name: '轻骑扰阵',
    spawns: [
      { type: 'raider', delay: 640 },
      { type: 'scout', delay: 620 },
      { type: 'raider', delay: 820 },
      { type: 'scout', delay: 620 },
      { type: 'raider', delay: 900 },
      { type: 'scout', delay: 700 },
    ],
  },
  {
    name: '折线冲锋',
    spawns: [
      { type: 'raider', delay: 560 },
      { type: 'raider', delay: 620 },
      { type: 'scout', delay: 520 },
      { type: 'brute', delay: 1100 },
      { type: 'raider', delay: 680 },
      { type: 'brute', delay: 1180 },
      { type: 'scout', delay: 560 },
    ],
  },
  {
    name: '盾甲压进',
    spawns: [
      { type: 'brute', delay: 760 },
      { type: 'brute', delay: 920 },
      { type: 'raider', delay: 560 },
      { type: 'raider', delay: 560 },
      { type: 'brute', delay: 1040 },
      { type: 'scout', delay: 480 },
      { type: 'raider', delay: 620 },
      { type: 'brute', delay: 1120 },
    ],
  },
  {
    name: '偏师主将',
    spawns: [
      { type: 'raider', delay: 460 },
      { type: 'brute', delay: 760 },
      { type: 'raider', delay: 520 },
      { type: 'scout', delay: 420 },
      { type: 'brute', delay: 820 },
      { type: 'raider', delay: 520 },
      { type: 'boss', delay: 1300 },
      { type: 'brute', delay: 820 },
      { type: 'raider', delay: 540 },
    ],
  },
];

const levelThreeWaves = [
  {
    name: '长蛇探路',
    spawns: [
      { type: 'scout', delay: 500 },
      { type: 'scout', delay: 680 },
      { type: 'scout', delay: 720 },
      { type: 'scout', delay: 760 },
      { type: 'raider', delay: 980 },
      { type: 'scout', delay: 700 },
    ],
  },
  {
    name: '连番试压',
    spawns: [
      { type: 'scout', delay: 480 },
      { type: 'raider', delay: 620 },
      { type: 'scout', delay: 520 },
      { type: 'raider', delay: 680 },
      { type: 'raider', delay: 720 },
      { type: 'brute', delay: 1120 },
      { type: 'scout', delay: 520 },
    ],
  },
  {
    name: '中路破阵',
    spawns: [
      { type: 'raider', delay: 520 },
      { type: 'brute', delay: 820 },
      { type: 'raider', delay: 560 },
      { type: 'brute', delay: 900 },
      { type: 'scout', delay: 440 },
      { type: 'raider', delay: 560 },
      { type: 'brute', delay: 980 },
      { type: 'scout', delay: 480 },
    ],
  },
  {
    name: '重甲长龙',
    spawns: [
      { type: 'brute', delay: 700 },
      { type: 'raider', delay: 480 },
      { type: 'brute', delay: 760 },
      { type: 'raider', delay: 520 },
      { type: 'brute', delay: 820 },
      { type: 'scout', delay: 380 },
      { type: 'brute', delay: 900 },
      { type: 'raider', delay: 520 },
      { type: 'brute', delay: 980 },
    ],
  },
  {
    name: '主力决战',
    spawns: [
      { type: 'raider', delay: 420 },
      { type: 'brute', delay: 680 },
      { type: 'raider', delay: 460 },
      { type: 'brute', delay: 740 },
      { type: 'scout', delay: 360 },
      { type: 'boss', delay: 1160 },
      { type: 'raider', delay: 440 },
      { type: 'brute', delay: 760 },
      { type: 'boss', delay: 1320 },
    ],
  },
];

const levelFourWaves = [
  {
    name: '疾行试探',
    spawns: [
      { type: 'runner', delay: 420 },
      { type: 'runner', delay: 520 },
      { type: 'scout', delay: 660 },
      { type: 'runner', delay: 480 },
      { type: 'raider', delay: 880 },
      { type: 'runner', delay: 500 },
    ],
  },
  {
    name: '快慢错步',
    spawns: [
      { type: 'runner', delay: 380 },
      { type: 'raider', delay: 660 },
      { type: 'runner', delay: 420 },
      { type: 'runner', delay: 430 },
      { type: 'brute', delay: 1080 },
      { type: 'runner', delay: 420 },
      { type: 'raider', delay: 620 },
    ],
  },
  {
    name: '斥候穿线',
    spawns: [
      { type: 'runner', delay: 340 },
      { type: 'runner', delay: 360 },
      { type: 'runner', delay: 380 },
      { type: 'raider', delay: 640 },
      { type: 'runner', delay: 360 },
      { type: 'raider', delay: 660 },
      { type: 'brute', delay: 1100 },
    ],
  },
  {
    name: '急袭两段',
    spawns: [
      { type: 'raider', delay: 520 },
      { type: 'runner', delay: 300 },
      { type: 'runner', delay: 320 },
      { type: 'brute', delay: 820 },
      { type: 'runner', delay: 320 },
      { type: 'runner', delay: 340 },
      { type: 'raider', delay: 560 },
      { type: 'brute', delay: 960 },
    ],
  },
  {
    name: '疾风先锋',
    spawns: [
      { type: 'runner', delay: 300 },
      { type: 'raider', delay: 460 },
      { type: 'runner', delay: 300 },
      { type: 'brute', delay: 760 },
      { type: 'runner', delay: 300 },
      { type: 'boss', delay: 1180 },
      { type: 'runner', delay: 340 },
      { type: 'raider', delay: 520 },
    ],
  },
];

const levelFiveWaves = [
  {
    name: '盾阵压境',
    spawns: [
      { type: 'shield', delay: 860 },
      { type: 'raider', delay: 560 },
      { type: 'shield', delay: 980 },
      { type: 'scout', delay: 560 },
      { type: 'shield', delay: 1080 },
    ],
  },
  {
    name: '厚甲拖线',
    spawns: [
      { type: 'shield', delay: 760 },
      { type: 'brute', delay: 820 },
      { type: 'raider', delay: 520 },
      { type: 'shield', delay: 880 },
      { type: 'brute', delay: 900 },
      { type: 'runner', delay: 420 },
    ],
  },
  {
    name: '盾后急袭',
    spawns: [
      { type: 'shield', delay: 720 },
      { type: 'runner', delay: 360 },
      { type: 'runner', delay: 360 },
      { type: 'shield', delay: 900 },
      { type: 'raider', delay: 540 },
      { type: 'brute', delay: 860 },
      { type: 'runner', delay: 420 },
    ],
  },
  {
    name: '重盾连营',
    spawns: [
      { type: 'shield', delay: 680 },
      { type: 'shield', delay: 760 },
      { type: 'brute', delay: 760 },
      { type: 'raider', delay: 500 },
      { type: 'shield', delay: 860 },
      { type: 'shield', delay: 900 },
      { type: 'runner', delay: 380 },
    ],
  },
  {
    name: '铁壁先锋',
    spawns: [
      { type: 'shield', delay: 620 },
      { type: 'brute', delay: 680 },
      { type: 'shield', delay: 720 },
      { type: 'raider', delay: 460 },
      { type: 'boss', delay: 1180 },
      { type: 'shield', delay: 760 },
      { type: 'brute', delay: 760 },
    ],
  },
];

const levelSixWaves = [
  {
    name: '混编前锋',
    spawns: [
      { type: 'runner', delay: 360 },
      { type: 'raider', delay: 520 },
      { type: 'shield', delay: 860 },
      { type: 'runner', delay: 360 },
      { type: 'brute', delay: 760 },
      { type: 'raider', delay: 520 },
    ],
  },
  {
    name: '快兵绕盾',
    spawns: [
      { type: 'shield', delay: 680 },
      { type: 'runner', delay: 280 },
      { type: 'runner', delay: 300 },
      { type: 'raider', delay: 520 },
      { type: 'shield', delay: 760 },
      { type: 'brute', delay: 820 },
      { type: 'runner', delay: 360 },
    ],
  },
  {
    name: '精锐压阵',
    spawns: [
      { type: 'elite', delay: 820 },
      { type: 'runner', delay: 320 },
      { type: 'raider', delay: 520 },
      { type: 'shield', delay: 760 },
      { type: 'elite', delay: 920 },
      { type: 'runner', delay: 340 },
      { type: 'brute', delay: 780 },
    ],
  },
  {
    name: '两翼急进',
    spawns: [
      { type: 'runner', delay: 280 },
      { type: 'runner', delay: 280 },
      { type: 'elite', delay: 780 },
      { type: 'shield', delay: 720 },
      { type: 'raider', delay: 460 },
      { type: 'runner', delay: 300 },
      { type: 'brute', delay: 720 },
      { type: 'elite', delay: 880 },
    ],
  },
  {
    name: '混阵先锋将',
    spawns: [
      { type: 'shield', delay: 580 },
      { type: 'runner', delay: 280 },
      { type: 'elite', delay: 720 },
      { type: 'raider', delay: 420 },
      { type: 'boss', delay: 1080 },
      { type: 'runner', delay: 300 },
      { type: 'shield', delay: 680 },
      { type: 'elite', delay: 820 },
    ],
  },
];

const levelSevenWaves = [
  {
    name: '窄口试压',
    spawns: [
      { type: 'raider', delay: 480 },
      { type: 'runner', delay: 320 },
      { type: 'shield', delay: 760 },
      { type: 'raider', delay: 480 },
      { type: 'elite', delay: 840 },
      { type: 'runner', delay: 320 },
    ],
  },
  {
    name: '分段重压',
    spawns: [
      { type: 'shield', delay: 640 },
      { type: 'shield', delay: 700 },
      { type: 'runner', delay: 300 },
      { type: 'brute', delay: 700 },
      { type: 'elite', delay: 820 },
      { type: 'raider', delay: 420 },
      { type: 'runner', delay: 320 },
    ],
  },
  {
    name: '开地考验',
    spawns: [
      { type: 'runner', delay: 280 },
      { type: 'shield', delay: 640 },
      { type: 'elite', delay: 760 },
      { type: 'runner', delay: 280 },
      { type: 'brute', delay: 680 },
      { type: 'shield', delay: 720 },
      { type: 'elite', delay: 820 },
      { type: 'runner', delay: 320 },
    ],
  },
  {
    name: '厚甲轮替',
    spawns: [
      { type: 'shield', delay: 560 },
      { type: 'elite', delay: 680 },
      { type: 'shield', delay: 620 },
      { type: 'brute', delay: 680 },
      { type: 'runner', delay: 260 },
      { type: 'runner', delay: 280 },
      { type: 'elite', delay: 760 },
      { type: 'shield', delay: 720 },
    ],
  },
  {
    name: '窄路决战',
    spawns: [
      { type: 'elite', delay: 560 },
      { type: 'runner', delay: 260 },
      { type: 'shield', delay: 620 },
      { type: 'boss', delay: 980 },
      { type: 'raider', delay: 380 },
      { type: 'shield', delay: 620 },
      { type: 'elite', delay: 720 },
      { type: 'boss', delay: 1120 },
    ],
  },
];

const levelEightWaves = [
  {
    name: '双将前奏',
    spawns: [
      { type: 'elite', delay: 680 },
      { type: 'raider', delay: 420 },
      { type: 'runner', delay: 280 },
      { type: 'shield', delay: 660 },
      { type: 'boss', delay: 1080 },
      { type: 'runner', delay: 300 },
    ],
  },
  {
    name: '急盾夹击',
    spawns: [
      { type: 'runner', delay: 260 },
      { type: 'shield', delay: 560 },
      { type: 'runner', delay: 260 },
      { type: 'elite', delay: 680 },
      { type: 'shield', delay: 620 },
      { type: 'brute', delay: 620 },
      { type: 'boss', delay: 1040 },
    ],
  },
  {
    name: '先锋连到',
    spawns: [
      { type: 'boss', delay: 720 },
      { type: 'runner', delay: 260 },
      { type: 'shield', delay: 560 },
      { type: 'elite', delay: 660 },
      { type: 'boss', delay: 980 },
      { type: 'raider', delay: 360 },
      { type: 'runner', delay: 280 },
    ],
  },
  {
    name: '中军厚压',
    spawns: [
      { type: 'shield', delay: 520 },
      { type: 'elite', delay: 600 },
      { type: 'boss', delay: 920 },
      { type: 'runner', delay: 260 },
      { type: 'shield', delay: 560 },
      { type: 'boss', delay: 980 },
      { type: 'elite', delay: 680 },
      { type: 'runner', delay: 280 },
    ],
  },
  {
    name: '双先锋压线',
    spawns: [
      { type: 'boss', delay: 660 },
      { type: 'shield', delay: 520 },
      { type: 'runner', delay: 240 },
      { type: 'elite', delay: 600 },
      { type: 'boss', delay: 860 },
      { type: 'boss', delay: 980 },
      { type: 'shield', delay: 600 },
      { type: 'elite', delay: 700 },
    ],
  },
];

const levelNineWaves = [
  {
    name: '高压试阵',
    spawns: [
      { type: 'runner', delay: 240 },
      { type: 'elite', delay: 560 },
      { type: 'shield', delay: 560 },
      { type: 'runner', delay: 240 },
      { type: 'boss', delay: 860 },
      { type: 'brute', delay: 560 },
      { type: 'elite', delay: 640 },
    ],
  },
  {
    name: '两路错觉',
    spawns: [
      { type: 'runner', delay: 220 },
      { type: 'runner', delay: 240 },
      { type: 'shield', delay: 500 },
      { type: 'boss', delay: 820 },
      { type: 'elite', delay: 560 },
      { type: 'runner', delay: 240 },
      { type: 'shield', delay: 540 },
      { type: 'boss', delay: 900 },
    ],
  },
  {
    name: '精锐成列',
    spawns: [
      { type: 'elite', delay: 500 },
      { type: 'elite', delay: 540 },
      { type: 'shield', delay: 540 },
      { type: 'runner', delay: 220 },
      { type: 'boss', delay: 820 },
      { type: 'elite', delay: 560 },
      { type: 'shield', delay: 600 },
      { type: 'runner', delay: 240 },
    ],
  },
  {
    name: '破阵连潮',
    spawns: [
      { type: 'boss', delay: 620 },
      { type: 'runner', delay: 220 },
      { type: 'shield', delay: 480 },
      { type: 'elite', delay: 520 },
      { type: 'boss', delay: 760 },
      { type: 'runner', delay: 220 },
      { type: 'shield', delay: 520 },
      { type: 'elite', delay: 560 },
      { type: 'boss', delay: 900 },
    ],
  },
  {
    name: '决战前夜',
    spawns: [
      { type: 'warlord', delay: 980 },
      { type: 'runner', delay: 220 },
      { type: 'shield', delay: 480 },
      { type: 'boss', delay: 720 },
      { type: 'elite', delay: 520 },
      { type: 'runner', delay: 220 },
      { type: 'boss', delay: 820 },
      { type: 'shield', delay: 540 },
    ],
  },
];

const levelTenWaves = [
  {
    name: '终局开阵',
    spawns: [
      { type: 'elite', delay: 460 },
      { type: 'shield', delay: 480 },
      { type: 'runner', delay: 200 },
      { type: 'boss', delay: 680 },
      { type: 'elite', delay: 500 },
      { type: 'runner', delay: 220 },
      { type: 'shield', delay: 520 },
    ],
  },
  {
    name: '督军试压',
    spawns: [
      { type: 'warlord', delay: 860 },
      { type: 'runner', delay: 200 },
      { type: 'runner', delay: 220 },
      { type: 'shield', delay: 460 },
      { type: 'elite', delay: 500 },
      { type: 'boss', delay: 720 },
      { type: 'shield', delay: 520 },
    ],
  },
  {
    name: '四面旗鼓',
    spawns: [
      { type: 'runner', delay: 200 },
      { type: 'shield', delay: 440 },
      { type: 'boss', delay: 640 },
      { type: 'elite', delay: 460 },
      { type: 'runner', delay: 200 },
      { type: 'warlord', delay: 900 },
      { type: 'boss', delay: 760 },
      { type: 'elite', delay: 520 },
    ],
  },
  {
    name: '压城总攻',
    spawns: [
      { type: 'boss', delay: 560 },
      { type: 'shield', delay: 420 },
      { type: 'elite', delay: 440 },
      { type: 'runner', delay: 180 },
      { type: 'warlord', delay: 820 },
      { type: 'boss', delay: 660 },
      { type: 'shield', delay: 480 },
      { type: 'elite', delay: 500 },
      { type: 'runner', delay: 200 },
    ],
  },
  {
    name: '魏军大督',
    spawns: [
      { type: 'warlord', delay: 720 },
      { type: 'boss', delay: 560 },
      { type: 'runner', delay: 180 },
      { type: 'shield', delay: 420 },
      { type: 'elite', delay: 440 },
      { type: 'warlord', delay: 860 },
      { type: 'boss', delay: 620 },
      { type: 'shield', delay: 480 },
      { type: 'elite', delay: 520 },
      { type: 'warlord', delay: 980 },
    ],
  },
];

export const levels = [
  {
    id: 'level_1',
    name: '黄巾试探',
    description: '标准折线路线，适合熟悉征兵、合成和开地节奏。',
    difficulty: 1,
    targetDurationMs: 180000,
    recommendedTips: ['先把路口周围站满', '同字优先合成到二阶'],
    initialBaozi: 20,
    adouHp: 12,
    board: {
      rows: boardConfig.rows,
      cols: boardConfig.cols,
      pathCells: boardConfig.pathCells.slice(),
      initialUnlocked: boardConfig.initialUnlocked.slice(),
    },
    waves: levelOneWaves,
    rewards: {
      coins: 100,
    },
  },
  {
    id: 'level_2',
    name: '侧路疑兵',
    description: '路线从右侧切入，部署空间更分散，需要更早开地。',
    difficulty: 2,
    targetDurationMs: 195000,
    recommendedTips: ['优先打开中段部署格', '弓和枪适合覆盖长折线'],
    initialBaozi: 20,
    adouHp: 11,
    board: {
      rows: 5,
      cols: 8,
      pathCells: ['0-7', '0-6', '0-5', '0-4', '1-4', '2-4', '2-3', '2-2', '3-2', '4-2', '4-1', '4-0'],
      initialUnlocked: ['0-0', '0-1', '0-2', '0-3', '1-0', '1-1', '1-5', '1-7', '2-0', '2-5', '2-7', '3-0', '3-1', '3-3', '3-5', '3-7', '4-3', '4-4', '4-5', '4-7'],
    },
    waves: levelTwoWaves,
    rewards: {
      coins: 130,
    },
  },
  {
    id: 'level_3',
    name: '长坂守线',
    description: '更长蛇形路线和更高压力，考验武将技能与贯穿火力。',
    difficulty: 3,
    targetDurationMs: 210000,
    recommendedTips: ['贯穿单位放在长直线路口', '武将技能能处理密集波次'],
    initialBaozi: 20,
    adouHp: 10,
    board: {
      rows: 5,
      cols: 8,
      pathCells: ['0-0', '1-0', '1-1', '1-2', '2-2', '3-2', '3-3', '3-4', '4-4', '4-5', '4-6', '4-7'],
      initialUnlocked: ['0-1', '0-2', '0-3', '0-5', '0-7', '1-3', '1-4', '1-5', '1-7', '2-0', '2-1', '2-3', '2-5', '2-7', '3-0', '3-1', '3-5', '3-7', '4-0', '4-1', '4-2', '4-3'],
    },
    waves: levelThreeWaves,
    rewards: {
      coins: 160,
    },
  },
  {
    id: 'level_4',
    name: '疾行穿营',
    description: '高速斥候开始登场，前期漏怪风险明显提高。',
    difficulty: 4,
    targetDurationMs: 225000,
    recommendedTips: ['路口先补低阶火力', '不要过早把包子全花在开地上'],
    initialBaozi: 20,
    adouHp: 10,
    board: {
      rows: 5,
      cols: 8,
      pathCells: ['0-2', '1-2', '1-1', '2-1', '3-1', '3-2', '3-3', '4-3', '4-4', '4-5', '4-6', '4-7'],
      initialUnlocked: ['0-0', '0-1', '0-3', '0-4', '0-5', '0-7', '1-0', '1-3', '1-5', '1-7', '2-0', '2-2', '2-3', '2-5', '2-7', '3-0', '3-4', '3-5', '3-7', '4-0', '4-1', '4-2'],
    },
    waves: levelFourWaves,
    rewards: {
      coins: 190,
    },
  },
  {
    id: 'level_5',
    name: '铁盾缓进',
    description: '盾卒血厚移速慢，容易拖住火力，让后续敌军叠成一团。',
    difficulty: 5,
    targetDurationMs: 240000,
    recommendedTips: ['刀骑适合处理堆叠敌人', '中段开地比边角更值'],
    initialBaozi: 20,
    adouHp: 10,
    board: {
      rows: 5,
      cols: 8,
      pathCells: ['0-1', '0-2', '0-3', '1-3', '2-3', '2-2', '2-1', '3-1', '4-1', '4-2', '4-3', '4-4'],
      initialUnlocked: ['0-0', '0-4', '0-5', '0-7', '1-0', '1-1', '1-2', '1-4', '1-6', '1-7', '2-0', '2-4', '2-5', '2-7', '3-0', '3-2', '3-3', '3-5', '3-7', '4-0', '4-5', '4-6', '4-7'],
    },
    waves: levelFiveWaves,
    rewards: {
      coins: 220,
    },
  },
  {
    id: 'level_6',
    name: '快慢混阵',
    description: '疾行斥候、盾卒和精锐混编，要求前后段都有稳定输出。',
    difficulty: 6,
    targetDurationMs: 255000,
    recommendedTips: ['前段拦快兵，后段放高阶收割', '枪系在直线段收益很高'],
    initialBaozi: 20,
    adouHp: 9,
    board: {
      rows: 5,
      cols: 8,
      pathCells: ['0-7', '1-7', '1-6', '1-5', '2-5', '2-4', '3-4', '3-3', '4-3', '4-2', '4-1', '4-0'],
      initialUnlocked: ['0-2', '0-3', '0-4', '0-5', '0-6', '1-0', '1-1', '1-2', '1-3', '1-4', '2-0', '2-1', '2-2', '2-3', '2-6', '2-7', '3-0', '3-1', '3-2', '3-5', '4-4', '4-5', '4-6'],
    },
    waves: levelSixWaves,
    rewards: {
      coins: 250,
    },
  },
  {
    id: 'level_7',
    name: '窄路开地',
    description: '初始可部署格更紧，必须用铲子打开关键火力点。',
    difficulty: 7,
    targetDurationMs: 270000,
    recommendedTips: ['铲子优先开中路两侧', '不要让候选区长期占满'],
    initialBaozi: 20,
    adouHp: 9,
    board: {
      rows: 5,
      cols: 8,
      pathCells: ['0-0', '0-1', '1-1', '2-1', '2-2', '2-3', '3-3', '4-3', '4-4', '4-5', '4-6', '4-7'],
      initialUnlocked: ['0-3', '0-4', '0-5', '0-7', '1-0', '1-2', '1-3', '1-4', '1-6', '1-7', '2-0', '2-4', '2-5', '2-6', '2-7', '3-0', '3-1', '3-2', '3-4', '3-5', '3-6', '3-7', '4-0', '4-1', '4-2'],
    },
    waves: levelSevenWaves,
    rewards: {
      coins: 280,
    },
  },
  {
    id: 'level_8',
    name: '双先锋压线',
    description: '多名先锋将连续出现，考验武将技能和持续火力。',
    difficulty: 8,
    targetDurationMs: 285000,
    recommendedTips: ['保留后段兜底火力', '技能冷却条亮起时通常就是爆发窗口'],
    initialBaozi: 20,
    adouHp: 8,
    board: {
      rows: 5,
      cols: 8,
      pathCells: ['0-3', '0-2', '1-2', '1-3', '1-4', '2-4', '3-4', '3-3', '4-3', '4-2', '4-1', '4-0'],
      initialUnlocked: ['0-0', '0-1', '0-4', '0-5', '0-7', '1-0', '1-1', '1-5', '1-7', '2-0', '2-1', '2-2', '2-3', '2-5', '2-7', '3-0', '3-1', '3-2', '3-5', '3-7', '4-4', '4-5', '4-6', '4-7'],
    },
    waves: levelEightWaves,
    rewards: {
      coins: 320,
    },
  },
  {
    id: 'level_9',
    name: '高压混编',
    description: '快兵、厚甲、精锐和先锋同时施压，容错明显降低。',
    difficulty: 9,
    targetDurationMs: 300000,
    recommendedTips: ['优先合成能覆盖路径中段的单位', '最后两波需要至少一个武将成型'],
    initialBaozi: 20,
    adouHp: 8,
    board: {
      rows: 5,
      cols: 8,
      pathCells: ['0-7', '1-7', '2-7', '2-6', '2-5', '2-4', '3-4', '4-4', '4-3', '4-2', '4-1', '4-0'],
      initialUnlocked: ['0-0', '0-1', '0-2', '0-3', '0-4', '0-5', '0-6', '1-0', '1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '2-0', '2-1', '2-2', '2-3', '3-0', '3-1', '3-2', '3-3', '3-5', '3-7', '4-5', '4-6', '4-7'],
    },
    waves: levelNineWaves,
    rewards: {
      coins: 360,
    },
  },
  {
    id: 'level_10',
    name: '阿斗终防',
    description: '终局督军压城，总伤害和漏怪惩罚都达到当前 MVP 峰值。',
    difficulty: 10,
    targetDurationMs: 315000,
    recommendedTips: ['前两波尽快形成二阶阵容', '终波前至少留出一条后段防线'],
    initialBaozi: 20,
    adouHp: 8,
    board: {
      rows: 5,
      cols: 8,
      pathCells: ['0-0', '1-0', '2-0', '2-1', '2-2', '3-2', '4-2', '4-3', '4-4', '4-5', '4-6', '4-7'],
      initialUnlocked: ['0-1', '0-2', '0-3', '0-4', '0-5', '0-7', '1-1', '1-2', '1-3', '1-5', '1-7', '2-3', '2-4', '2-5', '2-7', '3-0', '3-1', '3-3', '3-5', '3-7', '4-0', '4-1'],
    },
    waves: levelTenWaves,
    rewards: {
      coins: 420,
    },
  },
];

export const defaultLevel = levels[0];

export const getLevelConfig = (levelId) => levels.find((level) => level.id === levelId) || defaultLevel;

export const getNextLevelConfig = (levelId) => {
  const index = levels.findIndex((level) => level.id === levelId);

  return index >= 0 ? levels[index + 1] || null : null;
};
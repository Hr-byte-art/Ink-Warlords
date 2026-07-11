// 地图库：包含多种不同的路径布局（支持不同尺寸）
export const mapLibrary = [
  {
    id: 'map_1',
    name: '蜿蜒小径',
    rows: 5,
    cols: 8,
    pathCells: [
      '0-0', '0-1', '0-2', '0-3',
      '1-3',
      '2-3', '2-4', '2-5', '2-6',
      '3-6',
      '4-6', '4-7',
    ],
  },
  {
    id: 'map_2',
    name: '直冲大道',
    rows: 5,
    cols: 8,
    pathCells: [
      '0-0', '1-0', '2-0', '3-0', '4-0',
      '4-1', '4-2', '4-3', '4-4', '4-5', '4-6', '4-7',
    ],
  },
  {
    id: 'map_3',
    name: '回旋走廊',
    rows: 5,
    cols: 8,
    pathCells: [
      '0-0', '0-1', '0-2', '0-3', '0-4', '0-5', '0-6', '0-7',
      '1-7',
      '2-7', '2-6', '2-5', '2-4', '2-3', '2-2', '2-1', '2-0',
      '3-0',
      '4-0', '4-1', '4-2', '4-3', '4-4', '4-5', '4-6', '4-7',
    ],
  },
  {
    id: 'map_4',
    name: 'Z字路线',
    rows: 5,
    cols: 8,
    pathCells: [
      '0-0', '0-1', '0-2', '0-3', '0-4',
      '1-4',
      '2-4', '2-3', '2-2', '2-1', '2-0',
      '3-0',
      '4-0', '4-1', '4-2', '4-3', '4-4', '4-5', '4-6', '4-7',
    ],
  },
  {
    id: 'map_5',
    name: '螺旋迷阵',
    rows: 5,
    cols: 8,
    pathCells: [
      '0-0', '0-1', '0-2', '0-3', '0-4', '0-5', '0-6', '0-7',
      '1-7',
      '2-7', '2-6', '2-5', '2-4', '2-3', '2-2', '2-1',
      '3-1',
      '4-1', '4-2', '4-3', '4-4', '4-5', '4-6', '4-7',
    ],
  },
  {
    id: 'map_6',
    name: '双S弯道',
    rows: 5,
    cols: 8,
    pathCells: [
      '0-0', '0-1', '0-2', '0-3',
      '1-3', '1-2', '1-1', '1-0',
      '2-0', '2-1', '2-2', '2-3', '2-4', '2-5', '2-6', '2-7',
      '3-7', '3-6', '3-5', '3-4',
      '4-4', '4-5', '4-6', '4-7',
    ],
  },
  // 小地图（4x6）
  {
    id: 'map_7',
    name: '狭路相逢',
    rows: 4,
    cols: 6,
    pathCells: [
      '0-0', '0-1', '0-2',
      '1-2', '1-3',
      '2-3', '2-4',
      '3-4', '3-5',
    ],
  },
  {
    id: 'map_8',
    name: '迷你迷宫',
    rows: 4,
    cols: 6,
    pathCells: [
      '0-0', '0-1', '0-2', '0-3', '0-4', '0-5',
      '1-5',
      '2-5', '2-4', '2-3', '2-2', '2-1', '2-0',
      '3-0', '3-1', '3-2', '3-3', '3-4', '3-5',
    ],
  },
  // 大地图（6x10）
  {
    id: 'map_9',
    name: '广阔战场',
    rows: 6,
    cols: 10,
    pathCells: [
      '0-0', '0-1', '0-2', '0-3', '0-4',
      '1-4', '1-5', '1-6',
      '2-6', '2-7', '2-8',
      '3-8', '3-7', '3-6', '3-5', '3-4', '3-3',
      '4-3', '4-4', '4-5', '4-6', '4-7', '4-8', '4-9',
    ],
  },
  {
    id: 'map_10',
    name: '长途跋涉',
    rows: 6,
    cols: 10,
    pathCells: [
      '0-0', '1-0', '2-0', '3-0', '4-0', '5-0',
      '5-1', '5-2', '5-3', '5-4', '5-5', '5-6', '5-7', '5-8', '5-9',
      '4-9', '3-9', '2-9', '1-9', '0-9',
    ],
  },
  // 无尽模式专用大地图（12x8）
  {
    id: 'map_endless_1',
    name: '深渊迷宫',
    rows: 12,
    cols: 8,
    pathCells: [
      '0-0', '0-1', '0-2', '0-3', '0-4',
      '1-4', '1-5', '1-6',
      '2-6', '2-5', '2-4', '2-3', '2-2', '2-1', '2-0',
      '3-0', '3-1', '3-2', '3-3', '3-4', '3-5', '3-6', '3-7',
      '4-7', '4-6', '4-5', '4-4', '4-3', '4-2',
      '5-2', '5-3', '5-4', '5-5', '5-6', '5-7',
      '6-7', '6-6', '6-5', '6-4', '6-3', '6-2', '6-1', '6-0',
      '7-0', '7-1', '7-2', '7-3', '7-4',
      '8-4', '8-5', '8-6', '8-7',
      '9-7', '9-6', '9-5', '9-4', '9-3', '9-2', '9-1', '9-0',
      '10-0', '10-1', '10-2', '10-3', '10-4', '10-5', '10-6', '10-7',
      '11-7',
    ],
  },
  {
    id: 'map_endless_2',
    name: '九曲回廊',
    rows: 12,
    cols: 8,
    pathCells: [
      '0-0', '1-0', '2-0', '3-0',
      '3-1', '3-2', '3-3', '3-4', '3-5', '3-6', '3-7',
      '4-7', '5-7', '6-7', '7-7',
      '7-6', '7-5', '7-4', '7-3', '7-2', '7-1', '7-0',
      '8-0', '9-0', '10-0', '11-0',
      '11-1', '11-2', '11-3', '11-4', '11-5', '11-6', '11-7',
    ],
  },
  {
    id: 'map_endless_3',
    name: '螺旋深渊',
    rows: 12,
    cols: 8,
    pathCells: [
      '0-0', '0-1', '0-2', '0-3', '0-4', '0-5', '0-6', '0-7',
      '1-7', '2-7', '3-7', '4-7',
      '4-6', '4-5', '4-4', '4-3', '4-2', '4-1', '4-0',
      '5-0', '6-0', '7-0', '8-0',
      '8-1', '8-2', '8-3', '8-4', '8-5', '8-6', '8-7',
      '9-7', '10-7', '11-7',
    ],
  },
  {
    id: 'map_endless_4',
    name: '千军万马',
    rows: 12,
    cols: 8,
    pathCells: [
      '0-0', '0-1', '0-2',
      '1-2', '2-2', '3-2', '4-2', '5-2', '6-2', '7-2', '8-2', '9-2', '10-2',
      '10-3', '10-4', '10-5', '10-6', '10-7',
      '11-7',
    ],
  },
];

// 默认地图配置（兼容旧代码）
export const boardConfig = {
  rows: 5,
  cols: 8,
  pathCells: mapLibrary[0].pathCells,
  initialUnlocked: [
    '0-4', '0-5', '0-7',
    '1-1', '1-4', '1-5', '1-7',
    '2-0', '2-1', '2-7',
    '3-1', '3-3', '3-5', '3-7',
    '4-0', '4-1', '4-3', '4-5',
  ],
};

// 根据地图生成初始解锁格子
const generateInitialUnlocked = (rows, cols, pathCells) => {
  const unlocked = [];
  const pathSet = new Set(pathCells);

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const key = `${r}-${c}`;
      if (pathSet.has(key)) continue;

      // 检查是否与路径相邻
      const neighbors = [
        `${r - 1}-${c}`, `${r + 1}-${c}`,
        `${r}-${c - 1}`, `${r}-${c + 1}`,
      ];
      if (neighbors.some((n) => pathSet.has(n))) {
        unlocked.push(key);
      }
    }
  }

  // 如果没有找到相邻格子，或者解锁太少（少于总格子的20%），默认解锁更多格子
  const minUnlocked = Math.floor(rows * cols * 0.3);
  if (unlocked.length < minUnlocked) {
    // 解锁所有非路径格子
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const key = `${r}-${c}`;
        if (!pathSet.has(key) && !unlocked.includes(key)) {
          unlocked.push(key);
        }
      }
    }
  }

  return unlocked;
};

// 根据地图ID获取完整配置
export const getMapConfig = (mapId) => {
  const map = mapLibrary.find((m) => m.id === mapId) || mapLibrary[0];
  return {
    rows: map.rows,
    cols: map.cols,
    pathCells: map.pathCells,
    initialUnlocked: generateInitialUnlocked(map.rows, map.cols, map.pathCells),
  };
};

// 随机选择地图（避免与上次相同）
export const selectRandomMap = (lastMapId = null, filterFn = null) => {
  let pool = mapLibrary.filter((m) => m.id !== lastMapId);
  if (filterFn) {
    pool = pool.filter(filterFn);
  }
  if (pool.length === 0) {
    pool = filterFn ? mapLibrary.filter(filterFn) : mapLibrary;
  }
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
};

// 选择无尽模式专用地图（12x8）
export const selectEndlessMap = (lastMapId = null) => {
  return selectRandomMap(lastMapId, (m) => m.rows === 12 && m.cols === 8);
};

export const cellKey = (row, col) => `${row}-${col}`;

export const parseCellKey = (key) => {
  const parts = key.split('-').map(Number);

  return { row: parts[0], col: parts[1] };
};
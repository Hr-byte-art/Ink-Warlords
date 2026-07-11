import { cellKey, parseCellKey } from '../config/board';
import { getUnitStat } from '../config/units';
import { getEnemyStat } from '../config/enemies';
import { calculateHpMultiplier, calculateSpawnDelay, caps } from '../config/difficulty';

const getCellCenterForBoard = (board, row, col) => ({
  x: board.x + col * board.cellSize + board.cellSize / 2,
  y: board.y + row * board.cellSize + board.cellSize / 2,
});

const getPathLengthForBoard = (board, pathCells) => {
  const points = pathCells.map((key) => {
    const { row, col } = parseCellKey(key);
    return getCellCenterForBoard(board, row, col);
  });
  let length = 0;

  for (let index = 1; index < points.length; index += 1) {
    const dx = points[index].x - points[index - 1].x;
    const dy = points[index].y - points[index - 1].y;
    length += Math.sqrt(dx * dx + dy * dy);
  }

  return length;
};

const mergeChains = [
  ['刀', '盾', '重盾'],
  ['弓', '弩', '强弩'],
  ['骑', '骁骑', '铁骑'],
  ['枪', '长矛', '龙胆枪'],
  ['兵', '义兵', '精锐'],
];

const getNextType = (type) => {
  const chain = mergeChains.find((c) => c.includes(type));
  if (!chain) return null;
  const idx = chain.indexOf(type);
  return chain[idx + 1] || null;
};

const AI_DECISION_INTERVAL = 3000;
const AI_BAOZI_RATE = 0.5;

const getAiRecruitCost = (state) => {
  const baseCost = 10;
  const increment = 2;
  return Math.min(baseCost + (state.ai.recruitCount || 0) * increment, caps.maxRecruitCost);
};

const recruitAiUnits = (state) => {
  const cost = getAiRecruitCost(state);
  if (state.ai.baozi < cost) return false;
  if (state.ai.bench.length > 0) return false;

  state.ai.baozi -= cost;
  state.ai.recruitCount = (state.ai.recruitCount || 0) + 1;
  const types = ['刀', '弓', '骑', '枪', '兵'];

  for (let i = 0; i < 5; i += 1) {
    const type = types[Math.floor(Math.random() * types.length)];
    const id = `ai_unit_${state.nextId}`;
    state.nextId += 1;
    state.ai.units[id] = {
      id,
      type,
      position: { type: 'bench' },
      cooldown: 0,
      skillCooldown: 0,
    };
    state.ai.bench.push(id);
  }

  return true;
};

const findFreeCell = (state) => {
  const unlocked = state.ai.board.unlocked;
  const occupied = new Set();

  Object.values(state.ai.units).forEach((u) => {
    if (u.position.type === 'board') occupied.add(u.position.cellKey);
  });

  const free = unlocked.filter((k) => !occupied.has(k));
  if (free.length === 0) return null;

  return free[Math.floor(Math.random() * free.length)];
};

const deployAiUnit = (state) => {
  if (state.ai.bench.length === 0) return false;

  const target = findFreeCell(state);
  if (!target) return false;

  const unitId = state.ai.bench.shift();
  const unit = state.ai.units[unitId];
  if (!unit) return false;

  unit.position = { type: 'board', cellKey: target };
  state.ai.board.cells[target] = { unitId };
  return true;
};

const tryAiMerge = (state) => {
  const units = Object.values(state.ai.units).filter((u) => u.position.type === 'board');
  const byType = {};

  units.forEach((u) => {
    if (!byType[u.type]) byType[u.type] = [];
    byType[u.type].push(u);
  });

  const keys = Object.keys(byType);
  for (let i = 0; i < keys.length; i += 1) {
    const type = keys[i];
    const list = byType[type];
    if (list.length < 2) continue;

    const nextType = getNextType(type);
    if (!nextType) continue;

    const a = list[0];
    const b = list[1];

    const oldCellA = state.ai.board.cells[a.position.cellKey];
    if (oldCellA && oldCellA.unitId === a.id) {
      delete state.ai.board.cells[a.position.cellKey];
    }
    delete state.ai.units[a.id];
    delete state.ai.units[b.id];

    const newId = `ai_unit_${state.nextId}`;
    state.nextId += 1;
    state.ai.units[newId] = {
      id: newId,
      type: nextType,
      position: { type: 'board', cellKey: b.position.cellKey },
      cooldown: 0,
      skillCooldown: 0,
    };
    state.ai.board.cells[b.position.cellKey] = { unitId: newId };
    return true;
  }

  return false;
};

const useAiShovel = (state) => {
  const locked = [];

  for (let row = 0; row < state.ai.board.rows; row += 1) {
    for (let col = 0; col < state.ai.board.cols; col += 1) {
      const key = cellKey(row, col);
      if (!state.ai.board.unlocked.includes(key) && !state.ai.board.pathCells.includes(key)) {
        locked.push(key);
      }
    }
  }

  if (locked.length === 0) return false;

  const target = locked[Math.floor(Math.random() * locked.length)];
  state.ai.board.unlocked.push(target);
  return true;
};

export const tickAi = (state, deltaMs) => {
  if (state.phase !== 'playing') return;

  state.ai.timer = (state.ai.timer || 0) + deltaMs;
  if (state.ai.timer < AI_DECISION_INTERVAL) return;
  state.ai.timer = 0;

  state.ai.baozi = Math.min(caps.maxBaozi, state.ai.baozi + AI_BAOZI_RATE);

  const actions = [
    () => { recruitAiUnits(state); },
    () => deployAiUnit(state),
    () => tryAiMerge(state),
    () => { if (Math.random() < 0.25) useAiShovel(state); },
  ];

  const shuffled = actions.sort(() => Math.random() - 0.5);
  shuffled.forEach((fn) => fn());
};

export const tickAiCombat = (state, layout, deltaMs) => {
  if (state.phase !== 'playing') return;

  const enemies = state.ai.enemies;
  const enemyIds = Object.keys(enemies);
  if (enemyIds.length === 0) return;

  const enemyBoard = layout.enemyBoard;
  const cellSize = enemyBoard.cellSize;

  Object.values(state.ai.units).forEach((unit) => {
    if (unit.position.type !== 'board') return;

    const stat = getUnitStat(unit.type);
    if (!stat || stat.combat === false) return;

    unit.cooldown = Math.max(0, (unit.cooldown || 0) - deltaMs);
    if (unit.cooldown > 0) return;

    unit.cooldown = stat.interval || 1500;

    let targetId = enemyIds[0];
    let targetDist = -1;
    enemyIds.forEach((id) => {
      const enemy = enemies[id];
      if (enemy.distance > targetDist) {
        targetDist = enemy.distance;
        targetId = id;
      }
    });

    const enemy = enemies[targetId];
    if (!enemy) return;

    const enemyStat = getEnemyStat(enemy.type);
    let actualDamage = stat.atk;

    // 护甲减伤
    if (enemyStat.trait && enemyStat.trait.type === 'armor') {
      actualDamage = Math.max(1, Math.floor(stat.atk * (1 - enemyStat.trait.reduction)));
    }

    enemy.hp -= actualDamage;
    enemy.hitFlashMs = 90;

    if (enemy.hp <= 0) {
      // 死亡减速效果
      if (enemyStat.trait && enemyStat.trait.type === 'deathSlow') {
        Object.values(enemies).forEach((other) => {
          if (other.id !== enemy.id) {
            const dist = Math.abs(other.distance - enemy.distance);
            if (dist <= enemyStat.trait.radius * cellSize) {
              other.status = other.status || {};
              other.status.slowMs = Math.max(other.status.slowMs || 0, enemyStat.trait.slowMs);
            }
          }
        });
      }

      delete enemies[targetId];
    }
  });
};

const PLAYER_ENEMY_TYPES = ['scout', 'scout', 'runner', 'runner', 'raider', 'raider', 'shield', 'brute', 'brute', 'elite', 'boss'];

export const tickPlayerWaves = (state, deltaMs) => {
  if (state.phase !== 'playing') return;

  const waveIndex = state.waves ? state.waves.index : 0;
  const spawnDelay = calculateSpawnDelay(waveIndex, 'vs1');

  state.ai.playerSpawnTimer = (state.ai.playerSpawnTimer || 0) + deltaMs;
  if (state.ai.playerSpawnTimer < spawnDelay) return;
  state.ai.playerSpawnTimer = 0;

  const type = PLAYER_ENEMY_TYPES[Math.floor(Math.random() * PLAYER_ENEMY_TYPES.length)];
  const stat = getEnemyStat(type);
  const id = `pl_enemy_${state.nextId}`;
  state.nextId += 1;

  const hpMultiplier = calculateHpMultiplier(waveIndex, type, 'vs1');
  const hp = Math.floor(stat.hp * hpMultiplier);

  state.ai.enemies[id] = {
    id,
    type,
    hp,
    maxHp: hp,
    distance: 0,
    hitFlashMs: 0,
    status: {},
  };
};

export const tickPlayerEnemyAdvance = (state, layout, deltaMs) => {
  if (state.phase !== 'playing') return;

  const enemies = state.ai.enemies;
  const pathCells = state.enemyBoard.pathCells;
  const pathLength = getPathLengthForBoard(layout.enemyBoard, pathCells);
  const cellSize = layout.enemyBoard.cellSize;

  const idsToRemove = [];
  Object.values(enemies).forEach((enemy) => {
    enemy.hitFlashMs = Math.max(0, (enemy.hitFlashMs || 0) - deltaMs);
    enemy.status = enemy.status || {};
    enemy.status.stunMs = Math.max(0, (enemy.status.stunMs || 0) - deltaMs);
    enemy.status.slowMs = Math.max(0, (enemy.status.slowMs || 0) - deltaMs);

    if (enemy.status.stunMs > 0) return;

    const stat = getEnemyStat(enemy.type);
    let currentSpeed = stat.speed;

    // 冲锋加速
    if (stat.trait && stat.trait.type === 'charge') {
      if (enemy.chargeRemaining === undefined) {
        enemy.chargeRemaining = pathLength * stat.trait.ratio;
      }
      if (enemy.chargeRemaining > 0) {
        currentSpeed = stat.speed * stat.trait.multiplier;
        enemy.chargeRemaining = Math.max(0, enemy.chargeRemaining - currentSpeed * pathLength * (deltaMs / 1000));
      }
    }

    // 减速效果
    if (enemy.status.slowMs > 0) {
      currentSpeed *= 0.5;
    }

    // 威压光环
    Object.values(enemies).forEach((other) => {
      if (other.id === enemy.id) return;
      const otherStat = getEnemyStat(other.type);
      if (otherStat.trait && otherStat.trait.type === 'aura') {
        const dist = Math.abs(other.distance - enemy.distance);
        if (dist <= otherStat.trait.radius * cellSize) {
          currentSpeed *= (1 + otherStat.trait.speedBoost);
        }
      }
    });

    enemy.distance = (enemy.distance || 0) + currentSpeed * pathLength * (deltaMs / 1000);

    if (enemy.distance >= pathLength) {
      idsToRemove.push(enemy.id);
    }
  });

  idsToRemove.forEach((id) => {
    const enemy = enemies[id];
    if (enemy) {
      state.ai.enemyBase.hp = Math.max(0, state.ai.enemyBase.hp - 5);
      delete enemies[id];
    }
  });
};
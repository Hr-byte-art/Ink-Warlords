import { getEnemyStat } from '../config/enemies';
import { createId } from '../core/state';
import { generateEndlessWave, generateVs1Wave } from '../config/endless';
import { calculateHpMultiplier } from '../config/difficulty';

const createEnemy = (state, spawn) => {
  const stat = getEnemyStat(spawn.type);
  const id = createId(state, 'enemy');
  
  const hpMultiplier = spawn.hpMultiplier || 1;
  const hp = Math.floor(stat.hp * hpMultiplier);

  state.enemies[id] = {
    id,
    type: spawn.type,
    hp,
    maxHp: hp,
    distance: 0,
    hitFlashMs: 0,
    status: {},
  };
};

const extraSpawnTypes = ['scout', 'raider', 'brute'];

export const tickWaves = (state, deltaMs) => {
  if (state.phase !== 'playing') return;

  if (state.endless && state.endless.isEndless) {
    const waves = state.level.waves;
    
    while (state.waves.index >= waves.length) {
      const newWave = generateEndlessWave(state.waves.index);
      waves.push(newWave);
    }
    
    const wave = waves[state.waves.index];
    const totalSpawns = wave.spawns.length + (state.waves.extraSpawns || 0);

    state.waves.cooldown -= deltaMs;

    while (state.waves.spawnIndex < totalSpawns && state.waves.cooldown <= 0) {
      const baseSpawn = wave.spawns[state.waves.spawnIndex % wave.spawns.length];
      const spawnType = state.waves.spawnIndex >= wave.spawns.length
        ? extraSpawnTypes[state.waves.spawnIndex % extraSpawnTypes.length]
        : baseSpawn.type;
      
      // 额外敌人也应用血量倍数
      const hpMultiplier = baseSpawn.hpMultiplier || calculateHpMultiplier(state.waves.index, spawnType, 'endless');
      
      createEnemy(state, { 
        type: spawnType, 
        delay: baseSpawn.delay,
        hpMultiplier,
      });

      state.waves.spawnIndex += 1;

      const nextIndex = state.waves.spawnIndex;
      const nextDelay = nextIndex < wave.spawns.length
        ? wave.spawns[nextIndex].delay
        : wave.spawns[0].delay + 200;
      state.waves.cooldown += nextDelay;
    }

    if (state.waves.spawnIndex >= totalSpawns && Object.keys(state.enemies).length === 0) {
      state.waves.index += 1;
      state.waves.spawnIndex = 0;
      state.waves.cooldown = 2600;
      state.waves.extraSpawns = Math.floor(state.waves.index / 2);
      
      if (state.endless.currentWave < state.waves.index) {
        state.endless.currentWave = state.waves.index;
      }
    }
    
    return;
  }

  // 1v1模式：使用动态波次生成（与无尽模式相同的特殊波次模板）
  const waves = state.level.waves;

  while (state.waves.index >= waves.length) {
    const newWave = generateVs1Wave(state.waves.index);
    waves.push(newWave);
  }

  const wave = waves[state.waves.index];
  const totalSpawns = wave.spawns.length + (state.waves.extraSpawns || 0);

  state.waves.cooldown -= deltaMs;

  while (state.waves.spawnIndex < totalSpawns && state.waves.cooldown <= 0) {
    const baseSpawn = wave.spawns[state.waves.spawnIndex % wave.spawns.length];
    const spawnType = state.waves.spawnIndex >= wave.spawns.length
      ? extraSpawnTypes[state.waves.spawnIndex % extraSpawnTypes.length]
      : baseSpawn.type;

    const hpMultiplier = baseSpawn.hpMultiplier || calculateHpMultiplier(state.waves.index, spawnType, 'vs1');

    createEnemy(state, {
      type: spawnType,
      delay: baseSpawn.delay,
      hpMultiplier,
    });

    state.waves.spawnIndex += 1;

    const nextIndex = state.waves.spawnIndex;
    const nextDelay = nextIndex < wave.spawns.length
      ? wave.spawns[nextIndex].delay
      : wave.spawns[0].delay + 200;
    state.waves.cooldown += nextDelay;
  }

  if (state.waves.spawnIndex >= totalSpawns && Object.keys(state.enemies).length === 0) {
    state.waves.index += 1;
    state.waves.spawnIndex = 0;
    state.waves.cooldown = 2600;
    state.waves.extraSpawns = Math.floor(state.waves.index / 2);
  }
};
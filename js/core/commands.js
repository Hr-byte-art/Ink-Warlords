import { getDailyBuff } from '../config/dailyBuffs';
import { cellKey, parseCellKey } from '../config/board';
import { getLevelConfig, getNextLevelConfig } from '../config/levels';
import { createEndlessConfig } from '../config/endless';
import { recruitPool, canMerge, getMergeResult, getUnitStat, recruitBatchSize, getRecruitCost } from '../config/units';
import { resolveSummonPlan } from '../systems/summon';
import { createId, createInitialGameState } from './state';
import { getTodayKey, hasSelectedDailyBuff } from './daily';
import { completeTutorialStep, resetProgress, selectDailyBuff, updateProgressSettings, updateEndlessLastMap } from './progress';
import { playFeedback } from '../systems/audio';
import { addHeroSummon } from '../systems/effects';
import { useBattleItem } from '../systems/items';
import { getItemConfig } from '../config/items';
import { heroes } from '../config/heroes';
import { applyNameFragment, getUnitLevel } from '../systems/leveling';
import { gameNetwork } from '../network/gameNetwork';

const removeFromBench = (state, itemId) => {
  state.bench = state.bench.filter((id) => id !== itemId);
};

const clearUnitBoardCell = (state, unitId) => {
  Object.keys(state.board.cells).forEach((key) => {
    const cell = state.board.cells[key];

    if (cell.unitId === unitId) {
      delete state.board.cells[key];
    }
  });
};

const createUnit = (state, type) => {
  const stat = getUnitStat(type);
  const id = createId(state, 'unit');

  state.units[id] = {
    id,
    kind: 'unit',
    type,
    hp: stat.hp,
    maxHp: stat.hp,
    cooldown: 0,
    position: { type: 'bench' },
    level: 1,
    exp: 0,
  };

  return id;
};

const createShovel = (state) => {
  const id = createId(state, 'tool');

  state.tools[id] = {
    id,
    kind: 'shovel',
    type: '铲',
    position: { type: 'bench' },
  };

  return id;
};

const getBenchItem = (state, itemId) => state.units[itemId] || state.tools[itemId] || null;

const pickRecruitEntry = (state) => {
  const summonCharMultiplier = state.dailyBuffEffects && state.dailyBuffEffects.recruitWeight
    ? state.dailyBuffEffects.recruitWeight.summonCharMultiplier || 1
    : 1;
  const weightedPool = recruitPool.map((entry) => Object.assign({}, entry, {
    weight: entry.group === 'summonChar' ? entry.weight * summonCharMultiplier : entry.weight,
  }));
  const totalWeight = weightedPool.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * totalWeight;

  for (let index = 0; index < weightedPool.length; index += 1) {
    const entry = weightedPool[index];
    roll -= entry.weight;
    if (roll <= 0) return entry;
  }

  return weightedPool[weightedPool.length - 1];
};

const createRecruitItem = (state) => {
  const entry = pickRecruitEntry(state);

  if (entry.kind === 'shovel') {
    return createShovel(state);
  }

  return createUnit(state, entry.type);
};

const resetState = (state, fresh) => {
  Object.keys(state).forEach((key) => delete state[key]);
  Object.assign(state, fresh);
};

const getProgress = (state) => state.progress || {
  unlockedLevels: state.unlockedLevels || ['level_1'],
  completedLevels: {},
  tutorialCompleted: [],
  settings: {
    soundEnabled: true,
  },
  coins: 0,
};

const markTutorialDone = (state, stepId) => {
  state.progress = completeTutorialStep(getProgress(state), stepId);
  state.settings = Object.assign({}, state.progress.settings || {});
};

const applySummonPlan = (state, plan) => {
  if (!plan || !plan.hero) return false;

  const heroType = plan.hero.unitType;
  const stat = getUnitStat(heroType);
  const heroId = createId(state, 'unit');

  delete state.units[plan.sourceUnitId];
  delete state.units[plan.targetUnitId];
  delete state.board.cells[plan.primaryCellKey];
  delete state.board.cells[plan.secondaryCellKey];

  state.units[heroId] = {
    id: heroId,
    kind: 'unit',
    type: heroType,
    hp: stat.hp,
    maxHp: stat.hp,
    cooldown: 0,
    skillCooldown: 0,
    level: 1,
    exp: 0,
    position: { type: 'board', cellKey: plan.primaryCellKey },
  };
  state.board.cells[plan.primaryCellKey] = { unitId: heroId };
  state.ui.selectedUnitId = heroId;
  state.ui.recentMerge = {
    unitId: heroId,
    life: 720,
    maxLife: 720,
  };

  markTutorialDone(state, 'first_summon');
  addHeroSummon(state, plan.primaryCellKey, plan.hero.name);
  playFeedback(state, 'summon');
  showToast(state, `召唤「${plan.hero.name}」`, 1300);
  showActionText(state, `召唤「${plan.hero.name}」`, 'hero', 1200);

  return true;
};

export const restartGame = (state) => {
  const progress = getProgress(state);
  const isEndless = state.endless && state.endless.isEndless;
  resetState(state, createInitialGameState(state.level, {
    scene: 'playing',
    progress,
    isEndless,
  }));
};

export const startLevel = (state, levelId) => {
  const progress = getProgress(state);
  if (!progress.unlockedLevels.includes(levelId)) return false;

  resetState(state, createInitialGameState(getLevelConfig(levelId), {
    scene: 'playing',
    progress,
  }));

  return true;
};

export const startEndlessMode = (state) => {
  const progress = getProgress(state);
  const lastMapId = progress.endless && progress.endless.lastMapId;
  const endlessConfig = createEndlessConfig(lastMapId);

  resetState(state, createInitialGameState(endlessConfig, {
    scene: 'playing',
    progress,
    isEndless: true,
  }));

  // 保存本次使用的地图ID
  state.progress = updateEndlessLastMap(state.progress, endlessConfig.selectedMapId);

  showToast(state, `无尽模式开始！地图：${endlessConfig.selectedMapName}`, 1400);
  showActionText(state, '无尽模式', 'hero', 1000);
  playFeedback(state, 'tap');
  return true;
};

export const requestStartLevel = (state, levelId) => {
  const progress = getProgress(state);
  if (!progress.unlockedLevels.includes(levelId)) return false;

  if (!hasSelectedDailyBuff(progress)) {
    state.pendingLevelId = levelId;
    state.scene = 'dailyBuff';
    state.drag = null;
    return true;
  }

  return startLevel(state, levelId);
};

export const chooseDailyBuff = (state, buffId) => {
  const buff = getDailyBuff(buffId);
  if (!buff) return false;

  const dateKey = getTodayKey();
  const progress = selectDailyBuff(getProgress(state), dateKey, buffId);
  const levelId = state.pendingLevelId || state.currentLevelId;

  resetState(state, createInitialGameState(getLevelConfig(levelId), {
    scene: 'playing',
    progress,
    pendingLevelId: levelId,
  }));

  showToast(state, `今日构筑「${buff.name}」已生效`, 1400);
  showActionText(state, buff.name, 'gain', 1000);
  playFeedback(state, 'tap');
  return true;
};

export const startNextLevel = (state) => {
  const nextLevel = getNextLevelConfig(state.currentLevelId);
  if (!nextLevel) return false;

  return startLevel(state, nextLevel.id);
};

export const goHome = (state) => {
  state.scene = 'home';
  state.drag = null;
};

export const goLevelSelect = (state) => {
  state.scene = 'levelSelect';
  state.drag = null;
};

export const goSettings = (state) => {
  state.scene = 'settings';
  state.drag = null;
};

export const goLeaderboard = (state) => {
  state.scene = 'leaderboard';
  state.drag = null;
};

export const toggleSetting = (state, key) => {
  const nextSettings = Object.assign({}, state.settings || {});
  nextSettings[key] = !(state.settings || {})[key];

  state.progress = updateProgressSettings(getProgress(state), nextSettings);
  state.settings = Object.assign({}, state.progress.settings || {});
  playFeedback(state, 'tap');

  return true;
};

export const clearSavedProgress = (state) => {
  const settings = Object.assign({}, state.settings || {});
  const nextProgress = resetProgress({ settings });
  resetState(state, createInitialGameState(undefined, {
    scene: 'home',
    progress: nextProgress,
  }));
  showToast(state, '进度已清除', 1400);
  playFeedback(state, 'clear');

  return true;
};

export const showToast = (state, toast, duration = 1400) => {
  state.ui.toast = toast;
  state.ui.toastMs = duration;
};

export const showActionText = (state, text, tone = 'normal', duration = 900) => {
  state.ui.actionText = {
    text,
    tone,
    life: duration,
    maxLife: duration,
  };
};

export const useItemCommand = (state, layout, itemId) => {
  const result = useBattleItem(state, layout, itemId);

  if (!result.ok) {
    const message = result.reason === 'empty'
      ? '道具已用完'
      : result.reason === 'no-target'
        ? '当前没有合适目标'
        : '暂时不能使用道具';
    showToast(state, message, 1000);
    return false;
  }

  playFeedback(state, 'skill');
  showToast(state, `使用「${result.item.name}」`, 1100);
  showActionText(state, result.item.name, 'hero', 900);
  return true;
};

export const recruitUnit = (state) => {
  if (state.phase !== 'playing') return false;

  const cost = getRecruitCost(state.recruitCount || 0);
  if (state.baozi < cost) {
    showToast(state, '包子不足，击杀敌人可获得包子', 1100);
    return false;
  }

  const count = recruitBatchSize;
  const created = [];

  for (let index = 0; index < count; index += 1) {
    const itemId = createRecruitItem(state);
    state.bench.push(itemId);
    created.push(getBenchItem(state, itemId).type);
  }

  state.baozi -= cost;
  state.recruitCount = (state.recruitCount || 0) + 1;
  markTutorialDone(state, 'first_recruit');
  playFeedback(state, 'tap');
  showToast(state, `征得 ${created.join('、')}`, 1200);
  showActionText(state, '五连征兵', 'gain');

  // 网络对战模式：发送操作给服务器
  if (gameNetwork.isOnline()) {
    gameNetwork.sendAction({
      type: 'recruit',
      timestamp: Date.now(),
    });
  }

  return true;
};

export const isCellUnlocked = (state, key) => state.board.unlocked.includes(key);
export const isPathCellKey = (state, key) => state.board.pathCells.includes(key);
export const getCellUnitId = (state, key) => {
  const cell = state.board.cells[key];

  return cell ? cell.unitId : null;
};

export const placeUnit = (state, unitId, targetCellKey) => {
  const unit = state.units[unitId];

  if (!unit || state.phase !== 'playing') return false;
  if (state.board.pathCells.includes(targetCellKey)) {
    showToast(state, '路线不能部署', 900);
    return false;
  }
  if (!isCellUnlocked(state, targetCellKey)) return false;

  const existingUnitId = getCellUnitId(state, targetCellKey);
  if (existingUnitId) {
    if (existingUnitId === unitId) return false;
    delete state.units[existingUnitId];
    showToast(state, '替换部署', 800);
  }

  removeFromBench(state, unitId);
  clearUnitBoardCell(state, unitId);

  unit.position = { type: 'board', cellKey: targetCellKey };
  state.board.cells[targetCellKey] = { unitId };
  markTutorialDone(state, 'first_place');
  if (getUnitStat(unit.type).combat === false) {
    markTutorialDone(state, 'first_summon_char');
  }
  playFeedback(state, 'deploy');
  showActionText(state, `部署「${unit.type}」`, 'normal');
  applySummonPlan(state, resolveSummonPlan(state, targetCellKey));

  // 网络对战模式：发送操作给服务器
  if (gameNetwork.isOnline()) {
    gameNetwork.sendAction({
      type: 'deploy',
      unitId,
      targetCellKey,
      timestamp: Date.now(),
    });
  }

  return true;
};

export const unlockCellWithShovel = (state, toolId, targetCellKey) => {
  const tool = state.tools[toolId];

  if (!tool || tool.kind !== 'shovel') return false;
  if (!targetCellKey) return false;
  if (isPathCellKey(state, targetCellKey)) {
    showToast(state, '路线不能开辟', 900);
    return false;
  }
  if (isCellUnlocked(state, targetCellKey)) {
    showToast(state, '这里已经开辟了', 900);
    return false;
  }

  state.board.unlocked.push(targetCellKey);
  removeFromBench(state, toolId);
  delete state.tools[toolId];
  markTutorialDone(state, 'first_shovel');
  playFeedback(state, 'deploy');
  showToast(state, '开辟新阵地', 1000);
  showActionText(state, '开地成功', 'gain');

  return true;
};

export const mergeUnits = (state, sourceUnitId, targetUnitId) => {
  const source = state.units[sourceUnitId];
  const target = state.units[targetUnitId];

  if (!source || !target || source.id === target.id) return false;
  if (source.type !== target.type || !canMerge(source.type)) {
    showToast(state, '无法合成', 800);
    return false;
  }

  const nextType = getMergeResult(source.type);
  const nextStat = getUnitStat(nextType);

  removeFromBench(state, source.id);
  clearUnitBoardCell(state, source.id);
  delete state.units[source.id];

  target.type = nextType;
  target.hp = nextStat.hp;
  target.maxHp = nextStat.hp;
  target.cooldown = 0;
  state.ui.selectedUnitId = target.id;
  state.ui.recentMerge = {
    unitId: target.id,
    life: 520,
    maxLife: 520,
  };

  markTutorialDone(state, 'first_merge');
  playFeedback(state, 'merge');
  showToast(state, `合成「${nextType}」`, 1100);
  showActionText(state, `合成「${nextType}」`, nextStat.skillId ? 'hero' : 'gain');

  // 网络对战模式：发送操作给服务器
  if (gameNetwork.isOnline()) {
    gameNetwork.sendAction({
      type: 'merge',
      sourceUnitId,
      targetUnitId,
      timestamp: Date.now(),
    });
  }

  return true;
};

export const beginDrag = (state, itemId, source, point) => {
  if (state.phase !== 'playing') return false;

  // 处理碎片道具从道具按钮发起的拖拽
  if (source.type === 'item') {
    const itemConfig = getItemConfig(itemId);
    if (!itemConfig || itemConfig.type !== 'fragment') return false;
    if ((state.items[itemId] || 0) <= 0) return false;

    state.drag = {
      itemId,
      kind: 'fragment',
      source,
      x: point.x,
      y: point.y,
    };

    return true;
  }

  const item = getBenchItem(state, itemId);
  if (!item) return false;

  if (item.kind === 'unit') {
    state.ui.selectedUnitId = item.id;
  }

  state.drag = {
    itemId,
    source,
    x: point.x,
    y: point.y,
  };

  return true;
};

export const moveDrag = (state, point) => {
  if (!state.drag) return;

  state.drag.x = point.x;
  state.drag.y = point.y;
};

export const endDrag = (state, targetCellKey) => {
  const drag = state.drag;
  state.drag = null;

  if (!drag || !targetCellKey) return false;

  // 处理碎片拖拽
  if (drag.kind === 'fragment') {
    const targetUnitId = getCellUnitId(state, targetCellKey);
    if (!targetUnitId) {
      showToast(state, '请拖到武将身上', 1000);
      return false;
    }

    const targetUnit = state.units[targetUnitId];
    if (!targetUnit) return false;

    const fragmentConfig = getItemConfig(drag.itemId);
    if (!fragmentConfig || fragmentConfig.type !== 'fragment') return false;

    // 检查是否是目标武将的碎片
    const targetHero = heroes.find(h => h.unitType === targetUnit.type);
    if (!targetHero) {
      showToast(state, '只能给武将使用', 1000);
      return false;
    }

    if (!targetHero.chars.includes(fragmentConfig.name)) {
      showToast(state, `这不是${targetHero.name}的碎片`, 1000);
      return false;
    }

    // 应用碎片经验
    const result = applyNameFragment(state, targetUnitId, fragmentConfig.name);
    if (!result.success) {
      showToast(state, result.reason === 'max_level' ? '武将已满级' : '无法使用', 1000);
      return false;
    }

    // 消耗碎片
    state.items[drag.itemId] = (state.items[drag.itemId] || 0) - 1;
    if (state.items[drag.itemId] <= 0) {
      delete state.items[drag.itemId];
    }

    const currentLevel = getUnitLevel(targetUnit);
    if (result.leveled) {
      showToast(state, `${targetHero.name}升级到 Lv${result.newLevel}!`, 1200);
      showActionText(state, `${targetHero.name}升级!`, 'hero', 1000);
    } else {
      showToast(state, `${targetHero.name}获得 ${fragmentConfig.exp} 经验`, 1000);
    }
    playFeedback(state, 'merge');

    return true;
  }

  const item = getBenchItem(state, drag.itemId);
  if (!item) return false;

  if (item.kind === 'shovel') {
    return unlockCellWithShovel(state, drag.itemId, targetCellKey);
  }

  const targetUnitId = getCellUnitId(state, targetCellKey);

  if (!targetUnitId) {
    return placeUnit(state, drag.itemId, targetCellKey);
  }

  return mergeUnits(state, drag.itemId, targetUnitId);
};

export const cancelDrag = (state) => {
  state.drag = null;
};

export const getUnitGridPosition = (unit) => {
  if (unit.position.type !== 'board') return null;

  return parseCellKey(unit.position.cellKey);
};

export const makeCellKey = cellKey;
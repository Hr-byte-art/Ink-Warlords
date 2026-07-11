import { tickCombat, tickEffects } from '../systems/combat';
import { tickEconomy } from '../systems/economy';
import { tickEnemies } from '../systems/enemy';
import { tickWaves } from '../systems/wave';
import { tickSkills } from '../systems/skills';
import { tickTutorial } from '../systems/tutorial';
import { playFeedback } from '../systems/audio';
import { tickAi, tickAiCombat, tickPlayerWaves, tickPlayerEnemyAdvance } from '../systems/ai';
import { completeLevel, updateEndlessBestWave, updateRankRecord } from './progress';
import { submitLeaderboardScore } from '../api/leaderboardApi';
import { processMatchResult, getOpponentAiRank } from '../systems/rank';
import { submitMatchResult } from '../api/rankApi';

export const tickGame = (state, layout, deltaMs) => {
  if (state.scene !== 'playing' || state.phase !== 'playing') {
    tickEffects(state, deltaMs);
    return;
  }

  state.time += deltaMs;
  state.frame += 1;

  tickEconomy(state, deltaMs);
  tickWaves(state, deltaMs);
  tickEnemies(state, layout, deltaMs);
  tickCombat(state, layout, deltaMs);
  tickSkills(state, layout, deltaMs);
  tickTutorial(state);

  // 无尽模式：单人模式，跳过AI逻辑
  const isEndless = state.endless && state.endless.isEndless;
  if (!isEndless) {
    // 为1v1模式生成AI对手段位
    if (!isEndless && state.ai && !state.ai.rankLevel) {
      const aiOpponent = getOpponentAiRank(state.rank);
      state.ai.rankLevel = aiOpponent.rank;
      state.ai.rankScore = aiOpponent.score;
      state.ai.rankStars = Math.floor(Math.random() * 5);
    }
    tickAi(state, deltaMs);
    tickAiCombat(state, layout, deltaMs);
    tickPlayerWaves(state, deltaMs);
    tickPlayerEnemyAdvance(state, layout, deltaMs);
  }

  tickEffects(state, deltaMs);

  if (state.adou.hp > 0 && state.adou.hp / state.adou.maxHp <= 0.3) {
    state.ui.lowHpPulseMs = Math.max(state.ui.lowHpPulseMs || 0, 360);
  }

  if (state.adou.hp <= 0) {
    // 无尽模式：保存最高波次记录
    if (state.endless && state.endless.isEndless) {
      state.endless.bestWave = state.waves.index;
      state.progress = updateEndlessBestWave(state.progress, state.waves.index);
      state.ui.toast = `无尽模式结束，坚持到第 ${state.waves.index} 波`;
    } else {
      state.ui.toast = '阿斗失守，敌军获胜';
    }
    // 1v1模式段位结算 - 失败
    if (!isEndless && state.ai) {
      const opponent = { rank: state.ai.rankLevel || 1, score: state.ai.rankScore || 0 };
      const result = processMatchResult(state.rank, false, opponent.rank, opponent.score);
      state.rankResult = result;
      state.progress = updateRankRecord(state.progress, state.rank);
      submitMatchResult('lose', opponent.rank, opponent.score);
    }
    state.phase = 'lose';
    state.scene = 'lose';
    playFeedback(state, 'lose');
    state.ui.toastMs = 999999;
    return;
  }

  // 无尽模式：不触发胜利条件，波次会无限生成
  if (state.endless && state.endless.isEndless) {
    return;
  }

  // 1v1竞速模式：AI基地血量归零即胜利
  if (state.ai && state.ai.enemyBase && state.ai.enemyBase.hp <= 0) {
    state.progress = completeLevel(state.progress, state.level, state.adou.hp);
    state.unlockedLevels = state.progress.unlockedLevels.slice();
    const opponent = { rank: state.ai.rankLevel || 1, score: state.ai.rankScore || 0 };
    const result = processMatchResult(state.rank, true, opponent.rank, opponent.score);
    state.rankResult = result;
    state.progress = updateRankRecord(state.progress, state.rank);
    submitMatchResult('win', opponent.rank, opponent.score);
    state.phase = 'win';
    state.scene = 'win';
    playFeedback(state, 'win');
    state.ui.toast = '攻克敌营，大获全胜';
    state.ui.toastMs = 999999;
    return;
  }
};
import { getItemConfig, itemOrder } from '../config/items';
import { getNextLevelConfig } from '../config/levels';
import { getSkillConfig } from '../config/skills';
import { getSummonHintsForChar } from '../config/heroes';
import { getMergeResult, getUnitStat, getRecruitCost } from '../config/units';
import { getWaveLabel } from '../core/selectors';
import { drawFittedText, drawWrappedText } from './text';
import { drawRankProgress } from './drawBadge';
import { getRankById } from '../config/rank';
import { getUnitLevel, getUnitExp, getExpToNextLevel, isHeroUnit } from '../systems/leveling';

const drawButton = (ctx, rect, label, subLabel, disabled = false) => {
  ctx.fillStyle = disabled ? 'rgba(84, 78, 70, 0.65)' : '#8a3029';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.fillStyle = disabled ? 'rgba(232, 221, 201, 0.55)' : '#f3dfb6';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawFittedText(ctx, label, rect.x + rect.width / 2, rect.y + rect.height / 2 - 5, rect.width - 14);

  if (subLabel) {
    ctx.font = '11px sans-serif';
    drawFittedText(ctx, subLabel, rect.x + rect.width / 2, rect.y + rect.height / 2 + 13, rect.width - 14);
  }
};

const drawAdouHp = (ctx, state, layout) => {
  const percent = state.adou.hp / state.adou.maxHp;
  const lowHpPulse = Math.max(0, Math.min(1, (state.ui.lowHpPulseMs || 0) / 360));

  if (lowHpPulse > 0) {
    ctx.fillStyle = `rgba(155, 52, 48, ${0.18 + 0.22 * lowHpPulse})`;
    ctx.fillRect(layout.adou.x - 6, layout.adou.y - 5, layout.adou.width + 12, layout.adou.height + 10);
  }

  ctx.fillStyle = 'rgba(72, 36, 30, 0.22)';
  ctx.fillRect(layout.adou.x, layout.adou.y, layout.adou.width, layout.adou.height);
  ctx.fillStyle = '#8a3029';
  ctx.fillRect(layout.adou.x, layout.adou.y, layout.adou.width * percent, layout.adou.height);
  ctx.fillStyle = '#f7e5bf';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`阿斗 ${state.adou.hp}/${state.adou.maxHp}`, layout.adou.x + layout.adou.width / 2, layout.adou.y + layout.adou.height / 2);
};

const attackModeLabel = {
  single: '单体',
  cleave: '劈砍',
  splash: '范围',
  pierce: '贯穿',
};

const drawUnitInfo = (ctx, state, layout) => {
  const unit = state.drag
    ? state.units[state.drag.itemId]
    : state.units[state.ui.selectedUnitId];

  if (!unit) return;

  const stat = getUnitStat(unit.type);
  const skill = getSkillConfig(stat.skillId);
  const nextType = getMergeResult(unit.type);
  const level = getUnitLevel(unit);
  const exp = getUnitExp(unit);
  const expRequired = getExpToNextLevel(unit);
  const isHero = isHeroUnit(unit);

  let rectHeight = skill ? 78 : 62;
  if (isHero) rectHeight += 16;

  const rect = {
    x: layout.hud.x + layout.hud.width - 158,
    y: layout.hud.y + 8,
    width: 146,
    height: rectHeight,
  };

  ctx.fillStyle = 'rgba(245, 226, 185, 0.92)';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = stat.color;
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);

  if (stat.combat === false) {
    const hints = getSummonHintsForChar(unit.type);
    const hint = hints[0];
    ctx.fillStyle = stat.color;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawFittedText(ctx, `${unit.type} · 武将单字`, rect.x + 8, rect.y + 7, rect.width - 16);
    ctx.fillStyle = '#4b3828';
    ctx.font = '12px sans-serif';
    drawFittedText(ctx, '占格但不攻击', rect.x + 8, rect.y + 29, rect.width - 16);
    drawFittedText(ctx, hint ? `相邻「${hint.pairChar}」→ ${hint.hero.name}` : stat.hint, rect.x + 8, rect.y + 45, rect.width - 16);
    return;
  }

  ctx.fillStyle = stat.color;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  let titleText = `${unit.type} · ${attackModeLabel[stat.attack.mode] || '攻击'}`;
  if (level > 1) {
    titleText = `Lv${level} ${titleText}`;
  }
  drawFittedText(ctx, titleText, rect.x + 8, rect.y + 7, rect.width - 16);

  ctx.fillStyle = '#4b3828';
  ctx.font = '12px sans-serif';
  drawFittedText(ctx, `攻 ${stat.atk}  范围 ${stat.range}`, rect.x + 8, rect.y + 29, rect.width - 16);
  drawFittedText(ctx, nextType ? `合成 → ${nextType}` : '已达顶阶', rect.x + 8, rect.y + 45, rect.width - 16);

  if (skill) {
    const cooldownSeconds = Math.ceil((unit.skillCooldown || 0) / 1000);
    const cooldownText = cooldownSeconds > 0 ? `${cooldownSeconds}s` : '待发';
    ctx.fillStyle = '#8a3029';
    drawFittedText(ctx, `技 ${skill.name} · ${cooldownText}`, rect.x + 8, rect.y + 61, rect.width - 16);
  }

  if (isHero && level < 5) {
    const expBarY = rect.y + rect.height - 12;
    const expBarWidth = rect.width - 16;
    const expBarHeight = 6;
    const expProgress = expRequired > 0 ? Math.min(1, exp / expRequired) : 0;

    ctx.fillStyle = 'rgba(42, 31, 23, 0.3)';
    ctx.fillRect(rect.x + 8, expBarY, expBarWidth, expBarHeight);
    ctx.fillStyle = '#5a9a3a';
    ctx.fillRect(rect.x + 8, expBarY, expBarWidth * expProgress, expBarHeight);
    ctx.strokeStyle = 'rgba(31, 24, 20, 0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(rect.x + 8, expBarY, expBarWidth, expBarHeight);

    ctx.fillStyle = '#4b3828';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    drawFittedText(ctx, `经验 ${exp}/${expRequired}`, rect.x + rect.width / 2, expBarY + expBarHeight / 2, expBarWidth);
  } else if (isHero && level >= 5) {
    const expBarY = rect.y + rect.height - 12;
    ctx.fillStyle = '#d8a442';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    drawFittedText(ctx, '已满级', rect.x + rect.width / 2, expBarY + 3, rect.width - 16);
  }
};

const actionToneColor = {
  normal: '#f4deb4',
  gain: '#f2c45c',
  hero: '#f08a5a',
};

const drawActionText = (ctx, state, layout) => {
  const action = state.ui.actionText;
  if (!action) return;

  const alpha = Math.max(0, Math.min(1, action.life / action.maxLife));
  const progress = 1 - alpha;
  const y = layout.board.y - 18 - progress * 12;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(36, 28, 22, 0.68)';
  ctx.fillRect(layout.width / 2 - 76, y - 15, 152, 28);
  ctx.strokeStyle = action.tone === 'hero' ? '#d8a442' : 'rgba(245, 223, 184, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(layout.width / 2 - 75, y - 14, 150, 26);
  ctx.fillStyle = actionToneColor[action.tone] || actionToneColor.normal;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawFittedText(ctx, action.text, layout.width / 2, y, 136);
  ctx.restore();
};

const drawItemButtons = (ctx, state, layout) => {
  const battleItems = ['retreat', 'fire'];
  battleItems.forEach((itemId, index) => {
    const item = getItemConfig(itemId);
    const rect = layout.itemButtons[index];
    if (!item || !rect) return;

    const count = state.items[itemId] || 0;
    const disabled = count <= 0;
    ctx.fillStyle = disabled ? 'rgba(84, 78, 70, 0.62)' : item.color;
    ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
    ctx.strokeStyle = disabled ? 'rgba(245, 223, 184, 0.32)' : 'rgba(245, 223, 184, 0.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(rect.x + 1, rect.y + 1, rect.width - 2, rect.height - 2);

    ctx.fillStyle = disabled ? 'rgba(232, 221, 201, 0.52)' : '#f3dfb6';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, `${item.name} x${count}`, rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width - 10);
  });
};

const drawFragmentBar = (ctx, state, layout) => {
  if (!layout.fragmentSlots) return;

  const fragmentItems = itemOrder.filter(id => id.startsWith('frag_'));
  const slots = layout.fragmentSlots;

  fragmentItems.forEach((itemId, index) => {
    const item = getItemConfig(itemId);
    const slot = slots[index];
    if (!item || !slot) return;

    const count = state.items[itemId] || 0;
    const disabled = count <= 0;

    ctx.fillStyle = disabled ? 'rgba(84, 78, 70, 0.4)' : 'rgba(212, 175, 55, 0.3)';
    ctx.fillRect(slot.x, slot.y, slot.width, slot.height);
    ctx.strokeStyle = disabled ? 'rgba(245, 223, 184, 0.2)' : '#d4af37';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(slot.x + 0.5, slot.y + 0.5, slot.width - 1, slot.height - 1);

    ctx.fillStyle = disabled ? 'rgba(232, 221, 201, 0.4)' : '#4b3828';
    ctx.font = `bold ${Math.floor(slot.width * 0.5)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.name, slot.x + slot.width / 2, slot.y + slot.height / 2 - 2);

    ctx.font = `bold ${Math.floor(slot.width * 0.3)}px sans-serif`;
    ctx.fillStyle = disabled ? 'rgba(232, 221, 201, 0.5)' : '#8a3029';
    ctx.fillText(`x${count}`, slot.x + slot.width / 2, slot.y + slot.height - 6);
  });
};

const getTutorialFocusRect = (layout, focus) => {
  if (focus === 'recruitButton') return layout.recruitButton;
  if (focus === 'bench') return layout.bench;
  if (focus === 'board') return layout.board;

  return null;
};

const drawTutorial = (ctx, state, layout) => {
  const step = state.tutorial && state.tutorial.active;
  if (!step) return;

  const focusRect = getTutorialFocusRect(layout, step.focus);
  const cardHeight = layout.isCompact ? 54 : 60;
  const card = {
    x: layout.hud.x + 8,
    y: Math.max(layout.hud.y + 8, layout.board.y - cardHeight - 10),
    width: layout.hud.width - 16,
    height: cardHeight,
  };

  ctx.save();
  if (focusRect) {
    ctx.strokeStyle = '#f2c45c';
    ctx.lineWidth = 4;
    ctx.strokeRect(focusRect.x - 4, focusRect.y - 4, focusRect.width + 8, focusRect.height + 8);
  }

  ctx.fillStyle = 'rgba(36, 28, 22, 0.86)';
  ctx.fillRect(card.x, card.y, card.width, card.height);
  ctx.strokeStyle = '#f2c45c';
  ctx.lineWidth = 2;
  ctx.strokeRect(card.x + 1, card.y + 1, card.width - 2, card.height - 2);

  ctx.fillStyle = '#f7dfaa';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('新手提示', card.x + 12, card.y + 8);

  ctx.fillStyle = '#f3dfb6';
  ctx.font = '13px sans-serif';
  drawWrappedText(ctx, step.text, card.x + 12, card.y + 28, card.width - 24, 16, 2);
  ctx.restore();
};

const drawToast = (ctx, state, layout) => {
  if (!state.ui.toast || state.ui.toastMs <= 0) return;

  const rect = {
    x: layout.width / 2 - 130,
    y: layout.board.y - 54,
    width: 260,
    height: 34,
  };

  ctx.fillStyle = 'rgba(36, 28, 22, 0.72)';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.fillStyle = '#f4deb4';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawFittedText(ctx, state.ui.toast, layout.width / 2, rect.y + rect.height / 2, rect.width - 18);
};

const drawPauseButton = (ctx, state, layout) => {
  if (state.scene !== 'playing' || state.phase === 'win' || state.phase === 'lose') return;

  const rect = layout.pauseButton;
  ctx.fillStyle = 'rgba(75, 46, 36, 0.85)';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = 'rgba(245, 223, 184, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rect.x + 1, rect.y + 1, rect.width - 2, rect.height - 2);

  ctx.fillStyle = '#f3dfb6';
  ctx.fillRect(rect.x + rect.width / 2 - 7, rect.y + 7, 4, rect.height - 14);
  ctx.fillRect(rect.x + rect.width / 2 + 3, rect.y + 7, 4, rect.height - 14);
};

const drawPauseMenu = (ctx, state, layout) => {
  if (state.phase !== 'paused') return;

  ctx.fillStyle = 'rgba(20, 17, 14, 0.65)';
  ctx.fillRect(0, 0, layout.width, layout.height);

  const card = layout.pauseMenuCard;
  ctx.fillStyle = 'rgba(58, 40, 30, 0.96)';
  ctx.fillRect(card.x, card.y, card.width, card.height);
  ctx.strokeStyle = '#d8a442';
  ctx.lineWidth = 2;
  ctx.strokeRect(card.x + 1, card.y + 1, card.width - 2, card.height - 2);

  ctx.fillStyle = '#f3dfb6';
  ctx.font = 'bold 22px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('游戏暂停', layout.width / 2, card.y + 36);

  const drawMenuButton = (rect, label, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
    ctx.strokeStyle = 'rgba(245, 223, 184, 0.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(rect.x + 1, rect.y + 1, rect.width - 2, rect.height - 2);
    ctx.fillStyle = '#f3dfb6';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, label, rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width - 18);
  };

  drawMenuButton(layout.pauseResumeButton, '继续游戏', '#5a7a3a');
  drawMenuButton(layout.pauseExitButton, '退出', '#7a2a28');
};

const drawResultOverlay = (ctx, state, layout) => {
  if (state.scene !== 'win' && state.scene !== 'lose') return;

  const isEndless = state.endless && state.endless.isEndless;
  const nextLevel = getNextLevelConfig(state.currentLevelId);

  ctx.fillStyle = 'rgba(20, 17, 14, 0.72)';
  ctx.fillRect(0, 0, layout.width, layout.height);

  ctx.fillStyle = '#f5dfb7';
  ctx.font = 'bold 34px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  if (isEndless) {
    drawFittedText(ctx, '无尽模式结束', layout.width / 2, layout.height / 2 - 60, layout.width - 40);
    
    ctx.fillStyle = '#d0b58b';
    ctx.font = '18px sans-serif';
    drawFittedText(ctx, `坚持到第 ${state.waves.index} 波`, layout.width / 2, layout.height / 2 - 20, layout.width - 40);
    
    const bestWave = state.progress.endless && state.progress.endless.bestWave;
    if (bestWave > 0) {
      ctx.font = '14px sans-serif';
      drawFittedText(ctx, `历史最高：第 ${bestWave} 波`, layout.width / 2, layout.height / 2 + 10, layout.width - 40);
    }
    
    drawButton(ctx, layout.resultNextButton, '再来一次', '', false);
    drawButton(ctx, layout.restartButton, '', '', true); // 隐藏
    drawButton(ctx, layout.resultLevelButton, '返回主页', '', false);
  } else {
    drawFittedText(ctx, state.scene === 'win' ? '守护成功' : '阿斗失守', layout.width / 2, layout.height / 2 - 42, layout.width - 40);

    ctx.fillStyle = '#d0b58b';
    ctx.font = '15px sans-serif';
    drawFittedText(ctx, `${state.level.name} · ${state.scene === 'win' ? '可以继续推进' : '调整部署再来'}`, layout.width / 2, layout.height / 2 + 2, layout.width - 40);

    if (state.scene === 'win' && nextLevel) {
      drawButton(ctx, layout.resultNextButton, '下一关', nextLevel.name, false);
      drawButton(ctx, layout.restartButton, '重试本关', '', false);
    } else {
      drawButton(ctx, layout.resultNextButton, '重试本关', '', false);
    }

    drawButton(ctx, layout.resultLevelButton, '返回选关', '', false);
  }
};

const drawRankHud = (ctx, state, layout) => {
  const isEndless = state.endless && state.endless.isEndless;
  if (isEndless) return;

  const rankData = state.rank || { rank: 1, stars: 0, score: 0 };
  const playerRank = getRankById(rankData.rank);

  const rankWidth = Math.min(180, layout.hud.width * 0.42);
  const rankHeight = 36;
  const rankY = layout.hud.y + layout.hud.height + 4;

  // Player rank on the left
  drawRankProgress(ctx, playerRank, rankData.stars, rankData.score, layout.hud.x, rankY, rankWidth);

  // AI opponent rank on the right (simulated)
  if (state.ai) {
    const aiRank = getRankById(state.ai.rankLevel || 1);
    const aiScore = state.ai.rankScore || 0;
    const aiStars = state.ai.rankStars || 0;
    drawRankProgress(ctx, aiRank, aiStars, aiScore, layout.hud.x + layout.hud.width - rankWidth, rankY, rankWidth);
  }
};

export const drawHud = (ctx, state, layout) => {
  ctx.fillStyle = 'rgba(42, 31, 23, 0.76)';
  ctx.fillRect(layout.hud.x, layout.hud.y, layout.hud.width, layout.hud.height);

  ctx.fillStyle = '#f3dfb6';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`包子 ${state.baozi}`, layout.hud.x + 12, layout.hud.y + 10);

  ctx.fillStyle = '#c8b189';
  ctx.font = '13px sans-serif';
  drawFittedText(ctx, `${state.level.name} · ${getWaveLabel(state, state.level.waves)}`, layout.hud.x + 12, layout.hud.y + 38, layout.hud.width - 190);

  const currentRecruitCost = getRecruitCost(state.recruitCount || 0);
  const disabled = state.baozi < currentRecruitCost;
  drawButton(ctx, layout.recruitButton, '征兵', `${currentRecruitCost} 包子 / 五连`, disabled);
  drawItemButtons(ctx, state, layout);
  drawFragmentBar(ctx, state, layout);
  drawAdouHp(ctx, state, layout);
  drawUnitInfo(ctx, state, layout);
  drawActionText(ctx, state, layout);
  drawTutorial(ctx, state, layout);
  drawToast(ctx, state, layout);
  drawRankHud(ctx, state, layout);
  drawPauseButton(ctx, state, layout);
  drawPauseMenu(ctx, state, layout);
  drawResultOverlay(ctx, state, layout);
};
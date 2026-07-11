import { itemOrder, getItemConfig } from '../config/items';
import { beginDrag, cancelDrag, endDrag, getCellUnitId, goHome, mergeUnits, moveDrag, recruitUnit, useItemCommand } from '../core/commands';
import { getBenchItemRect, getBoardDropHint, hitBenchIndex, hitBoardCell, pointInRect } from '../systems/board';
import { drawBoard } from '../ui/drawBoard';
import { drawEnemies } from '../ui/drawEnemies';
import { drawEffects } from '../ui/drawEffects';
import { drawHud } from '../ui/drawHud';
import { drawUnits } from '../ui/drawUnits';
import { gameNetwork } from '../network/gameNetwork';
import { socketClient } from '../network/socketClient';
import { chatPanel } from '../ui/chatPanel';
import { quickEmote } from '../ui/quickEmote';

const getBoardUnitAtPoint = (state, layout, point) => {
  const key = hitBoardCell(layout, point);
  if (!key) return null;

  const unitId = getCellUnitId(state, key);

  return unitId ? { unitId, cellKey: key } : null;
};

const getBenchItemAtPoint = (state, layout, point) => {
  const index = hitBenchIndex(layout, point, state.bench.length);
  if (index < 0) return null;

  const itemId = state.bench[index];
  const rect = getBenchItemRect(layout, index);

  return itemId ? { itemId, index, rect } : null;
};

const getItemButtonAtPoint = (layout, point) => {
  const index = layout.itemButtons.findIndex((rect) => pointInRect(point, rect));
  if (index < 0) return null;

  const itemId = itemOrder[index];
  return itemId ? { itemId, index } : null;
};

const updateHover = (state, layout, point) => {
  const targetCellKey = hitBoardCell(layout, point);
  state.ui.hoverCellKey = targetCellKey;
  state.ui.placementHint = state.drag
    ? getBoardDropHint(state, state.drag.itemId, targetCellKey)
    : null;
};

const clearHover = (state) => {
  state.ui.hoverCellKey = null;
  state.ui.placementHint = null;
};

const handleStart = (state, layout, point) => {
  // 处理暂停菜单交互
  if (state.phase === 'paused') {
    if (pointInRect(point, layout.pauseResumeButton)) {
      state.phase = 'playing';
      state.drag = null;
      return true;
    }
    if (pointInRect(point, layout.pauseExitButton)) {
      goHome(state);
      return true;
    }
    return true;
  }

  if (state.phase !== 'playing') return true;

  // 处理暂停按钮点击
  if (pointInRect(point, layout.pauseButton)) {
    state.phase = 'paused';
    state.drag = null;
    return true;
  }

  const itemHit = getItemButtonAtPoint(layout, point);
  if (itemHit) {
    const itemConfig = getItemConfig(itemHit.itemId);
    // 碎片道具需要拖拽使用，其他道具直接使用
    if (itemConfig && itemConfig.type === 'fragment') {
      beginDrag(state, itemHit.itemId, { type: 'item', itemId: itemHit.itemId }, point);
    } else {
      useItemCommand(state, layout, itemHit.itemId);
    }
    return true;
  }

  if (pointInRect(point, layout.recruitButton)) {
    recruitUnit(state);
    return true;
  }

  const benchHit = getBenchItemAtPoint(state, layout, point);
  if (benchHit) {
    beginDrag(state, benchHit.itemId, { type: 'bench', index: benchHit.index }, point);
    return true;
  }

  const boardHit = getBoardUnitAtPoint(state, layout, point);
  if (boardHit) {
    state.ui.selectedUnitId = boardHit.unitId;
    beginDrag(state, boardHit.unitId, { type: 'board', cellKey: boardHit.cellKey }, point);
    return true;
  }

  state.ui.selectedUnitId = null;
  return true;
};

const handleMove = (state, layout, point) => {
  moveDrag(state, point);
  updateHover(state, layout, point);
  return true;
};

const handleEnd = (state, layout, point) => {
  const targetCellKey = hitBoardCell(layout, point);

  if (targetCellKey) {
    if (!endDrag(state, targetCellKey)) {
      cancelDrag(state);
    }
  } else {
    const benchHit = getBenchItemAtPoint(state, layout, point);
    if (benchHit && state.drag && state.drag.source.type === 'bench') {
      const sourceUnit = state.units[state.drag.itemId];
      const targetUnit = state.units[benchHit.itemId];
      if (sourceUnit && targetUnit && sourceUnit.id !== targetUnit.id) {
        mergeUnits(state, state.drag.itemId, benchHit.itemId);
      }
    }
    cancelDrag(state);
  }

  clearHover(state);
  return true;
};

export const battleScene = {
  init(state) {
    // 如果是网络对战模式，设置网络事件监听
    if (gameNetwork.isOnline()) {
      this.setupNetworkListeners(state);
    }
  },

  dispose() {
    // 离开对局场景时清理联机监听
    gameNetwork.clearBattleListeners();
  },

  setupNetworkListeners(state) {
    // 监听对手操作
    gameNetwork.onOpponentAction((action, timestamp) => {
      this.handleOpponentAction(state, action, timestamp);
    });

    // 监听对手断线
    gameNetwork.onOpponentDisconnected(() => {
      state.ui.toast = '对手已断线，等待重连...';
      state.ui.toastMs = 999999;
    });

    // 监听对手重连
    gameNetwork.onOpponentReconnected(() => {
      state.ui.toast = '对手已重连';
      state.ui.toastMs = 2000;
    });

    // 监听游戏结束
    gameNetwork.onGameEnded((data) => {
      this.handleGameEnd(state, data);
    });

    // 监听聊天消息
    gameNetwork.onChatMessage((data) => {
      chatPanel.receiveMessage(data);
    });

    // 监听表情消息
    gameNetwork.onEmote((data) => {
      quickEmote.receiveEmote(data);
      chatPanel.receiveEmote(data);
    });
  },

  handleOpponentAction(state, action, timestamp) {
    // 初始化对手状态（如果还没有）
    if (!state.opponentState) {
      state.opponentState = {
        units: {},
        board: { cells: {} },
        bench: [],
        lastAction: null,
        actionTime: 0,
      };
    }

    const opponentState = state.opponentState;

    // 根据对手操作类型执行相应动作
    switch (action.type) {
      case 'recruit':
        // 对手征兵 - 在对手区域显示征兵动画
        opponentState.lastAction = {
          type: 'recruit',
          time: Date.now(),
          message: '对手征兵',
        };
        console.log('对手征兵');
        break;

      case 'deploy':
        // 对手部署单位 - 更新对手棋盘状态
        if (action.unitId && action.targetCellKey) {
          // 从对手板凳移除
          opponentState.bench = opponentState.bench.filter(id => id !== action.unitId);

          // 部署到棋盘
          opponentState.board.cells[action.targetCellKey] = {
            unitId: action.unitId,
            unitType: action.unitType || 'unknown',
          };

          opponentState.lastAction = {
            type: 'deploy',
            time: Date.now(),
            unitId: action.unitId,
            cellKey: action.targetCellKey,
            message: `对手部署单位到 ${action.targetCellKey}`,
          };

          console.log('对手部署单位:', action.unitId, '到', action.targetCellKey);
        }
        break;

      case 'merge':
        // 对手合成单位 - 更新对手棋盘状态
        if (action.sourceUnitId && action.targetUnitId) {
          // 移除源单位
          delete opponentState.units[action.sourceUnitId];

          // 更新目标单位（合成后的新单位）
          if (opponentState.units[action.targetUnitId]) {
            opponentState.units[action.targetUnitId].level =
              (opponentState.units[action.targetUnitId].level || 1) + 1;
            opponentState.units[action.targetUnitId].mergedAt = Date.now();
          }

          opponentState.lastAction = {
            type: 'merge',
            time: Date.now(),
            sourceUnitId: action.sourceUnitId,
            targetUnitId: action.targetUnitId,
            message: '对手合成单位',
          };

          console.log('对手合成单位:', action.sourceUnitId, '和', action.targetUnitId);
        }
        break;
    }

    // 更新动作时间戳
    opponentState.actionTime = timestamp;
  },

  handleGameEnd(state, data) {
    const isWinner = data.winner === state.userId;
    state.scene = isWinner ? 'win' : 'lose';
    state.result = {
      isWin: isWinner,
      rankChange: isWinner ? data.player1ScoreChange : data.player2ScoreChange,
      newScore: isWinner ? data.player1NewScore : data.player2NewScore,
    };

    // 清理网络状态
    gameNetwork.cleanup();
    socketClient.disconnect();
  },

  draw(ctx, state, layout) {
    drawBoard(ctx, state, layout);
    drawEnemies(ctx, state, layout);
    drawUnits(ctx, state, layout);
    drawEffects(ctx, state, layout);
    drawHud(ctx, state, layout);

    // 网络对战模式下显示对手信息
    if (gameNetwork.isOnline()) {
      this.drawOpponentInfo(ctx, state, layout);
      // 绘制快捷表情按钮
      quickEmote.draw(ctx, layout);
      // 绘制聊天面板
      chatPanel.draw(ctx, layout);
    }
  },

  drawOpponentInfo(ctx, state, layout) {
    const opponent = gameNetwork.getOpponent();
    if (!opponent) return;

    // 绘制对手信息背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(layout.width - 160, 10, 150, 70);

    // 绘制对手昵称
    ctx.fillStyle = '#f3dfb6';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`对手: ${opponent.nickname}`, layout.width - 20, 30);

    // 绘制对手段位
    ctx.font = '12px sans-serif';
    ctx.fillText(`段位: ${opponent.rank}`, layout.width - 20, 50);

    // 显示对手最新操作（如果有）
    if (state.opponentState && state.opponentState.lastAction) {
      const lastAction = state.opponentState.lastAction;
      const timeSinceAction = Date.now() - lastAction.time;

      // 只显示3秒内的操作
      if (timeSinceAction < 3000) {
        ctx.fillStyle = 'rgba(255, 215, 0, 0.9)';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(lastAction.message, layout.width - 20, 70);
      }
    }
  },

  handleTouch(state, layout, point, type) {
    // 网络对战模式下处理聊天和表情交互
    if (gameNetwork.isOnline() && type === 'start') {
      // 优先处理聊天面板
      if (chatPanel.handleTouch(point, layout)) {
        return true;
      }
      // 处理快捷表情
      if (quickEmote.handleTouch(point, layout)) {
        return true;
      }
    }

    if (type === 'start') return handleStart(state, layout, point);
    if (type === 'move') return handleMove(state, layout, point);
    if (type === 'end') return handleEnd(state, layout, point);
    if (type === 'cancel') {
      cancelDrag(state);
      clearHover(state);
      return true;
    }

    return true;
  },
};
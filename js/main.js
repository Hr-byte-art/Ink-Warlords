import { getViewport, resizeCanvas } from './render';
import { tickGame } from './core/loop';
import { createInitialGameState } from './core/state';
import { loadProgress } from './core/progress';
import { bindTouchInput } from './input/touch';
import { createLayout } from './systems/board';
import { setupShare } from './platform/share';
import { drawGame } from './ui/drawGame';
import { getScene } from './scenes/registry';
import { login, isLogin } from './api/auth';

const FRAME_LIMIT_MS = 48;

export default function Main() {
  this.aniId = 0;
  this.lastTime = Date.now();
  this.running = false;
  this.state = createInitialGameState(undefined, { progress: loadProgress() });
  this.layout = createLayout(getViewport());
  this.lastScene = null;

  this.bindAppLifecycle();
  setupShare();
  bindTouchInput({
    state: this.state,
    getLayout: () => this.layout,
  });

  this.start();
}

Main.prototype.bindAppLifecycle = function bindAppLifecycle() {
  wx.onShow(() => this.resume());
  wx.onHide(() => this.pause());

  if (wx.onWindowResize) {
    wx.onWindowResize(() => {
      resizeCanvas();
      this.layout = createLayout(getViewport());
    });
  }

  // 启动时自动登录（静默）
  if (!isLogin()) {
    login().catch(() => {
      // 登录失败不影响游戏运行
    });
  }
};

Main.prototype.start = function start() {
  this.resume();
};

Main.prototype.pause = function pause() {
  this.running = false;
  cancelAnimationFrame(this.aniId);
};

Main.prototype.resume = function resume() {
  if (this.running) return;

  this.running = true;
  this.lastTime = Date.now();
  this.loop();
};

Main.prototype.loop = function loop() {
  if (!this.running) return;

  const now = Date.now();
  const deltaMs = Math.min(now - this.lastTime, FRAME_LIMIT_MS);
  this.lastTime = now;

  // 检测场景变化：先卸载旧场景监听，再重算布局并初始化新场景
  if (this.state.scene !== this.lastScene) {
    const prevScene = getScene(this.lastScene);
    const nextScene = getScene(this.state.scene);

    if (this.lastScene && prevScene && prevScene.dispose) {
      prevScene.dispose(this.state);
    }

    this.lastScene = this.state.scene;

    if (this.state.scene === 'playing' && this.state.level && this.state.level.board) {
      const boardSize = {
        rows: this.state.level.board.rows || 5,
        cols: this.state.level.board.cols || 8,
      };
      const isSingleBoard = this.state.endless && this.state.endless.isEndless;
      this.layout = createLayout(getViewport(), boardSize, isSingleBoard);
    } else {
      this.layout = createLayout(getViewport());
    }

    if (nextScene && nextScene.init) {
      nextScene.init(this.state);
    }
  }

  tickGame(this.state, this.layout, deltaMs);
  drawGame(this.state, this.layout);

  this.aniId = requestAnimationFrame(this.loop.bind(this));
};

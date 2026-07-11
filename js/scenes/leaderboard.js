import { fetchLeaderboard } from '../api/leaderboardApi';
import { fetchRankLeaderboard } from '../api/rankApi';
import { drawRankBadgeSmall } from '../ui/drawBadge';
import { getRankById } from '../config/rank';
import { pointInRect } from '../systems/board';
import { drawFittedText } from '../ui/text';

const drawButton = (ctx, rect, label) => {
  ctx.fillStyle = '#8a3029';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = 'rgba(245, 223, 184, 0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x + 1, rect.y + 1, rect.width - 2, rect.height - 2);

  ctx.fillStyle = '#f3dfb6';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawFittedText(ctx, label, rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width - 18);
};

const loadLeaderboardData = (state, tab) => {
  if (state.leaderboard && state.leaderboard.loading) return;

  state.leaderboard = { loading: true, tab: tab || 'endless' };

  if (tab === 'rank') {
    fetchRankLeaderboard(1, 50).then((data) => {
      state.leaderboard = data;
      state.leaderboard.tab = 'rank';
    }).catch(() => {
      state.leaderboard = { entries: [], total: 0, tab: 'rank' };
    });
  } else {
    fetchLeaderboard(1, 50).then((data) => {
      state.leaderboard = data;
      state.leaderboard.tab = 'endless';
    }).catch(() => {
      state.leaderboard = { entries: [], total: 0, tab: 'endless' };
    });
  }
};

export const leaderboardScene = {
  init(state) {
    // 进入排行榜时主动拉取默认无尽榜；先清空残留避免旧 loading 卡住 guard。
    // 否则初次进入没人触发加载，会永远停在"加载中"，直到手动点 tab 才恢复。
    state.leaderboard = null;
    loadLeaderboardData(state, 'endless');
  },

  draw(ctx, state, layout) {
    ctx.fillStyle = '#4b2e24';
    ctx.font = 'bold 32px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, '排行榜', layout.width / 2, layout.height * 0.12, layout.width - 36);

    // Tab buttons
    const tabY = layout.height * 0.16;
    const tabWidth = 100;
    const tabHeight = 32;
    const activeTab = state.leaderboard && state.leaderboard.tab === 'rank' ? 'rank' : 'endless';

    // Endless tab
    ctx.fillStyle = activeTab === 'endless' ? '#8a3029' : 'rgba(84, 78, 70, 0.65)';
    ctx.fillRect(layout.width / 2 - tabWidth - 10, tabY, tabWidth, tabHeight);
    ctx.fillStyle = activeTab === 'endless' ? '#f3dfb6' : 'rgba(232, 221, 201, 0.55)';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, '无尽榜', layout.width / 2 - tabWidth / 2 - 10, tabY + tabHeight / 2, tabWidth - 20);

    // Rank tab
    ctx.fillStyle = activeTab === 'rank' ? '#8a3029' : 'rgba(84, 78, 70, 0.65)';
    ctx.fillRect(layout.width / 2 + 10, tabY, tabWidth, tabHeight);
    ctx.fillStyle = activeTab === 'rank' ? '#f3dfb6' : 'rgba(232, 221, 201, 0.55)';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, '段位榜', layout.width / 2 + tabWidth / 2 + 10, tabY + tabHeight / 2, tabWidth - 20);

    // 返回按钮属于常驻 UI，须在 loading / 空数据的 early return 之前绘制，
    // 否则未登录（空数据）时按钮不会画出来，用户会卡在排行榜出不去。
    drawButton(ctx, layout.leaderboardBackButton, '返回');

    if (!state.leaderboard || state.leaderboard.loading) {
      ctx.fillStyle = '#7b3a2d';
      ctx.font = '20px sans-serif';
      ctx.fillText('加载中...', layout.width / 2, layout.height * 0.5);
      return;
    }

    if (!state.leaderboard.entries || state.leaderboard.entries.length === 0) {
      ctx.fillStyle = '#7b3a2d';
      ctx.font = '18px sans-serif';
      const emptyText = activeTab === 'rank' ? '暂无数据，快去1v1对战吧！' : '暂无数据，快去挑战无尽模式吧！';
      ctx.fillText(emptyText, layout.width / 2, layout.height * 0.5);
      return;
    }

    const startY = layout.height * 0.22;
    const rowHeight = 48;
    const rowWidth = layout.width - 40;
    const rowX = 20;
    const maxVisible = Math.min(state.leaderboard.entries.length, Math.floor((layout.height * 0.65) / rowHeight));

    for (let i = 0; i < maxVisible; i += 1) {
      const entry = state.leaderboard.entries[i];
      const y = startY + i * rowHeight;

      ctx.fillStyle = i % 2 === 0 ? 'rgba(139, 48, 41, 0.3)' : 'rgba(139, 48, 41, 0.15)';
      ctx.fillRect(rowX, y, rowWidth, rowHeight - 4);

      if (activeTab === 'rank') {
        // Rank badge
        const rankData = getRankById(entry.rankLevel);
        if (rankData) {
          drawRankBadgeSmall(ctx, rankData, rowX + 6, y + 9, 24);
        }

        // Rank position
        ctx.fillStyle = i < 3 ? '#ffd700' : '#f3dfb6';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`#${i + 1}`, rowX + 36, y + rowHeight / 2 - 4);

        // Title (rank name + nickname)
        ctx.fillStyle = '#f3dfb6';
        ctx.font = '13px sans-serif';
        const title = entry.nickname || `玩家${entry.user_id}`;
        drawFittedText(ctx, title, rowX + 60, y + rowHeight / 2 - 4, 100);

        // Score on the right
        ctx.fillStyle = '#f7e5bf';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`${entry.score}分`, rowX + rowWidth - 10, y + rowHeight / 2 - 4);

        // Wins below
        ctx.fillStyle = '#7b3a2d';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`${entry.wins || 0}胜`, rowX + rowWidth - 10, y + rowHeight / 2 + 14);
      } else {
        // Original endless display
        ctx.fillStyle = i < 3 ? '#ffd700' : '#f3dfb6';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`#${entry.rank}`, rowX + 10, y + rowHeight / 2);

        ctx.fillStyle = '#f3dfb6';
        ctx.font = '14px sans-serif';
        drawFittedText(ctx, entry.nickname, rowX + 60, y + rowHeight / 2, 120);

        ctx.fillStyle = '#7b3a2d';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`${entry.best_wave} 波`, rowX + rowWidth - 10, y + rowHeight / 2);
      }
    }
  },

  handleTouch(state, layout, point, type) {
    if (type !== 'start') return true;

    // Check tab clicks
    const tabY = layout.height * 0.16;
    const tabWidth = 100;
    const tabHeight = 32;
    const endlessTabRect = { x: layout.width / 2 - tabWidth - 10, y: tabY, width: tabWidth, height: tabHeight };
    const rankTabRect = { x: layout.width / 2 + 10, y: tabY, width: tabWidth, height: tabHeight };

    if (pointInRect(point, endlessTabRect)) {
      loadLeaderboardData(state, 'endless');
      return true;
    }
    if (pointInRect(point, rankTabRect)) {
      loadLeaderboardData(state, 'rank');
      return true;
    }

    if (pointInRect(point, layout.leaderboardBackButton)) {
      state.scene = 'home';
      state.drag = null;
      return true;
    }

    loadLeaderboardData(state, state.leaderboard && state.leaderboard.tab);
    return true;
  },
};

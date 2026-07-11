// 快捷表情按钮
import { gameNetwork } from '../network/gameNetwork';

const QUICK_EMOTES = [
  { id: 'thumbsup', icon: '👍', name: '点赞' },
  { id: 'smile', icon: '😊', name: '微笑' },
  { id: 'fire', icon: '🔥', name: '厉害' },
  { id: 'victory', icon: '✌️', name: '胜利' },
];

export class QuickEmote {
  constructor() {
    this.visible = false;
    this.emotes = QUICK_EMOTES;
    this.showAnimation = null;
  }

  toggle() {
    this.visible = !this.visible;
  }

  sendEmote(emoteId) {
    const emote = this.emotes.find(e => e.id === emoteId);
    if (!emote) return;

    gameNetwork.sendEmote(emoteId);
    this.visible = false;

    // 显示发送动画
    this.showAnimation = {
      emote: emote,
      startTime: Date.now(),
      duration: 1500,
    };
  }

  receiveEmote(data) {
    const emote = this.emotes.find(e => e.id === data.emoteId);
    if (!emote) return;

    // 显示接收动画
    this.showAnimation = {
      emote: emote,
      sender: data.senderName || '对手',
      startTime: Date.now(),
      duration: 1500,
    };
  }

  draw(ctx, layout) {
    // 绘制快捷表情按钮
    if (gameNetwork.isOnline()) {
      this.drawQuickEmoteButton(ctx, layout);
    }

    // 绘制表情选择面板
    if (this.visible) {
      this.drawEmotePanel(ctx, layout);
    }

    // 绘制表情动画
    if (this.showAnimation) {
      this.drawEmoteAnimation(ctx, layout);
    }
  }

  drawQuickEmoteButton(ctx, layout) {
    const buttonX = layout.width - 60;
    const buttonY = layout.height - 100;
    const buttonSize = 50;

    // 按钮背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.arc(buttonX, buttonY, buttonSize / 2, 0, Math.PI * 2);
    ctx.fill();

    // 按钮图标
    ctx.fillStyle = '#fff';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('😊', buttonX, buttonY);
  }

  drawEmotePanel(ctx, layout) {
    const panelX = layout.width - 220;
    const panelY = layout.height - 200;
    const panelWidth = 200;
    const panelHeight = 80;

    // 面板背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

    // 绘制表情按钮
    const emoteSize = 40;
    const padding = 10;
    const startX = panelX + padding;
    const startY = panelY + (panelHeight - emoteSize) / 2;

    this.emotes.forEach((emote, idx) => {
      const emoteX = startX + idx * (emoteSize + padding);

      // 表情背景
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fillRect(emoteX, startY, emoteSize, emoteSize);

      // 表情图标
      ctx.fillStyle = '#fff';
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(emote.icon, emoteX + emoteSize / 2, startY + emoteSize / 2);
    });
  }

  drawEmoteAnimation(ctx, layout) {
    const now = Date.now();
    const elapsed = now - this.showAnimation.startTime;

    if (elapsed > this.showAnimation.duration) {
      this.showAnimation = null;
      return;
    }

    const progress = elapsed / this.showAnimation.duration;
    const alpha = 1 - progress;
    const scale = 1 + progress * 0.5;
    const yOffset = -progress * 50;

    const centerX = layout.width / 2;
    const centerY = layout.height / 2 + yOffset;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(centerX, centerY);
    ctx.scale(scale, scale);

    // 绘制表情
    ctx.font = '60px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.showAnimation.emote.icon, 0, 0);

    // 绘制发送者名称
    if (this.showAnimation.sender) {
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(this.showAnimation.sender, 0, 50);
    }

    ctx.restore();
  }

  handleTouch(point, layout) {
    // 检查快捷表情按钮
    const buttonX = layout.width - 60;
    const buttonY = layout.height - 100;
    const buttonSize = 50;

    const distance = Math.sqrt(
      Math.pow(point.x - buttonX, 2) + Math.pow(point.y - buttonY, 2)
    );

    if (distance <= buttonSize / 2) {
      this.toggle();
      return true;
    }

    // 检查表情面板
    if (this.visible) {
      const panelX = layout.width - 220;
      const panelY = layout.height - 200;
      const panelWidth = 200;
      const panelHeight = 80;

      if (point.x >= panelX && point.x <= panelX + panelWidth &&
          point.y >= panelY && point.y <= panelY + panelHeight) {
        
        const emoteSize = 40;
        const padding = 10;
        const startX = panelX + padding;
        const startY = panelY + (panelHeight - emoteSize) / 2;

        for (let idx = 0; idx < this.emotes.length; idx++) {
          const emoteX = startX + idx * (emoteSize + padding);

          if (point.x >= emoteX && point.x <= emoteX + emoteSize &&
              point.y >= startY && point.y <= startY + emoteSize) {
            this.sendEmote(this.emotes[idx].id);
            return true;
          }
        }

        return true;
      }

      // 点击面板外关闭
      this.visible = false;
    }

    return false;
  }
}

export const quickEmote = new QuickEmote();

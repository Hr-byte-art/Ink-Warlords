// 聊天面板UI
import { gameNetwork } from '../network/gameNetwork';

// 表情配置
const EMOTES = [
  { id: 'smile', name: '微笑', icon: '😊' },
  { id: 'laugh', name: '大笑', icon: '😂' },
  { id: 'thumbsup', name: '点赞', icon: '👍' },
  { id: 'clap', name: '鼓掌', icon: '👏' },
  { id: 'think', name: '思考', icon: '🤔' },
  { id: 'surprised', name: '惊讶', icon: '😮' },
  { id: 'sad', name: '难过', icon: '😢' },
  { id: 'angry', name: '生气', icon: '😠' },
  { id: 'cool', name: '酷', icon: '😎' },
  { id: 'heart', name: '爱心', icon: '❤️' },
  { id: 'fire', name: '厉害', icon: '🔥' },
  { id: 'victory', name: '胜利', icon: '✌️' },
];

export class ChatPanel {
  constructor() {
    this.visible = false;
    this.emotePanelVisible = false;
    this.messages = [];
    this.maxMessages = 50;
    this.inputText = '';
    this.showEmotePicker = false;
  }

  toggle() {
    this.visible = !this.visible;
    if (!this.visible) {
      this.emotePanelVisible = false;
    }
  }

  toggleEmotePanel() {
    this.emotePanelVisible = !this.emotePanelVisible;
  }

  sendMessage(text) {
    if (!text.trim()) return;
    
    const message = {
      type: 'text',
      text: text.trim(),
      sender: 'me',
      timestamp: Date.now(),
    };

    this.messages.push(message);
    this.trimMessages();
    gameNetwork.sendChatMessage(text.trim());
    this.inputText = '';
  }

  sendEmote(emoteId) {
    const emote = EMOTES.find(e => e.id === emoteId);
    if (!emote) return;

    const message = {
      type: 'emote',
      emote: emote,
      sender: 'me',
      timestamp: Date.now(),
    };

    this.messages.push(message);
    this.trimMessages();
    gameNetwork.sendEmote(emoteId);
    this.emotePanelVisible = false;
  }

  receiveMessage(data) {
    const message = {
      type: 'text',
      text: data.text,
      sender: 'opponent',
      senderName: data.senderName || '对手',
      timestamp: data.timestamp || Date.now(),
    };

    this.messages.push(message);
    this.trimMessages();
  }

  receiveEmote(data) {
    const emote = EMOTES.find(e => e.id === data.emoteId);
    if (!emote) return;

    const message = {
      type: 'emote',
      emote: emote,
      sender: 'opponent',
      senderName: data.senderName || '对手',
      timestamp: data.timestamp || Date.now(),
    };

    this.messages.push(message);
    this.trimMessages();
  }

  trimMessages() {
    if (this.messages.length > this.maxMessages) {
      this.messages = this.messages.slice(-this.maxMessages);
    }
  }

  draw(ctx, layout) {
    if (!this.visible) return;

    const panelX = layout.width - 320;
    const panelY = 80;
    const panelWidth = 300;
    const panelHeight = 400;

    // 绘制面板背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

    // 绘制标题
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('聊天', panelX + 10, panelY + 25);

    // 绘制关闭按钮
    ctx.fillStyle = '#ff4444';
    ctx.fillRect(panelX + panelWidth - 30, panelY + 10, 20, 20);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('×', panelX + panelWidth - 20, panelY + 24);

    // 绘制消息区域
    const messageAreaY = panelY + 40;
    const messageAreaHeight = 250;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(panelX + 10, messageAreaY, panelWidth - 20, messageAreaHeight);

    // 绘制消息
    ctx.textAlign = 'left';
    let messageY = messageAreaY + 10;
    const visibleMessages = this.messages.slice(-10); // 只显示最近10条

    visibleMessages.forEach(msg => {
      if (msg.type === 'text') {
        // 文本消息
        ctx.fillStyle = msg.sender === 'me' ? '#4CAF50' : '#2196F3';
        ctx.font = 'bold 12px sans-serif';
        const senderName = msg.sender === 'me' ? '我' : msg.senderName;
        ctx.fillText(`${senderName}:`, panelX + 15, messageY);
        
        ctx.fillStyle = '#fff';
        ctx.font = '12px sans-serif';
        const textLines = this.wrapText(ctx, msg.text, panelWidth - 40);
        textLines.forEach((line, idx) => {
          ctx.fillText(line, panelX + 15, messageY + 15 + idx * 15);
        });
        messageY += 15 + textLines.length * 15 + 5;
      } else if (msg.type === 'emote') {
        // 表情消息
        ctx.fillStyle = msg.sender === 'me' ? '#4CAF50' : '#2196F3';
        ctx.font = 'bold 12px sans-serif';
        const senderName = msg.sender === 'me' ? '我' : msg.senderName;
        ctx.fillText(`${senderName}:`, panelX + 15, messageY);
        
        ctx.font = '24px sans-serif';
        ctx.fillText(msg.emote.icon, panelX + 15, messageY + 25);
        messageY += 40;
      }
    });

    // 绘制输入区域
    const inputY = panelY + panelHeight - 100;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(panelX + 10, inputY, panelWidth - 20, 30);
    
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    if (this.inputText) {
      ctx.fillText(this.inputText, panelX + 15, inputY + 20);
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillText('输入消息...', panelX + 15, inputY + 20);
    }

    // 绘制发送按钮
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(panelX + panelWidth - 70, inputY, 60, 30);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('发送', panelX + panelWidth - 40, inputY + 20);

    // 绘制表情按钮
    ctx.fillStyle = '#2196F3';
    ctx.fillRect(panelX + 10, inputY + 40, 60, 30);
    ctx.fillStyle = '#fff';
    ctx.font = '14px sans-serif';
    ctx.fillText('😊', panelX + 40, inputY + 60);

    // 绘制表情面板
    if (this.emotePanelVisible) {
      this.drawEmotePanel(ctx, panelX, inputY - 150, panelWidth - 20, 140);
    }
  }

  drawEmotePanel(ctx, x, y, width, height) {
    // 表情面板背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);

    // 绘制表情
    const cols = 6;
    const emoteSize = 40;
    const padding = 10;
    const startX = x + padding;
    const startY = y + padding;

    EMOTES.forEach((emote, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const emoteX = startX + col * (emoteSize + padding);
      const emoteY = startY + row * (emoteSize + padding);

      // 表情背景
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fillRect(emoteX, emoteY, emoteSize, emoteSize);

      // 表情图标
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(emote.icon, emoteX + emoteSize / 2, emoteY + emoteSize / 2 + 8);
    });
  }

  wrapText(ctx, text, maxWidth) {
    const words = text.split('');
    const lines = [];
    let currentLine = '';

    words.forEach(word => {
      const testLine = currentLine + word;
      const metrics = ctx.measureText(testLine);
      
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    });

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  handleTouch(point, layout) {
    if (!this.visible) return false;

    const panelX = layout.width - 320;
    const panelY = 80;
    const panelWidth = 300;
    const panelHeight = 400;

    // 检查是否在面板内
    if (point.x < panelX || point.x > panelX + panelWidth ||
        point.y < panelY || point.y > panelY + panelHeight) {
      return false;
    }

    // 关闭按钮
    if (point.x >= panelX + panelWidth - 30 && point.x <= panelX + panelWidth - 10 &&
        point.y >= panelY + 10 && point.y <= panelY + 30) {
      this.toggle();
      return true;
    }

    // 发送按钮
    const inputY = panelY + panelHeight - 100;
    if (point.x >= panelX + panelWidth - 70 && point.x <= panelX + panelWidth - 10 &&
        point.y >= inputY && point.y <= inputY + 30) {
      this.sendMessage(this.inputText);
      return true;
    }

    // 表情按钮
    if (point.x >= panelX + 10 && point.x <= panelX + 70 &&
        point.y >= inputY + 40 && point.y <= inputY + 70) {
      this.toggleEmotePanel();
      return true;
    }

    // 表情面板点击
    if (this.emotePanelVisible) {
      const emotePanelX = panelX;
      const emotePanelY = inputY - 150;
      const emotePanelWidth = panelWidth - 20;
      const emotePanelHeight = 140;

      if (point.x >= emotePanelX && point.x <= emotePanelX + emotePanelWidth &&
          point.y >= emotePanelY && point.y <= emotePanelY + emotePanelHeight) {
        
        const cols = 6;
        const emoteSize = 40;
        const padding = 10;
        const startX = emotePanelX + padding;
        const startY = emotePanelY + padding;

        for (let idx = 0; idx < EMOTES.length; idx++) {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const emoteX = startX + col * (emoteSize + padding);
          const emoteY = startY + row * (emoteSize + padding);

          if (point.x >= emoteX && point.x <= emoteX + emoteSize &&
              point.y >= emoteY && point.y <= emoteY + emoteSize) {
            this.sendEmote(EMOTES[idx].id);
            return true;
          }
        }
      }
    }

    return true;
  }

  handleInput(text) {
    this.inputText = text;
  }
}

export const chatPanel = new ChatPanel();

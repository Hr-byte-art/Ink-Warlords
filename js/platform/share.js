const defaultSharePayload = {
  title: '纸上谈兵 · 守护阿斗',
  imageUrl: '',
  query: '',
};

export const canShare = () => typeof wx !== 'undefined' && Boolean(wx.showShareMenu || wx.onShareAppMessage);

export const setupShare = (payload = {}) => {
  if (typeof wx === 'undefined') return false;

  const sharePayload = Object.assign({}, defaultSharePayload, payload);

  if (wx.showShareMenu) {
    wx.showShareMenu({ withShareTicket: true });
  }

  if (wx.onShareAppMessage) {
    wx.onShareAppMessage(() => sharePayload);
  }

  return true;
};

export const shareGame = (payload = {}) => {
  if (typeof wx === 'undefined' || !wx.shareAppMessage) {
    return { ok: false, skipped: true, reason: 'share-not-supported' };
  }

  wx.shareAppMessage(Object.assign({}, defaultSharePayload, payload));

  return { ok: true, skipped: false };
};
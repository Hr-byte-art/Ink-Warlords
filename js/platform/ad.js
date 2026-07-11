import { getAdSlot } from '../config/adSlots';

const adCache = {};

const canUseRewardedVideoAd = () => typeof wx !== 'undefined' && wx.createRewardedVideoAd;

const createRewardedAd = (slot) => {
  if (!canUseRewardedVideoAd() || !slot.enabled || !slot.adUnitId) return null;
  if (adCache[slot.id]) return adCache[slot.id];

  const ad = wx.createRewardedVideoAd({ adUnitId: slot.adUnitId });
  adCache[slot.id] = ad;
  return ad;
};

export const isAdSlotReady = (slotId) => {
  const slot = getAdSlot(slotId);
  return Boolean(slot && slot.enabled && slot.adUnitId && canUseRewardedVideoAd());
};

export const showRewardedAd = (slotId) => new Promise((resolve) => {
  const slot = getAdSlot(slotId);
  const ad = slot ? createRewardedAd(slot) : null;

  if (!slot || !ad) {
    resolve({ ok: false, skipped: true, reason: 'ad-not-configured' });
    return;
  }

  const cleanup = () => {
    ad.offClose(handleClose);
    ad.offError(handleError);
  };

  const handleClose = (result) => {
    cleanup();
    resolve({ ok: Boolean(result && result.isEnded), skipped: false, reason: result && result.isEnded ? 'completed' : 'cancelled' });
  };

  const handleError = (error) => {
    cleanup();
    resolve({ ok: false, skipped: false, reason: 'ad-error', error });
  };

  ad.onClose(handleClose);
  ad.onError(handleError);
  ad.show().catch(() => {
    ad.load()
      .then(() => ad.show())
      .catch(handleError);
  });
});
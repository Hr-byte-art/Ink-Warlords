export const tickEconomy = (state, deltaMs) => {
  if (state.ui.toastMs > 0) {
    state.ui.toastMs = Math.max(0, state.ui.toastMs - deltaMs);
  }

  if (state.ui.recentMerge) {
    state.ui.recentMerge.life -= deltaMs;
    if (state.ui.recentMerge.life <= 0) {
      state.ui.recentMerge = null;
    }
  }

  if (state.ui.actionText) {
    state.ui.actionText.life -= deltaMs;
    if (state.ui.actionText.life <= 0) {
      state.ui.actionText = null;
    }
  }
};
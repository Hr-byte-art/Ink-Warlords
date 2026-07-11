export const playFeedback = (state, type) => {
  const settings = state.settings || state.progress.settings || {};

  // 音效资源尚未接入时保持静默；调用点已统一，后续只需在这里绑定资源。
  return settings.soundEnabled !== false;
};
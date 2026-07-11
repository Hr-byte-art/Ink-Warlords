export const canvas = wx.createCanvas();
export const ctx = canvas.getContext('2d');

const readWindowSize = () => {
  const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();

  return {
    width: info.screenWidth,
    height: info.screenHeight,
  };
};

export const resizeCanvas = () => {
  const { width, height } = readWindowSize();

  canvas.width = width;
  canvas.height = height;
};

export const getViewport = () => ({
  width: canvas.width,
  height: canvas.height,
});

export const clearCanvas = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
};

resizeCanvas();
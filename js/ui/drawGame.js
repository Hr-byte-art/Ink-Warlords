import { clearCanvas, ctx } from '../render';
import { getScene } from '../scenes/registry';

const drawPaperBackground = (ctx, layout) => {
  ctx.fillStyle = '#d9c7a4';
  ctx.fillRect(0, 0, layout.width, layout.height);

  ctx.fillStyle = 'rgba(73, 55, 39, 0.05)';
  for (let y = 0; y < layout.height; y += 10) {
    for (let x = (y / 10) % 2 === 0 ? 0 : 5; x < layout.width; x += 18) {
      ctx.fillRect(x, y, 3, 2);
    }
  }

  ctx.fillStyle = 'rgba(74, 38, 28, 0.08)';
  ctx.fillRect(0, 0, layout.width, 6);
  ctx.fillRect(0, layout.height - 8, layout.width, 8);
};

export const drawGame = (state, layout) => {
  clearCanvas();
  drawPaperBackground(ctx, layout);

  const scene = getScene(state.scene);
  scene.draw(ctx, state, layout);
};
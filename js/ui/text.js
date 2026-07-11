export const fitText = (ctx, text, maxWidth) => {
  if (!text || ctx.measureText(text).width <= maxWidth) return text;

  let result = String(text);
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }

  return `${result}…`;
};

export const drawFittedText = (ctx, text, x, y, maxWidth) => {
  ctx.fillText(fitText(ctx, text, maxWidth), x, y);
};

export const drawWrappedText = (ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) => {
  const chars = String(text || '').split('');
  const lines = [];
  let line = '';

  chars.forEach((char) => {
    const nextLine = `${line}${char}`;
    if (ctx.measureText(nextLine).width > maxWidth && line) {
      lines.push(line);
      line = char;
      return;
    }

    line = nextLine;
  });

  if (line) lines.push(line);

  lines.slice(0, maxLines).forEach((item, index) => {
    const content = index === maxLines - 1 && lines.length > maxLines
      ? fitText(ctx, item, maxWidth)
      : item;
    ctx.fillText(content, x, y + index * lineHeight);
  });
};
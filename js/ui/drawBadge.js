import { getRankById } from '../config/rank';

// ---- helpers ----

/**
 * Darken a hex color string (e.g. "#CD7F32") by a factor (0-1).
 * Returns an rgb() string.
 */
function darkenColor(hex, factor = 0.55) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const dr = Math.floor(r * factor);
  const dg = Math.floor(g * factor);
  const db = Math.floor(b * factor);
  return `rgb(${dr}, ${dg}, ${db})`;
}

// ---- 1. star polygon helper ----

/**
 * Draw a 5-pointed star polygon at (cx, cy).
 * Caller should ctx.fill() / ctx.stroke() after this.
 */
export function drawStarPolygon(ctx, cx, cy, outerR, innerR) {
  const points = 5;
  ctx.beginPath();
  for (let i = 0; i < points; i++) {
    const outerAngle = (i * 2 * Math.PI) / points - Math.PI / 2;
    const innerAngle = outerAngle + Math.PI / points;

    const ox = cx + outerR * Math.cos(outerAngle);
    const oy = cy + outerR * Math.sin(outerAngle);
    const ix = cx + innerR * Math.cos(innerAngle);
    const iy = cy + innerR * Math.sin(innerAngle);

    if (i === 0) {
      ctx.moveTo(ox, oy);
    } else {
      ctx.lineTo(ox, oy);
    }
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
}

// ---- 2. full badge ----

/**
 * Draw a rank badge at (x, y) with diameter = size.
 * Circle filled with the rank's color, darker border, white shortName
 * centered inside. Rank 13 (都督) gets a golden glow.
 */
export function drawRankBadge(ctx, rank, x, y, size) {
  if (!rank) return;

  const radius = size / 2;
  const cx = x + radius;
  const cy = y + radius;

  ctx.save();

  // Golden glow for 都督 (rank 13)
  if (rank.id === 13) {
    ctx.shadowColor = 'rgba(255, 215, 0, 0.72)';
    ctx.shadowBlur = radius * 0.45;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  // Filled circle
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = rank.color;
  ctx.fill();

  ctx.restore();

  // Darker border
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = darkenColor(rank.color, 0.55);
  ctx.lineWidth = Math.max(2, radius * 0.1);
  ctx.stroke();

  // Extra golden ring for 都督
  if (rank.id === 13) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = Math.max(2, radius * 0.12);
    ctx.stroke();
  }

  // Short name — white, centered
  const fontSize = Math.floor(radius * 0.68);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(rank.shortName, cx, cy + 1);
}

// ---- 3. small badge (leaderboard inline) ----

/**
 * Small colored circle only — no text. Used inline in leaderboard rows.
 * Still gets the golden glow for rank 13.
 */
export function drawRankBadgeSmall(ctx, rank, x, y, size) {
  if (!rank) return;

  const radius = size / 2;
  const cx = x + radius;
  const cy = y + radius;

  ctx.save();

  if (rank.id === 13) {
    ctx.shadowColor = 'rgba(255, 215, 0, 0.65)';
    ctx.shadowBlur = radius * 0.4;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = rank.color;
  ctx.fill();

  ctx.restore();

  // Border
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = darkenColor(rank.color, 0.55);
  ctx.lineWidth = Math.max(1, radius * 0.1);
  ctx.stroke();

  if (rank.id === 13) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = Math.max(1, radius * 0.12);
    ctx.stroke();
  }
}

// ---- 4. star display ----

/**
 * Draw 5 star positions horizontally.
 * Filled stars use #FFD700 (golden), empty stars use #666 (gray).
 * starSize is the diameter of each star.
 */
export function drawStars(ctx, stars, x, y, starSize, gap) {
  const outerR = starSize / 2;
  const innerR = outerR * 0.4;

  for (let i = 0; i < 5; i++) {
    const sx = x + i * (starSize + gap);
    const cx = sx + outerR;
    const cy = y + outerR;

    drawStarPolygon(ctx, cx, cy, outerR, innerR);

    ctx.fillStyle = i < stars ? '#FFD700' : '#666666';
    ctx.fill();

    // Subtle stroke for definition
    ctx.strokeStyle = i < stars ? 'rgba(180, 140, 0, 0.55)' : 'rgba(80, 80, 80, 0.4)';
    ctx.lineWidth = Math.max(0.5, outerR * 0.08);
    ctx.stroke();
  }
}

// ---- 5. compact rank progress (HUD) ----

const PROGRESS_BADGE_SIZE = 28;
const PROGRESS_HEIGHT = 36;
const PROGRESS_PADDING = 8;

/**
 * Compact rank info block for the 1v1 battle HUD.
 * Layout: [badge] [rank-name + stars] ... [score]
 */
export function drawRankProgress(ctx, rank, stars, score, x, y, width) {
  if (!rank) return;

  // Subtle background panel
  ctx.fillStyle = 'rgba(42, 31, 23, 0.65)';
  ctx.fillRect(x, y, width, PROGRESS_HEIGHT);
  ctx.strokeStyle = 'rgba(245, 223, 184, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, PROGRESS_HEIGHT - 1);

  // Badge on the left, vertically centered
  const badgeY = y + (PROGRESS_HEIGHT - PROGRESS_BADGE_SIZE) / 2;
  drawRankBadge(ctx, rank, x + PROGRESS_PADDING, badgeY, PROGRESS_BADGE_SIZE);

  // Rank name
  const textX = x + PROGRESS_PADDING + PROGRESS_BADGE_SIZE + 10;
  ctx.fillStyle = '#f3dfb6';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(rank.name, textX, y + 5);

  // Stars
  const starSize = 10;
  const starGap = 3;
  drawStars(ctx, stars, textX, y + 22, starSize, starGap);

  // Score on the right
  ctx.fillStyle = '#f7e5bf';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(score), x + width - PROGRESS_PADDING, y + PROGRESS_HEIGHT / 2);
}

// ---- 6. rank title formatter ----

/**
 * Format a player's display title.
 * Normal:  [shortName]·[nickname]
 * 都督:    ★[shortName]·[nickname]★
 */
export function getRankTitle(rank, nickname) {
  if (!rank) return nickname || '';
  const base = `${rank.shortName}·${nickname}`;
  return rank.id === 13 ? `★${base}★` : `[${rank.shortName}]·${nickname}`;
}
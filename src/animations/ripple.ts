import type { PointAnimation } from './point-animation.ts';

/** A circle that spreads out from the new point and fades away. */
export function ripple({ color = '#9333ea', radius = 40, duration = 800 } = {}): PointAnimation {
  return (ctx, { x, y, elapsed }) => {
    const progress = elapsed / duration;
    if (progress >= 1) return false;
    ctx.globalAlpha = 1 - progress;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius * progress, 0, 2 * Math.PI);
    ctx.stroke();
    return true;
  };
}

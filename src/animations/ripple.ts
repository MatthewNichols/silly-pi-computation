import type { Point } from '../geometry.ts';
import type { PointAnimation } from './point-animation.ts';

export interface RippleOptions {
  /** One color for every ripple, or a function that picks a color for each point. */
  color?: string | ((point: Point) => string);
  radius?: number;
  duration?: number;
}

/** A circle that spreads out from the new point and fades away. */
export function ripple({ color = '#9333ea', radius = 40, duration = 800 }: RippleOptions = {}): PointAnimation {
  return (ctx, { point, x, y, elapsed }) => {
    const progress = elapsed / duration;
    if (progress >= 1) return false;
    ctx.globalAlpha = 1 - progress;
    ctx.strokeStyle = typeof color === 'function' ? color(point) : color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius * progress, 0, 2 * Math.PI);
    ctx.stroke();
    return true;
  };
}

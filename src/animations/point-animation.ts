import type { Point } from '../geometry.ts';

export interface AnimationFrame {
  /** The new point, in unit-square coordinates. */
  point: Point;
  /** Center of the new point, in the canvas's CSS pixels. */
  x: number;
  y: number;
  /** Milliseconds since the point was plotted. */
  elapsed: number;
}

/**
 * Draws one frame of the animation for a newly plotted point. Return true to be
 * called again on the next frame, or false when finished.
 *
 * The context is an overlay that is cleared before every frame, so nothing drawn
 * here is permanent.
 */
export type PointAnimation = (ctx: CanvasRenderingContext2D, frame: AnimationFrame) => boolean;

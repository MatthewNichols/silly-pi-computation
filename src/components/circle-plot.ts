import { isInInscribedCircle, type Point } from '../geometry.ts';
import { SquarePlot } from './square-plot.ts';

/** Stage 2: adds the inscribed circle and tells inside points from outside ones. */
export class CirclePlot extends SquarePlot {
  #inside = 0;

  get insideCount(): number {
    return this.#inside;
  }

  protected override pointAdded(point: Point): void {
    if (isInInscribedCircle(point)) this.#inside++;
  }

  protected override pointsCleared(): void {
    this.#inside = 0;
  }

  protected override drawBackground(ctx: CanvasRenderingContext2D, size: number): void {
    super.drawBackground(ctx, size);
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 0.5, 0, 2 * Math.PI);
    ctx.stroke();
  }

  protected override pointColor(point: Point): string {
    return isInInscribedCircle(point)
      ? this.color('--plot-inside', '#2563eb')
      : this.color('--plot-outside', '#ea580c');
  }

  protected override readoutText(): string {
    const total = this.points.length;
    return `Points: ${total.toLocaleString()} · inside: ${this.#inside.toLocaleString()} · outside: ${(total - this.#inside).toLocaleString()}`;
  }
}

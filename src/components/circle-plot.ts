import { isInInscribedCircle, type Point } from '../geometry.ts';
import { SquarePlot } from './square-plot.ts';

/** Stage 2: adds the inscribed circle and tells inside points from outside ones. */
export class CirclePlot extends SquarePlot {
  #inside = 0;

  get insideCount(): number {
    return this.#inside;
  }

  get outsideCount(): number {
    return this.points.length - this.#inside;
  }

  protected override pointAdded(point: Point): void {
    if (isInInscribedCircle(point)) this.#inside++;
  }

  protected override pointsCleared(): void {
    this.#inside = 0;
  }

  protected override drawBackground(ctx: CanvasRenderingContext2D, size: number): void {
    super.drawBackground(ctx, size);
    const { stroke, strokeWidth } = getComputedStyle(ctx.canvas as HTMLCanvasElement);
    const width = parseFloat(strokeWidth);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.beginPath();
    // Inset by half the line width, so the whole line stays inside the square.
    ctx.arc(size / 2, size / 2, (size - width) / 2, 0, 2 * Math.PI);
    ctx.stroke();
  }

  protected override pointColor(point: Point): string {
    return isInInscribedCircle(point)
      ? this.color('--plot-inside-color', '#2563eb')
      : this.color('--plot-outside-color', '#ea580c');
  }

  override get summary(): string {
    const total = this.points.length;
    return `Points: ${total.toLocaleString()} · inside: ${this.#inside.toLocaleString()} · outside: ${(total - this.#inside).toLocaleString()}`;
  }
}

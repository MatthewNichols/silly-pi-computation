import { isInUnitSquare, type Point } from '../geometry.ts';

const styles = `
  :host { display: block; width: 100%; max-width: 30rem; margin: 1.5rem auto; font-family: system-ui, sans-serif; }
  canvas { display: block; width: 100%; aspect-ratio: 1; cursor: crosshair; }
  .controls { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; margin-top: 0.75rem; }
  output { display: block; margin-top: 0.5rem; font-variant-numeric: tabular-nums; }
`;

const POINT_RADIUS = 2;

/**
 * Stage 1: a square canvas that plots points in the unit square.
 *
 * Later stages extend this class and override the protected methods.
 */
export class SquarePlot extends HTMLElement {
  #points: Point[] = [];
  #canvas = document.createElement('canvas');
  #readout = document.createElement('output');
  #resizeObserver = new ResizeObserver(() => this.#resize());
  #built = false;
  // Pixel width last drawn at. Not canvas.width, which starts at 300 before anything is drawn.
  #drawnSize = 0;

  get points(): readonly Point[] {
    return this.#points;
  }

  connectedCallback(): void {
    if (!this.#built) this.#build();
    this.#resizeObserver.observe(this.#canvas);
    this.updateReadout();
  }

  disconnectedCallback(): void {
    this.#resizeObserver.disconnect();
  }

  /** Plots a point. Returns false if it falls outside the unit square. */
  plot(x: number, y: number): boolean {
    return this.plotAll([{ x, y }]) === 1;
  }

  /** Plots many points at once. Returns how many were inside the unit square. */
  plotAll(points: Iterable<Point>): number {
    const ctx = this.#canvas.getContext('2d');
    let added = 0;
    for (const point of points) {
      if (!isInUnitSquare(point)) continue;
      this.#points.push(point);
      this.pointAdded(point);
      if (ctx) this.#drawPoint(ctx, point);
      added++;
    }
    this.updateReadout();
    return added;
  }

  plotRandom(count = 1): void {
    this.plotAll(Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random() })));
  }

  clear(): void {
    this.#points = [];
    this.pointsCleared();
    this.#redraw();
    this.updateReadout();
  }

  // --- Extension points for later stages ---

  protected pointAdded(_point: Point): void {}

  protected pointsCleared(): void {}

  protected drawBackground(ctx: CanvasRenderingContext2D, size: number): void {
    ctx.strokeStyle = this.color('--plot-outline', '#888');
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
  }

  protected pointColor(_point: Point): string {
    return this.color('--plot-point', '#2563eb');
  }

  protected readoutText(): string {
    const last = this.#points.at(-1);
    const count = `Points: ${this.#points.length.toLocaleString()}`;
    return last ? `${count} · last: (${last.x.toFixed(3)}, ${last.y.toFixed(3)})` : count;
  }

  protected createControls(): Node[] {
    const controls = document.createElement('point-controls');
    controls.addEventListener('plot-request', (event) => {
      const { x, y } = (event as CustomEvent<Point>).detail;
      this.plot(x, y);
    });
    controls.addEventListener('random-request', () => this.plotRandom());
    controls.addEventListener('clear-request', () => this.clear());
    return [controls];
  }

  /** Whether clicking the canvas plots a point. */
  protected get clickToPlot(): boolean {
    return true;
  }

  // --- Helpers ---

  /** Reads a CSS custom property so the host page can theme the canvas. */
  protected color(property: string, fallback: string): string {
    return getComputedStyle(this).getPropertyValue(property).trim() || fallback;
  }

  protected updateReadout(): void {
    this.#readout.textContent = this.readoutText();
  }

  #build(): void {
    const style = document.createElement('style');
    style.textContent = styles;

    const controls = document.createElement('div');
    controls.className = 'controls';
    controls.append(...this.createControls());

    this.#canvas.setAttribute('role', 'img');
    this.#canvas.setAttribute('aria-label', 'Points plotted in a unit square');
    if (this.clickToPlot) {
      this.#canvas.addEventListener('click', (event) => {
        const { offsetX, offsetY } = event;
        const { clientWidth, clientHeight } = this.#canvas;
        this.plot(offsetX / clientWidth, 1 - offsetY / clientHeight);
      });
    } else {
      this.#canvas.style.cursor = 'default';
    }

    this.attachShadow({ mode: 'open' }).append(style, this.#canvas, controls, this.#readout);
    this.#built = true;
  }

  #resize(): void {
    const size = Math.round(this.#canvas.clientWidth * devicePixelRatio);
    if (size === 0 || size === this.#drawnSize) return;
    this.#drawnSize = this.#canvas.width = this.#canvas.height = size;
    this.#redraw();
  }

  #redraw(): void {
    const ctx = this.#canvas.getContext('2d');
    if (!ctx) return;
    const size = this.#canvas.width / devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.clearRect(0, 0, size, size);
    this.drawBackground(ctx, size);
    for (const point of this.#points) this.#drawPoint(ctx, point);
  }

  #drawPoint(ctx: CanvasRenderingContext2D, point: Point): void {
    const size = this.#canvas.width / devicePixelRatio;
    ctx.fillStyle = this.pointColor(point);
    ctx.beginPath();
    // Canvas y grows downward; flip it so (0, 0) is bottom-left.
    ctx.arc(point.x * size, (1 - point.y) * size, POINT_RADIUS, 0, 2 * Math.PI);
    ctx.fill();
  }
}

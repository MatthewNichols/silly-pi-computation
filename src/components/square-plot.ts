import type { PointAnimation } from '../animations/point-animation.ts';
import { isInUnitSquare, type Point } from '../geometry.ts';

const styles = `
  :host { display: block; width: 100%; max-width: 40rem; margin: 1.5rem auto 0.5rem; font-family: system-ui, sans-serif; }
  .stage { position: relative; }
  canvas {
    display: block; width: 100%; aspect-ratio: 1; cursor: crosshair;
    /* For the circle of later stages. CSS works out the values and the canvas code reads them back. */
    stroke: var(--plot-circle-color, var(--plot-outline-color, #888));
    stroke-width: var(--plot-circle-width, var(--plot-outline-width, 1px));
  }
  .overlay {
    position: absolute; inset: 0; pointer-events: none;
    /* The square's edge. CSS keeps it on whole screen pixels, unlike a line painted on the canvas. */
    outline: var(--plot-outline-width, 1px) solid var(--plot-outline-color, #888);
    outline-offset: calc(-1 * var(--plot-outline-width, 1px));
  }
`;

const POINT_RADIUS = 2;
// Keeps large batches fast: only the newest points are animated.
const MAX_ANIMATIONS = 100;

/**
 * Stage 1: a square canvas that plots points in the unit square.
 *
 * Later stages extend this class and override its extension points.
 *
 * @fires {Event} points-change - Points were added or cleared. See
 * `GlobalEventHandlersEventMap` below for the event's shape.
 */
export class SquarePlot extends HTMLElement {
  #points: Point[] = [];
  #canvas = document.createElement('canvas');
  #overlay = document.createElement('canvas');
  #resizeObserver = new ResizeObserver(() => this.#resize());
  #built = false;
  // Pixel width last drawn at. Not canvas.width, which starts at 300 before anything is drawn.
  #drawnSize = 0;
  #pointAnimation: PointAnimation | undefined;
  #animating: { point: Point; start: number }[] = [];
  #animationFrame: number | undefined;
  #animationEnabled = true;

  get points(): readonly Point[] {
    return this.#points;
  }

  /**
   * Animates each newly plotted point. Assigning a different function drops the
   * animations in progress; assigning undefined turns animation off.
   */
  get pointAnimation(): PointAnimation | undefined {
    return this.#pointAnimation;
  }

  set pointAnimation(animation: PointAnimation | undefined) {
    if (animation === this.#pointAnimation) return;
    this.#stopAnimations();
    this.#pointAnimation = animation;
  }

  /** Turns animation off without losing `pointAnimation`. */
  get animationEnabled(): boolean {
    return this.#animationEnabled;
  }

  set animationEnabled(enabled: boolean) {
    this.#animationEnabled = enabled;
    if (!enabled) this.#stopAnimations();
  }

  /** The most recently plotted point. */
  get lastPoint(): Point | undefined {
    return this.#points.at(-1);
  }

  /** A one-line description of what has been plotted. */
  get summary(): string {
    const last = this.#points.at(-1);
    const count = `Points: ${this.#points.length.toLocaleString()}`;
    return last ? `${count} · last: (${last.x.toFixed(3)}, ${last.y.toFixed(3)})` : count;
  }

  connectedCallback(): void {
    this.#upgradePointAnimation();
    if (!this.#built) this.#build();
    this.#resizeObserver.observe(this.#canvas);
  }

  disconnectedCallback(): void {
    this.#resizeObserver.disconnect();
    this.#stopAnimations();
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
      this.#animate(point);
      added++;
    }
    if (added > 0) this.#announceChange();
    return added;
  }

  plotRandom(count = 1): void {
    this.plotAll(Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random() })));
  }

  clear(): void {
    this.#points = [];
    this.#stopAnimations();
    this.pointsCleared();
    this.#redraw();
    this.#announceChange();
  }

  // --- Extension points for later stages ---

  protected pointAdded(_point: Point): void {}

  protected pointsCleared(): void {}

  /** Draws whatever sits behind the points. A plain square has nothing. */
  protected drawBackground(_ctx: CanvasRenderingContext2D, _size: number): void {}

  protected pointColor(_point: Point): string {
    return this.color('--plot-point-color', '#2563eb');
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

  #announceChange(): void {
    this.dispatchEvent(new Event('points-change', { bubbles: true }));
  }

  #build(): void {
    const style = document.createElement('style');
    style.textContent = styles;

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

    this.#overlay.className = 'overlay';
    this.#overlay.setAttribute('aria-hidden', 'true');
    const stage = document.createElement('div');
    stage.className = 'stage';
    stage.append(this.#canvas, this.#overlay);

    this.attachShadow({ mode: 'open' }).append(style, stage);
    this.#built = true;
  }

  // A value assigned before the element was defined would otherwise hide the setter.
  #upgradePointAnimation(): void {
    if (!Object.hasOwn(this, 'pointAnimation')) return;
    const animation = this.pointAnimation;
    delete (this as { pointAnimation?: PointAnimation }).pointAnimation;
    this.pointAnimation = animation;
  }

  #animate(point: Point): void {
    if (!this.#animationEnabled || !this.#pointAnimation || !this.isConnected) return;
    this.#animating.push({ point, start: performance.now() });
    if (this.#animating.length > MAX_ANIMATIONS) this.#animating.shift();
    this.#animationFrame ??= requestAnimationFrame(this.#animationTick);
  }

  #animationTick = (now: number): void => {
    this.#animationFrame = undefined;
    const animation = this.#pointAnimation;
    const ctx = this.#overlay.getContext('2d');
    if (!animation || !ctx) return;
    const size = this.#overlay.width / devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.clearRect(0, 0, size, size);
    this.#animating = this.#animating.filter(({ point, start }) => {
      ctx.save();
      const more = animation(ctx, {
        point,
        x: point.x * size,
        y: (1 - point.y) * size,
        elapsed: Math.max(0, now - start),
      });
      ctx.restore();
      return more;
    });
    if (this.#animating.length > 0) this.#animationFrame = requestAnimationFrame(this.#animationTick);
  };

  #stopAnimations(): void {
    if (this.#animationFrame !== undefined) cancelAnimationFrame(this.#animationFrame);
    this.#animationFrame = undefined;
    this.#animating = [];
    const ctx = this.#overlay.getContext('2d');
    ctx?.resetTransform();
    ctx?.clearRect(0, 0, this.#overlay.width, this.#overlay.height);
  }

  #resize(): void {
    const size = Math.round(this.#canvas.clientWidth * devicePixelRatio);
    if (size === 0 || size === this.#drawnSize) return;
    this.#drawnSize = this.#canvas.width = this.#canvas.height = size;
    this.#overlay.width = this.#overlay.height = size;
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

declare global {
  interface GlobalEventHandlersEventMap {
    /**
     * Fired by a chart after points are added or cleared, once per batch
     * however many points it holds. Not fired if every point was rejected.
     *
     * A plain `Event` with no `detail`: read the new state from `event.target`,
     * which is the chart (`points`, `summary`, and on later stages `insideCount`).
     *
     * - `bubbles`: true, so it can be heard on `document`
     * - `composed`: false, so it does not leave an enclosing shadow root
     * - `cancelable`: false
     */
    'points-change': Event;
  }
}

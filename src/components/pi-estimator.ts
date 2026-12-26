import { estimatePi, type Point } from '../geometry.ts';
import { randomSource, type PointSource } from '../point-source.ts';
import { CirclePlot } from './circle-plot.ts';

const DEFAULT_SPEED = 3000;
// Stops a stalled page from adding a huge batch when it wakes up.
const MAX_FRAME_MS = 100;
const RUN_LIMIT = 100_000;

/**
 * Stage 3: feeds in points from a source, random by default, and estimates π
 * from them.
 *
 * Dispatches a bubbling `running-change` event when it starts or stops.
 */
export class PiEstimator extends CirclePlot {
  #frame: number | undefined;
  #speed = DEFAULT_SPEED;
  #source: PointSource = randomSource;

  /** Where `feed()` and a run get their points. Changing it clears the chart. */
  get source(): PointSource {
    return this.#source;
  }

  set source(source: PointSource) {
    this.stop();
    this.#source = source;
    this.clear();
  }

  /** Plots up to `count` points from the source. Returns how many it had. */
  feed(count = 1): number {
    const points: Point[] = [];
    while (points.length < count) {
      const point = this.#source.next();
      if (!point) break;
      points.push(point);
    }
    return this.plotAll(points);
  }

  protected override pointsCleared(): void {
    super.pointsCleared();
    this.#source.rewind();
  }

  /** How many points per second a run adds. Can be changed while running. */
  get speed(): number {
    return this.#speed;
  }

  set speed(pointsPerSecond: number) {
    if (pointsPerSecond > 0 && Number.isFinite(pointsPerSecond)) this.#speed = pointsPerSecond;
  }

  /** The current estimate, or undefined before any points. */
  get pi(): number | undefined {
    return estimatePi(this.insideCount, this.points.length);
  }

  get running(): boolean {
    return this.#frame !== undefined;
  }

  override disconnectedCallback(): void {
    this.stop();
    super.disconnectedCallback();
  }

  start(): void {
    if (this.#frame !== undefined) return;
    let last = performance.now();
    // Starting at one point means even a slow run responds straight away.
    let owed = 1;
    const tick = (now: number) => {
      // Timing by the clock keeps the speed the same on any display refresh rate.
      owed += (this.#speed * Math.min(Math.max(0, now - last), MAX_FRAME_MS)) / 1000;
      last = now;
      const count = Math.min(Math.floor(owed), RUN_LIMIT - this.points.length);
      owed -= count;
      const ranOut = count > 0 && this.feed(count) < count;
      if (!ranOut && this.points.length < RUN_LIMIT) this.#frame = requestAnimationFrame(tick);
      else this.stop();
    };
    if (this.points.length >= RUN_LIMIT) return;
    this.#frame = requestAnimationFrame(tick);
    this.#announceRunning();
  }

  stop(): void {
    if (this.#frame === undefined) return;
    cancelAnimationFrame(this.#frame);
    this.#frame = undefined;
    this.#announceRunning();
  }

  toggle(): void {
    if (this.running) this.stop();
    else this.start();
  }

  // Hand-picked points would bias the estimate, so only random ones are offered.
  protected override get clickToPlot(): boolean {
    return false;
  }

  override get summary(): string {
    return `${super.summary} · π ≈ ${this.pi?.toFixed(5) ?? '?'}`;
  }

  #announceRunning(): void {
    this.dispatchEvent(new Event('running-change', { bubbles: true }));
  }
}

import { estimatePi } from '../geometry.ts';
import { CirclePlot } from './circle-plot.ts';

const DEFAULT_SPEED = 3000;
// Stops a stalled page from adding a huge batch when it wakes up.
const MAX_FRAME_MS = 100;
const RUN_LIMIT = 100_000;

/**
 * Stage 3: feeds in random points and estimates π from them.
 *
 * Dispatches a bubbling `running-change` event when it starts or stops.
 */
export class PiEstimator extends CirclePlot {
  #frame: number | undefined;
  #speed = DEFAULT_SPEED;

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
      if (count > 0) this.plotRandom(count);
      if (this.points.length < RUN_LIMIT) this.#frame = requestAnimationFrame(tick);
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

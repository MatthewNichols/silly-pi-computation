import { estimatePi } from '../geometry.ts';
import { CirclePlot } from './circle-plot.ts';

const POINTS_PER_FRAME = 50;
const RUN_LIMIT = 100_000;

/**
 * Stage 3: feeds in random points and estimates π from them.
 *
 * Dispatches a bubbling `running-change` event when it starts or stops.
 */
export class PiEstimator extends CirclePlot {
  #frame: number | undefined;

  get running(): boolean {
    return this.#frame !== undefined;
  }

  override disconnectedCallback(): void {
    this.stop();
    super.disconnectedCallback();
  }

  start(): void {
    if (this.#frame !== undefined) return;
    const tick = () => {
      this.plotRandom(Math.min(POINTS_PER_FRAME, RUN_LIMIT - this.points.length));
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

  protected override readoutText(): string {
    const pi = estimatePi(this.insideCount, this.points.length);
    return `${super.readoutText()} · π ≈ ${pi?.toFixed(5) ?? '?'}`;
  }

  #announceRunning(): void {
    this.dispatchEvent(new Event('running-change', { bubbles: true }));
  }
}

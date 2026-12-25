import { estimatePi } from '../geometry.ts';
import { CirclePlot } from './circle-plot.ts';
import type { EstimatorControls } from './estimator-controls.ts';

const POINTS_PER_FRAME = 50;
const RUN_LIMIT = 100_000;

/** Stage 3: feeds in random points and estimates π from them. */
export class PiEstimator extends CirclePlot {
  #frame: number | undefined;
  #controls: EstimatorControls | undefined;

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
    if (this.#controls) this.#controls.running = true;
  }

  stop(): void {
    if (this.#frame !== undefined) cancelAnimationFrame(this.#frame);
    this.#frame = undefined;
    if (this.#controls) this.#controls.running = false;
  }

  // Hand-picked points would bias the estimate, so only random ones are offered.
  protected override get clickToPlot(): boolean {
    return false;
  }

  protected override createControls(): Node[] {
    const controls = document.createElement('estimator-controls');
    controls.addEventListener('add-request', (event) => {
      this.plotRandom((event as CustomEvent<number>).detail);
    });
    controls.addEventListener('toggle-request', () => {
      if (this.#frame === undefined) this.start();
      else this.stop();
    });
    controls.addEventListener('clear-request', () => {
      this.stop();
      this.clear();
    });
    this.#controls = controls;
    return [controls];
  }

  protected override readoutText(): string {
    const pi = estimatePi(this.insideCount, this.points.length);
    return `${super.readoutText()} · π ≈ ${pi?.toFixed(5) ?? '?'}`;
  }
}

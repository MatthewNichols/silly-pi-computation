import { createButton } from './button.ts';
import { ChartControls } from './chart-controls.ts';
import { PiEstimator } from './pi-estimator.ts';

const BATCH_SIZES = [1, 100, 10_000];

/** Controls for feeding random points into a `<pi-estimator>`. */
export class EstimatorControls extends ChartControls<PiEstimator> {
  #runButton = createButton('Run', () => this.chart?.toggle());
  #root: Node | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    // Listening on the root works even if the chart comes later in the page.
    this.#root = this.getRootNode();
    this.#root.addEventListener('running-change', this.#onRunningChange);
    this.#updateRunButton();
  }

  disconnectedCallback(): void {
    this.#root?.removeEventListener('running-change', this.#onRunningChange);
  }

  protected override isChart(element: Element): element is PiEstimator {
    return element instanceof PiEstimator;
  }

  protected override createControls(): Node[] {
    return [
      ...BATCH_SIZES.map((count) =>
        createButton(`+${count.toLocaleString()}`, () => this.chart?.plotRandom(count)),
      ),
      this.#runButton,
      createButton('Clear', () => {
        this.chart?.stop();
        this.chart?.clear();
      }),
    ];
  }

  #onRunningChange = (event: Event): void => {
    if (event.target === this.chart) this.#updateRunButton();
  };

  #updateRunButton(): void {
    this.#runButton.textContent = this.chart?.running ? 'Pause' : 'Run';
  }
}

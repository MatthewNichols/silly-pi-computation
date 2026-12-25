import { createButton } from './button.ts';
import { ChartControls } from './chart-controls.ts';
import { PiEstimator } from './pi-estimator.ts';

const BATCH_SIZES = [1, 100, 10_000];

function formatSpeed(pointsPerSecond: number): string {
  return `${pointsPerSecond.toLocaleString()}/s`;
}

/** Controls for feeding random points into a `<pi-estimator>`. */
export class EstimatorControls extends ChartControls<PiEstimator> {
  #runButton = createButton('Run', () => this.chart?.toggle());
  #root: Node | undefined;
  // The slider holds the base-10 logarithm of the speed, so slow speeds get as much room as fast ones.
  #slider = document.createElement('input');
  #speedText = document.createElement('output');

  override connectedCallback(): void {
    super.connectedCallback();
    // Listening on the root works even if the chart comes later in the page.
    this.#root = this.getRootNode();
    this.#root.addEventListener('running-change', this.#onRunningChange);
    this.#updateRunButton();
    this.#showSpeed();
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
      this.#createSpeedSlider(),
      createButton('Clear', () => {
        this.chart?.stop();
        this.chart?.clear();
      }),
    ];
  }

  #createSpeedSlider(): HTMLLabelElement {
    // 1 to 10,000 points per second.
    Object.assign(this.#slider, { type: 'range', min: '0', max: '4', step: 'any' });
    this.#slider.addEventListener('input', () => {
      const chart = this.chart;
      if (!chart) return;
      chart.speed = Math.round(10 ** this.#slider.valueAsNumber);
      this.#speedText.textContent = formatSpeed(chart.speed);
    });
    // Fixed width stops the controls shifting as the number changes.
    this.#speedText.style.cssText = 'display: inline-block; min-width: 9ch;';

    const label = document.createElement('label');
    label.append('Speed ', this.#slider, ' ', this.#speedText);
    return label;
  }

  #showSpeed(): void {
    const speed = this.chart?.speed;
    if (speed === undefined) return;
    this.#slider.value = String(Math.log10(speed));
    this.#speedText.textContent = formatSpeed(speed);
  }

  #onRunningChange = (event: Event): void => {
    if (event.target === this.chart) this.#updateRunButton();
  };

  #updateRunButton(): void {
    this.#runButton.textContent = this.chart?.running ? 'Pause' : 'Run';
  }
}

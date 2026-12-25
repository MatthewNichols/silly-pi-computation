import { createButton } from './button.ts';

const BATCH_SIZES = [1, 100, 10_000];

const styles = `
  :host { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
`;

/**
 * Controls for feeding in random points. It does no plotting itself: it dispatches
 * `add-request` (with the number of points as its detail), `toggle-request` and
 * `clear-request`. Set `running` to switch the Run button between Run and Pause.
 */
export class EstimatorControls extends HTMLElement {
  #runButton = createButton('Run', () => this.dispatchEvent(new Event('toggle-request')));
  #built = false;

  get running(): boolean {
    return this.#runButton.textContent === 'Pause';
  }

  set running(running: boolean) {
    this.#runButton.textContent = running ? 'Pause' : 'Run';
  }

  connectedCallback(): void {
    if (this.#built) return;
    this.#built = true;

    const style = document.createElement('style');
    style.textContent = styles;

    this.attachShadow({ mode: 'open' }).append(
      style,
      ...BATCH_SIZES.map((count) =>
        createButton(`+${count.toLocaleString()}`, () =>
          this.dispatchEvent(new CustomEvent('add-request', { detail: count })),
        ),
      ),
      this.#runButton,
      createButton('Clear', () => this.dispatchEvent(new Event('clear-request'))),
    );
  }
}

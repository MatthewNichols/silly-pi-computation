import type { Point } from '../geometry.ts';
import { createButton } from './button.ts';

const styles = `
  :host { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
  input { width: 5rem; }
`;

/**
 * Controls for plotting by hand. It does no plotting itself: it dispatches
 * `plot-request` (with a Point as its detail), `random-request` and `clear-request`.
 */
export class PointControls extends HTMLElement {
  #built = false;

  connectedCallback(): void {
    if (this.#built) return;
    this.#built = true;

    const style = document.createElement('style');
    style.textContent = styles;

    const form = document.createElement('form');
    const x = this.#coordinateInput('x');
    const y = this.#coordinateInput('y');
    form.append(x.label, ' ', y.label, ' ', createButton('Plot'));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const detail: Point = { x: x.input.valueAsNumber, y: y.input.valueAsNumber };
      this.dispatchEvent(new CustomEvent('plot-request', { detail }));
    });

    this.attachShadow({ mode: 'open' }).append(
      style,
      form,
      createButton('Random point', () => this.dispatchEvent(new Event('random-request'))),
      createButton('Clear', () => this.dispatchEvent(new Event('clear-request'))),
    );
  }

  #coordinateInput(name: string) {
    const input = document.createElement('input');
    Object.assign(input, { type: 'number', name, min: '0', max: '1', step: 'any', required: true });
    const label = document.createElement('label');
    label.append(`${name} `, input);
    return { label, input };
  }
}

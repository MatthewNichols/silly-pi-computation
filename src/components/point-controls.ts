import { createButton } from './button.ts';
import { ChartControls } from './chart-controls.ts';
import { SquarePlot } from './square-plot.ts';

/** Controls for plotting by hand on a `<square-plot>` or `<circle-plot>`. */
export class PointControls extends ChartControls<SquarePlot> {
  #animate = document.createElement('input');

  protected override isChart(element: Element): element is SquarePlot {
    return element instanceof SquarePlot;
  }

  protected override createControls(): Node[] {
    const form = document.createElement('form');
    const x = this.#coordinateInput('x');
    const y = this.#coordinateInput('y');
    form.append(x.label, ' ', y.label, ' ', createButton('Plot'));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.chart?.plot(x.input.valueAsNumber, y.input.valueAsNumber);
    });
    return [
      form,
      createButton('Random point', () => this.chart?.plotRandom()),
      createButton('Clear', () => this.chart?.clear()),
      this.#createAnimateCheckbox(),
    ];
  }

  protected override chartChanged(): void {
    this.#animate.checked = this.chart?.animationEnabled ?? true;
  }

  #createAnimateCheckbox(): HTMLLabelElement {
    this.#animate.type = 'checkbox';
    this.#animate.addEventListener('change', () => {
      const chart = this.chart;
      if (chart) chart.animationEnabled = this.#animate.checked;
    });
    const label = document.createElement('label');
    label.append(this.#animate, ' Animate');
    return label;
  }

  #coordinateInput(name: string) {
    const input = document.createElement('input');
    Object.assign(input, { type: 'number', name, min: '0', max: '1', step: 'any', required: true });
    const label = document.createElement('label');
    label.append(`${name} `, input);
    return { label, input };
  }
}

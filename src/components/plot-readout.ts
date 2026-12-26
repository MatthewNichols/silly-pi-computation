import { ChartCompanion } from './chart-companion.ts';
import { SquarePlot } from './square-plot.ts';

/** Shows a chart's summary, and keeps it up to date as points are added. */
export class PlotReadout extends ChartCompanion<SquarePlot> {
  protected override readonly watchedEvent = 'points-change';
  #output = document.createElement('output');

  protected override isChart(element: Element): element is SquarePlot {
    return element instanceof SquarePlot;
  }

  protected override build(): void {
    const style = document.createElement('style');
    // :where() has no specificity, so any rule on the host page wins over these.
    style.textContent = `
      :where(plot-readout) {
        display: block; max-width: 40rem; margin: 0 auto 0.75rem;
        font-family: system-ui, sans-serif; font-variant-numeric: tabular-nums;
      }
      :where(plot-readout .pi) { font-family: 'Times New Roman', 'Liberation Serif', serif; font-size: calc(1em + 2pt); }
    `;
    this.append(style, this.#output);
  }

  protected override chartChanged(): void {
    // π looks much like an n in some fonts, so it gets its own styled element.
    const parts = (this.chart?.summary ?? '').split('π');
    this.#output.replaceChildren(
      ...parts.flatMap((text, i) => (i === 0 ? [text] : [this.#piSymbol(), text])),
    );
  }

  #piSymbol(): HTMLSpanElement {
    const symbol = document.createElement('span');
    symbol.className = 'pi';
    symbol.textContent = 'π';
    return symbol;
  }
}

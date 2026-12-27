import { ChartCompanion } from './chart-companion.ts';

/** Base class for controls that drive a chart. */
export abstract class ChartControls<Chart extends HTMLElement> extends ChartCompanion<Chart> {
  protected override build(): void {
    const style = document.createElement('style');
    // :where() has no specificity, so any rule on the host page wins over these.
    style.textContent = `
      :where(${this.localName}) {
        display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;
        max-width: 40rem; margin: 0 auto 1.5rem; font-family: system-ui, sans-serif;
      }
      :where(${this.localName}) input:not(:where([type='checkbox'])) { width: 5rem; }
    `;
    this.append(style, ...this.createControls());
  }

  protected abstract createControls(): Node[];
}

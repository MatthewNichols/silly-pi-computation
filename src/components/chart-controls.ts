/**
 * Base class for controls that drive a chart elsewhere on the page, named by the
 * `for` attribute. Renders without shadow DOM, so the page's CSS applies.
 */
export abstract class ChartControls<Chart extends HTMLElement> extends HTMLElement {
  #built = false;

  /** The chart these controls drive, if `for` names one. */
  get chart(): Chart | undefined {
    const root = this.getRootNode() as Document | ShadowRoot;
    const element = root.getElementById(this.getAttribute('for') ?? '');
    return element && this.isChart(element) ? element : undefined;
  }

  connectedCallback(): void {
    if (this.#built) return;
    this.#built = true;

    const style = document.createElement('style');
    // :where() has no specificity, so any rule on the host page wins over these.
    style.textContent = `
      :where(${this.localName}) {
        display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;
        max-width: 40rem; margin: 0 auto 1.5rem; font-family: system-ui, sans-serif;
      }
      :where(${this.localName}) input { width: 5rem; }
    `;
    this.append(style, ...this.createControls());
  }

  protected abstract isChart(element: Element): element is Chart;

  protected abstract createControls(): Node[];
}

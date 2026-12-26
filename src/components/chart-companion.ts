/**
 * Base class for elements that work with a chart elsewhere on the page, named by
 * the `for` attribute. They render without shadow DOM, so the page's CSS applies.
 */
export abstract class ChartCompanion<Chart extends HTMLElement> extends HTMLElement {
  /** A bubbling event from the chart that should call `chartChanged()`. */
  protected readonly watchedEvent: string | undefined;
  #built = false;
  #root: Node | undefined;

  /** The chart this element works with, if `for` names one. */
  get chart(): Chart | undefined {
    const root = this.getRootNode() as Document | ShadowRoot;
    const element = root.getElementById(this.getAttribute('for') ?? '');
    return element && this.isChart(element) ? element : undefined;
  }

  connectedCallback(): void {
    if (!this.#built) {
      this.#built = true;
      this.build();
    }
    if (this.watchedEvent) {
      // Listening on the root works even if the chart comes later in the page.
      this.#root = this.getRootNode();
      this.#root.addEventListener(this.watchedEvent, this.#onChartEvent);
    }
    this.chartChanged();
  }

  disconnectedCallback(): void {
    if (this.watchedEvent) this.#root?.removeEventListener(this.watchedEvent, this.#onChartEvent);
  }

  protected abstract isChart(element: Element): element is Chart;

  /** Creates the element's content. Called once. */
  protected abstract build(): void;

  /** Updates the element to match the chart. */
  protected chartChanged(): void {}

  #onChartEvent = (event: Event): void => {
    if (event.target === this.chart) this.chartChanged();
  };
}

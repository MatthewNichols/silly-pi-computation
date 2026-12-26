import { Convergence } from '../convergence.ts';
import type { Point } from '../geometry.ts';
import { ChartCompanion } from './chart-companion.ts';
import { CirclePlot } from './circle-plot.ts';

const DEFAULT_FLOOR = 2;
// Four times the fraction of points inside can't be higher than this.
const CEILING = 4;
// The SVG is stretched to fit, so these units are just fractions of its size.
const UNITS = 1000;

const styles = `
  :where(pi-graph) {
    display: block; max-width: 40rem; margin: 0 auto 0.75rem;
    font-family: system-ui, sans-serif; font-size: 0.75rem; font-variant-numeric: tabular-nums;
  }
  :where(pi-graph .plot) { position: relative; height: 14rem; margin: 0.75em 1.5em 2.75em 3em; }
  :where(pi-graph svg) {
    position: absolute; inset: 0; width: 100%; height: 100%;
    /* Lets a line along the top show at full width, while still cutting it off at the floor. */
    overflow: visible; clip-path: inset(-0.5em -0.5em 0);
  }
  :where(pi-graph path) { fill: none; vector-effect: non-scaling-stroke; }
  :where(pi-graph .grid) { stroke: var(--graph-grid-color, #8884); stroke-width: 1px; }
  :where(pi-graph .pi-line) {
    stroke: var(--graph-pi-color, #db2777); stroke-width: var(--graph-pi-width, 1px); stroke-dasharray: 6 4;
  }
  :where(pi-graph .estimate) {
    stroke: var(--graph-line-color, #2563eb); stroke-width: var(--graph-line-width, 2px); stroke-linejoin: round;
  }
  :where(pi-graph .label) { position: absolute; line-height: 1; white-space: nowrap; }
  :where(pi-graph .y) { right: calc(100% + 0.5em); transform: translateY(-50%); }
  :where(pi-graph .x) { top: calc(100% + 0.5em); transform: translateX(-50%); }
  :where(pi-graph .title) { top: calc(100% + 2em); left: 50%; transform: translateX(-50%); }
  :where(pi-graph .pi) {
    left: calc(100% + 0.25em); transform: translateY(-50%); color: var(--graph-pi-color, #db2777);
    font-family: 'Times New Roman', 'Liberation Serif', serif; font-size: 1.5em;
  }
`;

/**
 * Graphs how a chart's estimate of π settles as points are added. The number of
 * points is on a logarithmic scale.
 *
 * The `floor` attribute sets the bottom of the vertical axis (default 2). The
 * line leaves the graph when the estimate is below it.
 *
 * @example
 * <pi-graph for="estimator" floor="0"></pi-graph>
 */
export class PiGraph extends ChartCompanion<CirclePlot> {
  static readonly observedAttributes = ['floor'];

  protected override readonly watchedEvent = 'points-change';
  #plot = document.createElement('div');
  #history = new Convergence();
  // The chart replaces its array of points when cleared, which tells us to start over.
  #source: readonly Point[] | undefined;

  /** The lowest value on the vertical axis. */
  get floor(): number {
    const value = parseFloat(this.getAttribute('floor') ?? '');
    return value >= 0 && value < CEILING ? value : DEFAULT_FLOOR;
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.#draw();
  }

  protected override isChart(element: Element): element is CirclePlot {
    return element instanceof CirclePlot;
  }

  protected override build(): void {
    const style = document.createElement('style');
    style.textContent = styles;
    this.#plot.className = 'plot';
    this.#plot.setAttribute('role', 'img');
    this.append(style, this.#plot);
  }

  protected override chartChanged(): void {
    const points = this.chart?.points ?? [];
    if (points !== this.#source) {
      this.#source = points;
      this.#history = new Convergence();
    }
    for (let i = this.#history.count; i < points.length; i++) this.#history.add(points[i]!);
    this.#draw();
  }

  #draw(): void {
    const floor = this.floor;
    const { samples, count } = this.#history;
    // Grows a factor of ten at a time, so the axis holds still in between.
    const decades = Math.max(2, Math.ceil(Math.log10(Math.max(1, count))));
    const x = (n: number) => (Math.log10(n) / decades) * UNITS;
    // Fraction of the height from the top. Values under the floor fall outside and are clipped.
    const y = (value: number) => ((CEILING - value) / (CEILING - floor)) * UNITS;
    const across = (value: number) => `M0 ${y(value)}H${UNITS}`;

    const range = CEILING - floor;
    const step = range <= 1 ? 0.25 : range <= 2 ? 0.5 : 1;
    const yTicks: number[] = [];
    for (let v = CEILING; v >= floor; v -= step) yTicks.push(v);
    const xTicks = Array.from({ length: decades + 1 }, (_, i) => 10 ** i);

    const grid = [...yTicks.map(across), ...xTicks.map((n) => `M${x(n)} 0V${UNITS}`)].join('');
    const line = samples.map(({ n, pi }, i) => `${i ? 'L' : 'M'}${x(n).toFixed(1)} ${y(pi).toFixed(1)}`).join('');
    const label = (kind: string, text: string, position = '') =>
      `<span class="label ${kind}" style="${position}" aria-hidden="true">${text}</span>`;

    this.#plot.innerHTML = [
      `<svg viewBox="0 0 ${UNITS} ${UNITS}" preserveAspectRatio="none" aria-hidden="true">`,
      `<path class="grid" d="${grid}"/>`,
      floor < Math.PI ? `<path class="pi-line" d="${across(Math.PI)}"/>` : '',
      // A lone point needs a zero-length segment and a round cap to show.
      `<path class="estimate" stroke-linecap="round" d="${line}${samples.length === 1 ? 'h0' : ''}"/>`,
      '</svg>',
      ...yTicks.map((v) => label('y', String(v), `top: ${y(v) / 10}%`)),
      ...xTicks.map((n) => label('x', n.toLocaleString(), `left: ${x(n) / 10}%`)),
      floor < Math.PI ? label('pi', 'π', `top: ${y(Math.PI) / 10}%`) : '',
      label('title', 'points (log scale)'),
    ].join('');

    const latest = samples.at(-1);
    this.#plot.setAttribute(
      'aria-label',
      latest
        ? `Graph of the estimate of π, now ${latest.pi.toFixed(5)} after ${count.toLocaleString()} points`
        : 'Graph of the estimate of π, with no points yet',
    );
  }
}

import { parseCsv } from '../csv.ts';
import { columnsToPoints, guessRange, listSource, randomSource, toNumber } from '../point-source.ts';
import { ChartCompanion } from './chart-companion.ts';
import { PiEstimator } from './pi-estimator.ts';

const styles = `
  :where(source-picker) {
    display: block; max-width: 40rem; margin: 0 auto 1.5rem; font-family: system-ui, sans-serif;
  }
  :where(source-picker fieldset > div) { margin: 0.25rem 0; }
  :where(source-picker .csv) { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; align-items: center; margin-left: 1.75rem; }
  :where(source-picker input[type='number']) { width: 5rem; }
  /* The file picker gets a line to itself, above the settings for the file. */
  :where(source-picker input[type='file']) { flex-basis: 100%; }
  :where(source-picker p) { margin: 0.5rem 0 0; }
  :where(source-picker .description) { margin: 0 0 0.5rem 1.75rem; font-size: 0.9em; opacity: 0.75; }
`;

/**
 * Chooses where a `<pi-estimator>` gets its points: the browser's random number
 * generator, or two columns of a CSV file. The file's first row must name the
 * columns. The file is read in the browser and is not uploaded anywhere.
 *
 * @example
 * <source-picker for="estimator"></source-picker>
 */
export class SourcePicker extends ChartCompanion<PiEstimator> {
  #random = document.createElement('input');
  #csv = document.createElement('input');
  #file = document.createElement('input');
  #x = document.createElement('select');
  #y = document.createElement('select');
  #low = document.createElement('input');
  #high = document.createElement('input');
  #status = document.createElement('p');
  #header: string[] = [];
  #rows: string[][] = [];

  protected override isChart(element: Element): element is PiEstimator {
    return element instanceof PiEstimator;
  }

  protected override build(): void {
    const style = document.createElement('style');
    style.textContent = styles;

    const name = `source-${this.getAttribute('for') ?? ''}`;
    Object.assign(this.#random, { type: 'radio', name, checked: true });
    Object.assign(this.#csv, { type: 'radio', name });
    Object.assign(this.#file, { type: 'file', accept: '.csv,text/csv' });
    this.#file.setAttribute('aria-label', 'CSV file');
    this.#low.type = this.#high.type = 'number';
    this.#low.step = this.#high.step = 'any';
    for (const control of [this.#x, this.#y, this.#low, this.#high]) control.disabled = true;
    this.#status.setAttribute('role', 'status');

    this.#random.addEventListener('change', () => this.#apply());
    this.#csv.addEventListener('change', () => this.#apply());
    this.#file.addEventListener('change', () => void this.#load());
    for (const select of [this.#x, this.#y]) {
      select.addEventListener('change', () => {
        this.#guess();
        this.#useCsv();
      });
    }
    for (const input of [this.#low, this.#high]) input.addEventListener('change', () => this.#useCsv());

    const legend = document.createElement('legend');
    legend.textContent = 'Where the points come from';
    const description = document.createElement('p');
    description.className = 'description';
    description.id = `${name}-description`;
    description.textContent =
      'Pseudo-random numbers from Math.random: calculated by a formula, but even enough for this experiment.';
    this.#random.setAttribute('aria-describedby', description.id);
    const columns = document.createElement('div');
    columns.className = 'csv';
    columns.append(
      this.#file,
      this.#labelled('x column', this.#x),
      this.#labelled('y column', this.#y),
      this.#labelled('Lowest value', this.#low),
      this.#labelled('Highest value', this.#high),
    );
    const fieldset = document.createElement('fieldset');
    fieldset.append(
      legend,
      this.#row(this.#labelled("Your browser's random number generator", this.#random, true)),
      description,
      this.#row(this.#labelled('A CSV file', this.#csv, true)),
      columns,
      this.#status,
    );
    this.append(style, fieldset);
  }

  #labelled(text: string, control: HTMLElement, controlFirst = false): HTMLLabelElement {
    const label = document.createElement('label');
    label.append(...(controlFirst ? [control, ` ${text}`] : [`${text} `, control]));
    return label;
  }

  #row(content: Node): HTMLDivElement {
    const row = document.createElement('div');
    row.append(content);
    return row;
  }

  async #load(): Promise<void> {
    const file = this.#file.files?.[0];
    let rows: string[][] = [];
    try {
      if (file) rows = parseCsv(await file.text());
    } catch {
      // Left empty, which is reported below.
    }
    // Another file may have been picked while this one was being read.
    if (file !== this.#file.files?.[0]) return;
    [this.#header = [], ...this.#rows] = rows;

    for (const select of [this.#x, this.#y]) {
      select.replaceChildren(...this.#header.map((name, i) => new Option(name, String(i))));
    }
    // Start with the first two columns that hold only numbers.
    const numeric = this.#header
      .map((_, i) => i)
      .filter((i) => this.#rows.some((row) => row[i]) && this.#rows.every((row) => !row[i] || !Number.isNaN(toNumber(row[i]))));
    const x = numeric[0] ?? 0;
    this.#x.value = String(x);
    this.#y.value = String(numeric[1] ?? x);
    const empty = this.#rows.length === 0;
    for (const control of [this.#x, this.#y, this.#low, this.#high]) control.disabled = empty;
    this.#guess();
    this.#useCsv();
  }

  #guess(): void {
    const columns = [Number(this.#x.value), Number(this.#y.value)];
    const values = this.#rows.flatMap((row) => columns.map((i) => toNumber(row[i]))).filter(Number.isFinite);
    const { low, high } = guessRange(values);
    this.#low.value = String(low);
    this.#high.value = String(high);
  }

  #useCsv(): void {
    this.#csv.checked = true;
    this.#apply();
  }

  #apply(): void {
    const chart = this.chart;
    if (!chart) return;
    if (this.#random.checked) {
      this.#status.textContent = '';
      chart.source = randomSource;
      return;
    }
    const points = columnsToPoints(
      this.#rows,
      Number(this.#x.value),
      Number(this.#y.value),
      this.#low.valueAsNumber,
      this.#high.valueAsNumber,
    );
    chart.source = listSource(points);
    this.#status.textContent = this.#describe(points.length);
  }

  #describe(count: number): string {
    if (!this.#file.files?.length) return 'Choose a file whose first row names its columns.';
    if (this.#rows.length === 0) return 'No rows of data could be read from that file.';
    const skipped = this.#rows.length - count;
    const ready = `${count.toLocaleString()} ${count === 1 ? 'point' : 'points'} ready.`;
    return skipped ? `${ready} ${skipped.toLocaleString()} rows skipped: not two numbers in range.` : ready;
  }
}

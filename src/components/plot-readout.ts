import { fillTemplate } from '../readout-template.ts';
import { ChartCompanion } from './chart-companion.ts';
import { SquarePlot } from './square-plot.ts';

/**
 * Shows a chart's summary, and keeps it up to date as points are added.
 *
 * To customize the output, give it a `<template>` child. `{{name}}` in the
 * template's text is replaced with that property of the chart.
 *
 * @example
 * <plot-readout for="estimator">
 *   <template>π is about {{pi}} after {{points.length}} points</template>
 * </plot-readout>
 */
export class PlotReadout extends ChartCompanion<SquarePlot> {
  protected override readonly watchedEvent = 'points-change';
  #output = document.createElement('output');
  // The template's text nodes that hold placeholders, with their original text.
  #fields: { node: Node; text: string }[] | undefined;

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
    const template = this.querySelector<HTMLTemplateElement>(':scope > template');
    if (template) this.#useTemplate(template);
    this.append(style, this.#output);
  }

  protected override chartChanged(): void {
    const chart = this.chart;
    if (this.#fields) {
      if (chart) for (const { node, text } of this.#fields) node.textContent = fillTemplate(text, chart);
      return;
    }
    // π looks much like an n in some fonts, so it gets its own styled element.
    const parts = (chart?.summary ?? '').split('π');
    this.#output.replaceChildren(
      ...parts.flatMap((text, i) => (i === 0 ? [text] : [this.#piSymbol(), text])),
    );
  }

  // Copies the template once. Later updates only change text, so the elements stay put.
  #useTemplate(template: HTMLTemplateElement): void {
    const content = document.importNode(template.content, true);
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    this.#fields = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? '';
      if (text.includes('{{')) this.#fields.push({ node, text });
    }
    this.#output.append(content);
  }

  #piSymbol(): HTMLSpanElement {
    const symbol = document.createElement('span');
    symbol.className = 'pi';
    symbol.textContent = 'π';
    return symbol;
  }
}

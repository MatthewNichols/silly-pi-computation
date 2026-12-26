import { ripple } from './animations/ripple.ts';
import { CirclePlot } from './components/circle-plot.ts';
import { EstimatorControls } from './components/estimator-controls.ts';
import { PiEstimator } from './components/pi-estimator.ts';
import { PiGraph } from './components/pi-graph.ts';
import { PlotReadout } from './components/plot-readout.ts';
import { PointControls } from './components/point-controls.ts';
import { SourcePicker } from './components/source-picker.ts';
import { SquarePlot } from './components/square-plot.ts';
import { isInInscribedCircle } from './geometry.ts';

export { CirclePlot, EstimatorControls, PiEstimator, PiGraph, PlotReadout, PointControls, SourcePicker, SquarePlot, isInInscribedCircle, ripple };
export type { PointSource } from './point-source.ts';
export type { AnimationFrame, PointAnimation } from './animations/point-animation.ts';

/**
 * Register custom elements. customElements is a global object
 * that allows you to define new HTML elements.
 */
customElements.define('square-plot', SquarePlot);
customElements.define('circle-plot', CirclePlot);
customElements.define('pi-estimator', PiEstimator);
// Companions go after the charts, so the charts are ready when they look for them.
customElements.define('plot-readout', PlotReadout);
customElements.define('pi-graph', PiGraph);
customElements.define('point-controls', PointControls);
customElements.define('estimator-controls', EstimatorControls);
customElements.define('source-picker', SourcePicker);

declare global {
  interface HTMLElementTagNameMap {
    'plot-readout': PlotReadout;
    'pi-graph': PiGraph;
    'point-controls': PointControls;
    'estimator-controls': EstimatorControls;
    'source-picker': SourcePicker;
    'square-plot': SquarePlot;
    'circle-plot': CirclePlot;
    'pi-estimator': PiEstimator;
  }
}

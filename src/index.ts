import { ripple } from './animations/ripple.ts';
import { CirclePlot } from './components/circle-plot.ts';
import { EstimatorControls } from './components/estimator-controls.ts';
import { PiEstimator } from './components/pi-estimator.ts';
import { PointControls } from './components/point-controls.ts';
import { SquarePlot } from './components/square-plot.ts';
import { isInInscribedCircle } from './geometry.ts';

export { CirclePlot, EstimatorControls, PiEstimator, PointControls, SquarePlot, isInInscribedCircle, ripple };
export type { AnimationFrame, PointAnimation } from './animations/point-animation.ts';

/**
 * Register custom elements. customElements is a global object
 * that allows you to define new HTML elements.
 */
customElements.define('square-plot', SquarePlot);
customElements.define('circle-plot', CirclePlot);
customElements.define('pi-estimator', PiEstimator);
// Controls go after the charts, so the charts are ready when controls look for them.
customElements.define('point-controls', PointControls);
customElements.define('estimator-controls', EstimatorControls);

declare global {
  interface HTMLElementTagNameMap {
    'point-controls': PointControls;
    'estimator-controls': EstimatorControls;
    'square-plot': SquarePlot;
    'circle-plot': CirclePlot;
    'pi-estimator': PiEstimator;
  }
}

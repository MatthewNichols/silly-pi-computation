# silly-pi-computation
Just having some fun computing π with some graphical feedback

## The stages

Each component extends the one before it, so a post can introduce them one at a time.

| Element | Adds |
| --- | --- |
| `<square-plot>` | A unit square. Plot points by clicking, typing coordinates, or calling `plot(x, y)`. |
| `<circle-plot>` | The inscribed circle, with inside and outside points colored differently. |
| `<pi-estimator>` | A stream of random points and a running estimate of π. |

The charts have no buttons of their own. Add controls where you want them and name the chart's `id`
in `for`: `<point-controls>` for plotting by hand, `<estimator-controls>` for `<pi-estimator>`.
The controls don't use shadow DOM, so your page's CSS styles them.

Every chart has a `pointAnimation` property that animates each newly plotted point. `ripple()` is
included, or supply your own function (see [point-animation.ts](src/animations/point-animation.ts)):

```js
import { ripple } from './pi-components.js';
document.querySelector('#square').pointAnimation = ripple({ color: 'teal' });
```

Coordinates run from (0, 0) at bottom-left to (1, 1) at top-right. Colors can be themed with the CSS
properties `--plot-outline`, `--plot-point`, `--plot-inside` and `--plot-outside`.

## Development

```sh
npm install
npm run dev     # preview the post at the URL Vite prints
npm test
npm run build   # writes dist/pi-components.js
```

To embed in a blog post, include the built script and use the elements:

```html
<script type="module" src="pi-components.js"></script>
<square-plot id="square"></square-plot>
<point-controls for="square"></point-controls>
```

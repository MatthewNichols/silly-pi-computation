# silly-pi-computation
Just having some fun computing π with some graphical feedback

## The stages

Each component extends the one before it, so a post can introduce them one at a time.

| Element | Adds |
| --- | --- |
| `<square-plot>` | A unit square. Plot points by clicking, typing coordinates, or calling `plot(x, y)`. |
| `<circle-plot>` | The inscribed circle, with inside and outside points colored differently. |
| `<pi-estimator>` | A stream of points, random by default, and a running estimate of π. |

A chart shows only the plot. Add `<plot-readout for="...">` to show its point counts (and π for the
estimator). To use the numbers yourself, listen for the chart's bubbling `points-change` event and
read `points`, `insideCount` or `summary`.

To change what a readout says, give it a `<template>`. `{{name}}` in its text is replaced with that
property of the chart. Placeholders in attributes are not replaced.

```html
<plot-readout for="estimator">
  <template>After {{points.length}} points, π ≈ {{pi:3}}</template>
</plot-readout>
```

| Placeholder | Available on |
| --- | --- |
| `{{points.length}}`, `{{lastPoint.x}}`, `{{lastPoint.y}}`, `{{summary}}` | all charts |
| `{{insideCount}}`, `{{outsideCount}}` | `<circle-plot>`, `<pi-estimator>` |
| `{{pi}}` | `<pi-estimator>` |

Add `<pi-graph for="...">` to graph how the estimate settles, with the number of points on a
logarithmic scale. Its vertical axis runs from 2 to 4; the `floor` attribute changes the bottom, and
the line leaves the graph when the estimate is below it.

A slider under the graph sets the number of points it starts at, to zoom in on the later part of a
run. While zoomed, the vertical axis fits what is in view. The `from` attribute sets the start too,
and `no-slider` hides the slider.

The charts have no buttons of their own. Add controls where you want them and name the chart's `id`
in `for`: `<point-controls>` for plotting by hand, `<estimator-controls>` for `<pi-estimator>`.
The controls don't use shadow DOM, so your page's CSS styles them.

Add `<source-picker for="...">` to let readers feed the estimator from a CSV file instead. The first
row must name the columns, and two of them are read as x and y. The range of values is guessed and
can be corrected; whole numbers, such as dice rolls, are each placed in the middle of an equal slice.
The file is read in the browser and not uploaded. For another kind of source, set the estimator's
`source` property to an object with `next()` and `rewind()` (see [point-source.ts](src/point-source.ts)).

Every chart has a `pointAnimation` property that animates each newly plotted point. `ripple()` is
included, or supply your own function (see [point-animation.ts](src/animations/point-animation.ts)):

```js
import { ripple } from './pi-components.js';
document.querySelector('#square').pointAnimation = ripple({ color: 'teal' });
```

Coordinates run from (0, 0) at bottom-left to (1, 1) at top-right.

## Theming

Set these CSS properties on a chart, or on any element around it:

| Property | Sets | Default |
| --- | --- | --- |
| `--plot-outline-color` | Color of the square's edge and the circle | `#888` |
| `--plot-outline-width` | Width of the square's edge and the circle | `1px` |
| `--plot-circle-color` | Color of the circle only | `--plot-outline-color` |
| `--plot-circle-width` | Width of the circle only | `--plot-outline-width` |
| `--plot-point-color` | Points on `<square-plot>` | `#2563eb` |
| `--plot-inside-color` | Points inside the circle | `#2563eb` |
| `--plot-outside-color` | Points outside the circle | `#ea580c` |

On `<pi-graph>`, or any element around it:

| Property | Sets | Default |
| --- | --- | --- |
| `--graph-line-color` | The estimate | `#2563eb` |
| `--graph-line-width` | Width of the estimate | `2px` |
| `--graph-pi-color` | The line at π and its label | `#db2777` |
| `--graph-pi-width` | Width of the line at π | `1px` |
| `--graph-grid-color` | Grid lines | `#8884` |

Widths need a unit, such as `2px`. The square's edge updates as soon as a property changes; the
circle and points pick up the change when the chart is next redrawn, for example by `clear()`.

## Development

```sh
npm install
npm run dev     # preview the post at the URL Vite prints
npm test
npm run build   # writes dist/pi-components.js
```

To host the demo page as a Cloudflare Worker, run `npm run deploy`. It builds the page into
`dist-site/` and uploads it as configured in [wrangler.jsonc](wrangler.jsonc). For deploys from git
in the Cloudflare dashboard, set the build command to `npm run build:site` and the deploy command to
`npx wrangler deploy`.

To embed in a blog post, include the built script and use the elements:

```html
<script type="module" src="pi-components.js"></script>
<square-plot id="square"></square-plot>
<plot-readout for="square"></plot-readout>
<point-controls for="square"></point-controls>
```

# silly-pi-computation
Just having some fun computing π with some graphical feedback

## The stages

Each component extends the one before it, so a post can introduce them one at a time.

| Element | Adds |
| --- | --- |
| `<square-plot>` | A unit square. Plot points by clicking, typing coordinates, or calling `plot(x, y)`. |
| `<circle-plot>` | The inscribed circle, with inside and outside points colored differently. |
| `<pi-estimator>` | A stream of random points and a running estimate of π. |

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
<square-plot></square-plot>
```

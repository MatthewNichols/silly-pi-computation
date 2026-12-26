/**
 * @file Supporting math for the π graph: the history of the running estimate.
 */

import { estimatePi, isInInscribedCircle, type Point } from './geometry.ts';

/** The estimate of π after the first `n` points. */
export interface Sample {
  n: number;
  pi: number;
}

// Kept samples are at least this far apart, which suits a logarithmic axis.
const SPACING = 1.005;

/**
 * The history of the running estimate. It keeps every early point and thins out
 * later ones, so it stays small however long a run is.
 */
export class Convergence {
  #samples: Sample[] = [];
  #latest: Sample | undefined;
  #count = 0;
  #inside = 0;
  #next = 1;

  /** How many points have been added. */
  get count(): number {
    return this.#count;
  }

  /** The kept samples, always ending with the current estimate. */
  get samples(): readonly Sample[] {
    const latest = this.#latest;
    return latest && latest !== this.#samples.at(-1) ? [...this.#samples, latest] : this.#samples;
  }

  add(point: Point): void {
    const n = ++this.#count;
    if (isInInscribedCircle(point)) this.#inside++;
    this.#latest = { n, pi: estimatePi(this.#inside, n)! };
    if (n < this.#next) return;
    this.#samples.push(this.#latest);
    this.#next = n * SPACING;
  }
}

// About as many samples as the graph can show.
const WINDOW_SAMPLES = 2000;

/**
 * The estimate from the `from`th point onwards, for a zoomed view. It is worked
 * out from the points themselves, so it has more detail than the thinned history.
 */
export function samplesFrom(points: readonly Point[], from: number): Sample[] {
  const spacing = (points.length / from) ** (1 / WINDOW_SAMPLES);
  const samples: Sample[] = [];
  let inside = 0;
  let next = from;
  points.forEach((point, i) => {
    if (isInInscribedCircle(point)) inside++;
    const n = i + 1;
    if (n < from || (n < next && n < points.length)) return;
    samples.push({ n, pi: estimatePi(inside, n)! });
    next = n * spacing;
  });
  return samples;
}

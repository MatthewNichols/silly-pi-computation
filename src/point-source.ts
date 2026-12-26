import type { Point } from './geometry.ts';

/** Somewhere a `<pi-estimator>` gets its points from. */
export interface PointSource {
  /** The next point, or undefined when there are no more. */
  next(): Point | undefined;
  /** Starts again from the first point. */
  rewind(): void;
}

export const randomSource: PointSource = {
  next: () => ({ x: Math.random(), y: Math.random() }),
  rewind: () => {},
};

/** Gives out the listed points once each, in order. */
export function listSource(points: readonly Point[]): PointSource {
  let index = 0;
  return {
    next: () => points[index++],
    rewind: () => {
      index = 0;
    },
  };
}

/** A cell's number, or NaN if it is blank or isn't one. */
export function toNumber(cell: string | undefined): number {
  return cell?.trim() ? Number(cell) : NaN;
}

/**
 * Turns two columns of numbers into points in the unit square, scaling `low`
 * to `high` onto each side. Rows without two numbers in that range are skipped.
 *
 * Whole numbers, such as dice rolls, each stand for an equal slice of the side
 * and are placed in the middle of it.
 */
export function columnsToPoints(
  rows: readonly string[][],
  xColumn: number,
  yColumn: number,
  low: number,
  high: number,
): Point[] {
  const pairs = rows
    .map((row) => [toNumber(row[xColumn]), toNumber(row[yColumn])] as const)
    .filter((pair) => pair.every((value) => value >= low && value <= high));
  const whole = [low, high, ...pairs.flat()].every(Number.isInteger);
  const offset = whole ? 0.5 : 0;
  const span = high - low + (whole ? 1 : 0);
  if (span <= 0) return [];
  const scale = (value: number) => (value - low + offset) / span;
  return pairs.map(([x, y]) => ({ x: scale(x), y: scale(y) }));
}

/** A starting guess at the range of the values, for the user to correct. */
export function guessRange(values: readonly number[]): { low: number; high: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const value of values) {
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  if (min > max) return { low: 0, high: 1 };
  // Dice and the like start at 1, even if a 1 was never rolled.
  if (values.every(Number.isInteger)) return { low: min >= 1 ? 1 : min, high: max };
  return min >= 0 && max <= 1 ? { low: 0, high: 1 } : { low: min, high: max };
}

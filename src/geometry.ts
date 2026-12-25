/** A point in the unit square: (0, 0) is bottom-left, (1, 1) is top-right. */
export interface Point {
  x: number;
  y: number;
}

export function isInUnitSquare({ x, y }: Point): boolean {
  return x >= 0 && x <= 1 && y >= 0 && y <= 1;
}

/** Whether a point is in the circle inscribed in the unit square. */
export function isInInscribedCircle({ x, y }: Point): boolean {
  return (x - 0.5) ** 2 + (y - 0.5) ** 2 <= 0.25;
}

/**
 * The circle covers π/4 of the square's area, so for uniformly random points
 * π ≈ 4 × inside / total.
 */
export function estimatePi(inside: number, total: number): number | undefined {
  return total === 0 ? undefined : (4 * inside) / total;
}

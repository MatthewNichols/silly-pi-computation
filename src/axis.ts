/** Round steps of 1, 2 or 5 times a power of ten, giving about `count` ticks. */
export function linearTicks(min: number, max: number, count = 4): { values: number[]; decimals: number } {
  const rough = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = power * ([1, 2, 5].find((m) => m * power >= rough * (1 - 1e-9)) ?? 10);
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  const values: number[] = [];
  // Counting in whole steps, then rounding, keeps values like 3.12 exact.
  for (let i = Math.ceil(min / step); i * step <= max + step / 1000; i++) values.push(Number((i * step).toFixed(decimals)));
  return { values, decimals };
}

/** Ticks for a logarithmic axis, however wide or narrow its range. */
export function logTicks(min: number, max: number): number[] {
  const ratio = max / min;
  // Too narrow for round powers to land in it.
  if (ratio < 8) return linearTicks(min, max, 5).values;
  const multiples = ratio < 100 ? [1, 2, 5] : [1];
  const values: number[] = [];
  for (let power = 10 ** Math.floor(Math.log10(min)); power <= max; power *= 10) {
    values.push(...multiples.map((m) => m * power).filter((v) => v >= min && v <= max));
  }
  return values;
}

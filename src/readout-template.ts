// {{ name }}, {{ name.nested }} or {{ name:2 }} to choose the number of decimals.
const PLACEHOLDER = /\{\{\s*([\w.]+)\s*(?::\s*(\d+)\s*)?\}\}/g;

// Values that should keep their decimals even when they happen to be whole numbers.
const DEFAULT_DECIMALS: Record<string, number> = { pi: 5 };

/**
 * Replaces each placeholder with the named property of `source`. A name that
 * `source` doesn't have is left as written, to make typos easy to spot. A
 * property without a value yet, such as π before any points, shows as `?`.
 */
export function fillTemplate(text: string, source: object): string {
  return text.replace(PLACEHOLDER, (placeholder, path: string, decimals?: string) => {
    const [first = '', ...rest] = path.split('.');
    if (!(first in source)) return placeholder;
    let value: unknown = (source as Record<string, unknown>)[first];
    for (const key of rest) value = (value as Record<string, unknown> | undefined)?.[key];
    if (value === undefined) return '?';
    if (typeof value !== 'number') return String(value);
    const digits = decimals === undefined ? DEFAULT_DECIMALS[path] : Number(decimals);
    if (digits !== undefined) return value.toFixed(digits);
    return Number.isInteger(value) ? value.toLocaleString() : value.toFixed(3);
  });
}

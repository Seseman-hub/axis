
export function formatNumber(
  value: number,
  precision = 12
): string {
  if (Number.isNaN(value)) return 'NaN';

  if (!Number.isFinite(value)) {
    return value > 0 ? 'Infinity' : '-Infinity';
  }

  if (Object.is(value, -0)) return '0';

  return Number(value.toPrecision(precision)).toString();
}

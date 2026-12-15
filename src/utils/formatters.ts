/* src/utils/formatters.ts */

export function formatCurrency(val: unknown): string {
  if (val === null || val === undefined) return '0.00';
  const num = Number(val);
  return Number.isNaN(num) ? '0.00' : num.toFixed(2);
}

export function formatCompactCurrency(val: number): string {
  if (!Number.isFinite(val)) return '$0';
  return Number.isInteger(val) ? `$${val}` : `$${val.toFixed(2)}`;
}
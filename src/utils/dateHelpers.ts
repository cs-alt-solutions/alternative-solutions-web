/* src/utils/dateHelpers.ts */

export function parseDateSafe(dateVal?: string | number | null): Date | null {
  if (dateVal == null || dateVal === '') return null;
  if (typeof dateVal === 'number' && dateVal < 2_000_000_000) {
    const fromUnix = new Date(dateVal * 1000);
    return Number.isNaN(fromUnix.getTime()) ? null : fromUnix;
  }
  const str = String(dateVal);
  const parts = str.split('T')[0].split('-').map(Number);
  const target =
    parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(str);
  return Number.isNaN(target.getTime()) ? null : target;
}

export function isDateExpired(dateVal?: string | number | null): boolean {
  const target = parseDateSafe(dateVal);
  if (!target) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return target.getTime() < today.getTime();
}

export function formatShortDate(dateVal?: string | number | null): string | null {
  const parsed = parseDateSafe(dateVal);
  if (!parsed) return null;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
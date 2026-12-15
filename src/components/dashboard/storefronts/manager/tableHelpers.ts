/* src/components/dashboard/storefronts/manager/tableHelpers.ts */
import { STOREFRONT_MANAGER_COPY } from '@/config/dashboard/manager';

export function getRowStyle(
  status: string,
  isOffline: boolean,
  isTemplate: boolean,
  hasPaymentIssue: boolean
): string {
  if (hasPaymentIssue) return 'bg-rose-500/[0.04] border-l-2 border-l-rose-500';
  if (isTemplate || status === 'LIVE_TEST') {
    return 'bg-fuchsia-500/[0.02] border-l-2 border-l-fuchsia-500/40';
  }
  if (isOffline) return 'opacity-60 border-l-2 border-l-transparent';

  switch (status) {
    case 'ACTIVE':
    case 'LIVE':
      return 'bg-emerald-500/[0.02] border-l-2 border-l-emerald-500/50';
    case 'IN_REVIEW':
      return 'bg-cyan-500/[0.02] border-l-2 border-l-cyan-500/50';
    case 'CONTENT_ASSEMBLY':
      return 'bg-indigo-500/[0.02] border-l-2 border-l-indigo-500/50';
    case 'BUILDING_CORE':
      return 'bg-fuchsia-500/[0.02] border-l-2 border-l-fuchsia-500/50';
    case 'AWAITING_ASSETS':
      return 'bg-violet-500/[0.02] border-l-2 border-l-violet-500/50';
    case 'ONBOARDING':
      return 'bg-amber-500/[0.02] border-l-2 border-l-amber-500/50';
    case 'ON_HOLD':
      return 'bg-rose-500/[0.02] border-l-2 border-l-rose-500/50';
    default:
      return 'bg-zinc-500/[0.02] border-l-2 border-l-zinc-500/50';
  }
}

export function getCategoryLabel(
  rawCat: string,
  masterIndustries: { id: string; label: string }[]
): string {
  const copy = STOREFRONT_MANAGER_COPY.TABLE;
  if (!rawCat) return copy.EMPTY_CELL;
  const match = masterIndustries.find(
    (c) =>
      c.id.toLowerCase() === rawCat.toLowerCase() ||
      c.label.toLowerCase() === rawCat.toLowerCase()
  );
  return match ? match.label : rawCat;
}

export function getStageTiming(store: any) {
  const copy = STOREFRONT_MANAGER_COPY.TABLE;
  const notes = Array.isArray(store.audit_notes) ? store.audit_notes : [];
  const lastAuditTimestamp = notes.length > 0 ? notes[notes.length - 1]?.timestamp : null;
  const stageDate = new Date(lastAuditTimestamp || store.updated_at || store.created_at);
  const createdDate = new Date(store.created_at);

  const daysInStage = Math.max(
    0,
    Math.floor((Date.now() - stageDate.getTime()) / (1000 * 60 * 60 * 24))
  );
  const stageBadgeText =
    daysInStage === 0
      ? copy.TODAY
      : daysInStage === 1
        ? copy.DAY_1
        : `${daysInStage}${copy.DAYS_IN_STAGE_SUFFIX}`;

  return {
    daysInStage,
    stageBadgeText,
    formattedCreated: createdDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    formattedStageDate: stageDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  };
}
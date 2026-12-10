/* src/components/portal/billing-plans/domain-concierge/types.ts */

export type ConciergeStep = 'initial' | 'diagnostic' | 'buy' | 'bind' | 'config';

export type DiagnosticState = 'builder' | 'parked' | 'social' | 'unknown' | null;

export interface BuilderGuide {
  id: string;
  label: string;
  loginLabel?: string;
  loginUrl?: string;
  steps: string[];
}
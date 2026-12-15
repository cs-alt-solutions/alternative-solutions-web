/* src/app/actions/billing/ledger/types.ts */

export interface LedgerMetrics {
  gross: number;
  net: number;
  discount: number;
  foundation: number;
  pro: number;
  activeCount: number;
  collectedThisMonth: number;
  upcomingThisMonth: number;
  cashPassCount: number;
}

export interface LedgerHealth {
  live: number;
  pipeline: number;
  paused: number;
  pastDue: number;
  atRiskAmount: number;
}

export interface MonthlyRevenuePoint {
  key: string;
  label: string;
  shortLabel: string;
  cleared: number;
  cashPassCleared: number;
  expected: number;
  remaining: number;
  atRisk: number;
  invoiceCount: number;
  stdCount: number;
  proCount: number;
  cashPassCount: number;
  promoCount: number;
  isCurrent: boolean;
}

export interface LiveSubSnapshot {
  id: string;
  customerId: string;
  status: string;
  priceId: string | null;
  amount: number | null;
  isPro: boolean;
}
/* src/app/portal/[clientId]/billing/page.tsx */
import React from 'react';
import BillingModule from '@/components/portal/billing-plans/BillingModule';
import { guardOnboardingSubroute } from '@/utils/portal-server';

export default async function BillingPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  await guardOnboardingSubroute(clientId);
  return <BillingModule clientId={clientId} />;
}
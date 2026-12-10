/* src/app/portal/[clientId]/support/page.tsx */
import React from 'react';
import SupportModule from '@/components/portal/support/SupportModule';
import { guardOnboardingSubroute } from '@/utils/portal-server';

export default async function SupportPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  await guardOnboardingSubroute(clientId);
  return <SupportModule clientId={clientId} />;
}
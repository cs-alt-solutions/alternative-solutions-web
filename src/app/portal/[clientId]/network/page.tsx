/* src/app/portal/[clientId]/network/page.tsx */
import React from 'react';
import NetworkModule from '@/components/portal/network/NetworkModule';
import { guardOnboardingSubroute } from '@/utils/portal-server';

export default async function NetworkPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  await guardOnboardingSubroute(clientId);
  return <NetworkModule clientId={clientId} />;
}
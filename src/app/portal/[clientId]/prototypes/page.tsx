/* src/app/portal/[clientId]/prototypes/page.tsx */
import React from 'react';
import DeveloperToolsModule from '@/components/portal/developer-tools/DeveloperToolsModule';
import { guardOnboardingSubroute } from '@/utils/portal-server';

export default async function DeveloperToolsPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  await guardOnboardingSubroute(clientId);
  return <DeveloperToolsModule clientId={clientId} />;
}
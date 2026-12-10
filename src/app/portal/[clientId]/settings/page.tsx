/* src/app/portal/[clientId]/settings/page.tsx */
import React from 'react';
import SettingsModule from '@/components/portal/settings/SettingsModule';
import { guardOnboardingSubroute } from '@/utils/portal-server';

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  await guardOnboardingSubroute(clientId);
  return <SettingsModule clientId={clientId} />;
}
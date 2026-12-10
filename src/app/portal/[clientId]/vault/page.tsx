/* src/app/portal/[clientId]/vault/page.tsx */
import React from 'react';
import MediaVaultModule from '@/components/portal/media-vault/MediaVaultModule';
import { guardOnboardingSubroute } from '@/utils/portal-server';

export default async function MediaVaultPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  await guardOnboardingSubroute(clientId);
  return <MediaVaultModule clientId={clientId} />;
}
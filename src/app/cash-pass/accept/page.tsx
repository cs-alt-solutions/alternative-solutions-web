/* src/app/cash-pass/accept/page.tsx */
import React from 'react';
import Link from 'next/link';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { AlertTriangle } from 'lucide-react';
import { verifyCashPassToken } from '@/utils/cash-pass-token';
import CashPassAcceptClient from '@/components/cash-pass/CashPassAcceptClient';
import type { CashPassTerm } from '@/utils/portal';

export const dynamic = 'force-dynamic';

export default async function CashPassAcceptPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const storefrontId = typeof params.storefrontId === 'string' ? params.storefrontId : '';
  const rawTier = typeof params.tier === 'string' ? params.tier : 'Standard';
  const planTier: 'Standard' | 'Professional' = rawTier.toLowerCase().includes('pro')
    ? 'Professional'
    : 'Standard';
  const rawTerm = Number(typeof params.term === 'string' ? params.term : 6);
  const initialTerm: CashPassTerm = rawTerm === 3 || rawTerm === 12 ? rawTerm : 6;
  const token = typeof params.token === 'string' ? params.token : '';

  const isValid = storefrontId && token && verifyCashPassToken(storefrontId, planTier, token);

  let businessName: string | null = null;
  if (isValid) {
    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string
    );
    const { data } = await supabaseAdmin
      .from('storefronts')
      .select('business_name')
      .eq('id', storefrontId)
      .single();
    businessName = data?.business_name || null;
  }

  return (
    <div className="min-h-screen w-full bg-[#0B0F19] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-0 opacity-[0.06]">
        <img
          src="/logo.png"
          alt="Alternative Solutions"
          className="w-150 h-150 md:w-250 md:h-250 object-contain grayscale max-w-none"
        />
      </div>

      <div className="relative z-10 w-full flex justify-center">
        {!isValid || !businessName ? (
          <div className="max-w-md w-full bg-zinc-950/90 border border-rose-500/30 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
            <h1 className="text-xl font-black text-white uppercase tracking-widest">
              Link Expired or Invalid
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              This Cash Pass link isn&rsquo;t valid anymore. Shoot Courtney a quick reply and she
              will send a fresh one right over.
            </p>
            <Link
              href="/login"
              className="inline-block px-6 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-bold uppercase tracking-widest text-white hover:border-cyan-500 transition-colors"
            >
              Go to Portal Login
            </Link>
          </div>
        ) : (
          <CashPassAcceptClient
            storefrontId={storefrontId}
            businessName={businessName}
            planTier={planTier}
            initialTerm={initialTerm}
            token={token}
          />
        )}
      </div>
    </div>
  );
}
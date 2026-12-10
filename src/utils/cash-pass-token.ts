/* src/utils/cash-pass-token.ts */
import crypto from 'crypto';

function getSigningSecret(): string {
  const secret =
    process.env.CASH_PASS_TOKEN_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.STRIPE_SECRET_KEY;

  if (!secret) {
    throw new Error('Missing server signing secret for Cash Pass links.');
  }
  return secret;
}

export function signCashPassToken(storefrontId: string, planTier: string): string {
  const normalizedTier = planTier.toLowerCase().includes('pro') ? 'Professional' : 'Standard';
  const payload = `cash-pass:${storefrontId}:${normalizedTier}`;
  return crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('hex');
}

export function verifyCashPassToken(
  storefrontId: string,
  planTier: string,
  token: string
): boolean {
  if (!storefrontId || !token) return false;
  const expected = signCashPassToken(storefrontId, planTier);
  if (expected.length !== token.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token));
  } catch {
    return false;
  }
}
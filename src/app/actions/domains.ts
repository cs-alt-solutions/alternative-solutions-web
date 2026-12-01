/* src/app/actions/domains.ts */
'use server';

import { verifyBillingAccess } from './billing/security';

function getVercelConfig() {
  const projectId = process.env.VERCEL_PROJECT_ID;
  const authToken = process.env.VERCEL_AUTH_TOKEN;
  if (!projectId || !authToken) {
    throw new Error('Missing VERCEL_PROJECT_ID or VERCEL_AUTH_TOKEN environment variables.');
  }
  return { projectId, authToken };
}

function normalizeDomain(domain: string) {
  return domain
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .toLowerCase();
}

export async function addCustomDomainToVercel(clientId: string, domain: string) {
  try {
    const { supabase } = await verifyBillingAccess({ storefrontId: clientId });
    const { projectId, authToken } = getVercelConfig();
    const cleanDomain = normalizeDomain(domain);

    if (!cleanDomain || !cleanDomain.includes('.')) {
      throw new Error('Please enter a valid domain name (e.g., mybrand.com).');
    }

    const response = await fetch(`https://api.vercel.com/v10/projects/${projectId}/domains`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: cleanDomain }),
    });

    const data = await response.json();

    if (!response.ok && data?.error?.code !== 'domain_already_in_use') {
      throw new Error(data.error?.message || 'Failed to attach domain to Vercel network.');
    }

    const { error: dbError } = await supabase
      .from('storefronts')
      .update({ custom_domain: cleanDomain })
      .eq('id', clientId);

    if (dbError) {
      throw new Error('Domain attached to Vercel, but failed to save to database.');
    }

    return { success: true, data: cleanDomain, verified: Boolean(data?.verified) };
  } catch (error: any) {
    console.error('Vercel Domain Pipeline Error:', error);
    return { success: false, error: error.message };
  }
}

export async function verifyCustomDomainOnVercel(clientId: string, domain: string) {
  try {
    await verifyBillingAccess({ storefrontId: clientId });
    const { projectId, authToken } = getVercelConfig();
    const cleanDomain = normalizeDomain(domain);

    // Check exact domain first, then fallback to www/apex counterpart if needed
    const altDomain = cleanDomain.startsWith('www.')
      ? cleanDomain.replace(/^www\./, '')
      : `www.${cleanDomain}`;

    let matchedDomain = cleanDomain;
    let domainRes = await fetch(
      `https://api.vercel.com/v9/projects/${projectId}/domains/${cleanDomain}`,
      { headers: { Authorization: `Bearer ${authToken}` }, cache: 'no-store' }
    );

    if (domainRes.status === 404) {
      const altRes = await fetch(
        `https://api.vercel.com/v9/projects/${projectId}/domains/${altDomain}`,
        { headers: { Authorization: `Bearer ${authToken}` }, cache: 'no-store' }
      );
      if (altRes.ok) {
        domainRes = altRes;
        matchedDomain = altDomain;
      }
    }

    if (domainRes.status === 404) {
      return { success: true, attached: false, verified: false, misconfigured: false };
    }

    const configRes = await fetch(
      `https://api.vercel.com/v6/domains/${matchedDomain}/config?projectIdOrName=${encodeURIComponent(projectId)}`,
      { headers: { Authorization: `Bearer ${authToken}` }, cache: 'no-store' }
    );

    const domainData = await domainRes.json();
    const configData = configRes.ok ? await configRes.json() : {};

    // Pull Vercel's live project-specific recommended IPv4 & CNAME
    const recommendedIPv4 =
      configData?.recommendedIPv4?.[0]?.value?.[0] || '76.76.21.21';
    const rawCname =
      configData?.recommendedCNAME?.[0]?.value || 'cname.vercel-dns.com';
    const recommendedCNAME = String(rawCname).replace(/\.$/, '');

    return {
      success: true,
      attached: true,
      verified: Boolean(domainData?.verified) && !configData?.misconfigured,
      misconfigured: Boolean(configData?.misconfigured),
      verification: domainData?.verification || [],
      recommendedIPv4,
      recommendedCNAME,
    };
  } catch (error: any) {
    console.error('Vercel Domain Verify Error:', error);
    return { success: false, error: error.message };
  }
}

export async function removeCustomDomainFromVercel(clientId: string, domain: string) {
  try {
    const { supabase } = await verifyBillingAccess({ storefrontId: clientId });
    const { projectId, authToken } = getVercelConfig();
    const cleanDomain = normalizeDomain(domain);

    const response = await fetch(
      `https://api.vercel.com/v9/projects/${projectId}/domains/${cleanDomain}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );

    if (!response.ok && response.status !== 404) {
      const data = await response.json();
      throw new Error(data.error?.message || 'Failed to remove domain from Vercel.');
    }

    const { error: dbError } = await supabase
      .from('storefronts')
      .update({ custom_domain: null })
      .eq('id', clientId);

    if (dbError) {
      throw new Error('Domain removed from Vercel, but failed to update database.');
    }

    return { success: true };
  } catch (error: any) {
    console.error('Vercel Domain Removal Error:', error);
    return { success: false, error: error.message };
  }
}
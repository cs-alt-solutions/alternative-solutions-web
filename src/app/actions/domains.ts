/* src/app/actions/domains.ts */
'use server';

import { verifyBillingAccess } from './billing/security';

function getVercelConfig() {
  const projectId = process.env.STOREFRONT_VERCEL_PROJECT_ID?.trim();
  const authToken = process.env.VERCEL_AUTH_TOKEN?.trim();
  const teamId = process.env.VERCEL_TEAM_ID?.trim();

  if (!projectId || !authToken) {
    throw new Error(
      'Missing STOREFRONT_VERCEL_PROJECT_ID or VERCEL_AUTH_TOKEN environment variables.'
    );
  }
  return { projectId, authToken, teamId };
}

function normalizeDomain(domain: string) {
  return domain
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/.*$/, '')
    .toLowerCase();
}

function isApexDomain(domain: string) {
  // True for root domains like "divisionbakeryco.com", false for subdomains like "shop.divisionbakeryco.com"
  return domain.split('.').length === 2;
}

export async function addCustomDomainToVercel(clientId: string, domain: string) {
  try {
    const { supabase } = await verifyBillingAccess({ storefrontId: clientId });
    const { projectId, authToken, teamId } = getVercelConfig();
    const cleanDomain = normalizeDomain(domain);
    const teamQuery = teamId ? `?teamId=${encodeURIComponent(teamId)}` : '';

    if (!cleanDomain || !cleanDomain.includes('.')) {
      throw new Error('Please enter a valid domain name (e.g., mybrand.com).');
    }

    // 1. Attach the root domain to Vercel (Production)
    const rootRes = await fetch(
      `https://api.vercel.com/v10/projects/${projectId}/domains${teamQuery}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: cleanDomain }),
      }
    );

    const rootData = await rootRes.json().catch(() => ({}));

    if (!rootRes.ok && rootData?.error?.code !== 'domain_already_in_use') {
      throw new Error(
        rootData?.error?.message || 'Failed to attach domain to Vercel network.'
      );
    }

    // 2. Automatically attach www. with a 308 redirect to the root domain
    const attachWww = isApexDomain(cleanDomain);
    if (attachWww) {
      const wwwDomain = `www.${cleanDomain}`;
      const wwwRes = await fetch(
        `https://api.vercel.com/v10/projects/${projectId}/domains${teamQuery}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${authToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: wwwDomain,
            redirect: cleanDomain,
            redirectStatusCode: 308,
          }),
        }
      );

      const wwwData = await wwwRes.json().catch(() => ({}));

      if (!wwwRes.ok && wwwData?.error?.code !== 'domain_already_in_use') {
        throw new Error(
          wwwData?.error?.message ||
            `Attached ${cleanDomain}, but failed to attach ${wwwDomain}.`
        );
      }
    }

    // 3. Save the root domain to Supabase
    const { error: dbError } = await supabase
      .from('storefronts')
      .update({ custom_domain: cleanDomain })
      .eq('id', clientId);

    if (dbError) {
      throw new Error('Domain attached to Vercel, but failed to save to database.');
    }

    return {
      success: true,
      data: cleanDomain,
      wwwAttached: attachWww,
      verified: Boolean(rootData?.verified),
    };
  } catch (error: any) {
    console.error('Vercel Domain Pipeline Error:', error);
    return { success: false, error: error.message };
  }
}

export async function verifyCustomDomainOnVercel(clientId: string, domain: string) {
  try {
    await verifyBillingAccess({ storefrontId: clientId });
    const { projectId, authToken, teamId } = getVercelConfig();
    const cleanDomain = normalizeDomain(domain);
    const teamQuery = teamId ? `?teamId=${encodeURIComponent(teamId)}` : '';

    const fetchProjectDomain = async (target: string) =>
      fetch(`https://api.vercel.com/v9/projects/${projectId}/domains/${target}${teamQuery}`, {
        headers: { Authorization: `Bearer ${authToken}` },
        cache: 'no-store',
      });

    let matchedDomain = cleanDomain;
    let domainRes = await fetchProjectDomain(cleanDomain);

    if (domainRes.status === 401 || domainRes.status === 403) {
      const errData = await domainRes.json().catch(() => ({}));
      return {
        success: false,
        error: `Vercel Auth Error (${domainRes.status}): ${errData?.error?.message || 'Check VERCEL_AUTH_TOKEN'}`,
      };
    }

    if (domainRes.status === 404) {
      const altDomain = `www.${cleanDomain}`;
      const altRes = await fetchProjectDomain(altDomain);

      if (altRes.ok) {
        domainRes = altRes;
        matchedDomain = altDomain;
      } else if (altRes.status === 404) {
        const projRes = await fetch(
          `https://api.vercel.com/v9/projects/${projectId}${teamQuery}`,
          { headers: { Authorization: `Bearer ${authToken}` }, cache: 'no-store' }
        );

        if (!projRes.ok) {
          return {
            success: false,
            error: `Vercel Project Not Found for ID "${projectId}". Verify STOREFRONT_VERCEL_PROJECT_ID.`,
          };
        }

        const projData = await projRes.json().catch(() => ({}));
        if (projData?.name && projData.name !== 'portfolio-template-engine') {
          return {
            success: false,
            error: `Wrong Vercel Project: STOREFRONT_VERCEL_PROJECT_ID is pointing to "${projData.name}" instead of "portfolio-template-engine".`,
          };
        }

        return { success: true, attached: false, verified: false, misconfigured: false };
      } else {
        const altErr = await altRes.json().catch(() => ({}));
        return {
          success: false,
          error: `Vercel Lookup Error (${altRes.status}): ${altErr?.error?.message || 'Unknown error'}`,
        };
      }
    } else if (!domainRes.ok) {
      const errData = await domainRes.json().catch(() => ({}));
      return {
        success: false,
        error: `Vercel Error (${domainRes.status}): ${errData?.error?.message || 'Lookup failed'}`,
      };
    }

    const configUrl = `https://api.vercel.com/v6/domains/${matchedDomain}/config?projectIdOrName=${encodeURIComponent(projectId)}${teamId ? `&teamId=${encodeURIComponent(teamId)}` : ''}`;
    const configRes = await fetch(configUrl, {
      headers: { Authorization: `Bearer ${authToken}` },
      cache: 'no-store',
    });

    const domainData = await domainRes.json();
    const configData = configRes.ok ? await configRes.json() : {};

    const recommendedIPv4 = configData?.recommendedIPv4?.[0]?.value?.[0] || '76.76.21.21';
    const rawCname = configData?.recommendedCNAME?.[0]?.value || 'cname.vercel-dns.com';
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
    const { projectId, authToken, teamId } = getVercelConfig();
    const cleanDomain = normalizeDomain(domain);
    const teamQuery = teamId ? `?teamId=${encodeURIComponent(teamId)}` : '';

    // Delete www. first so Vercel doesn't leave an orphaned redirect or reject removing the target
    const domainsToRemove = isApexDomain(cleanDomain)
      ? [`www.${cleanDomain}`, cleanDomain]
      : [cleanDomain];

    for (const target of domainsToRemove) {
      const response = await fetch(
        `https://api.vercel.com/v9/projects/${projectId}/domains/${target}${teamQuery}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );

      if (!response.ok && response.status !== 404) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.error?.message || `Failed to remove ${target} from Vercel.`);
      }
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
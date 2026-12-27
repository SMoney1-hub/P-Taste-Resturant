import { DEFAULT_TENANT_SLUG, PLATFORM_BASE_DOMAIN } from '../config/constants';
import type { DomainMapping, Restaurant } from '../types';

export function resolveTenantByHostname(params: {
  hostname: string;
  restaurants: Restaurant[];
  domains: DomainMapping[];
  baseDomain?: string;
}): Restaurant | null {
  const host = params.hostname.toLowerCase().trim().split(':')[0];
  const base = (params.baseDomain ?? PLATFORM_BASE_DOMAIN).toLowerCase();

  // 1. Exact active domain mapping (custom domain or platform subdomain)
  const exactDomain = params.domains.find(
    (d) => d.hostname.toLowerCase() === host && d.status === 'active'
  );
  if (exactDomain) {
    return params.restaurants.find((r) => r.id === exactDomain.restaurantId) ?? null;
  }

  // 2. Wildcard platform subdomain (<slug>.corestackrestaurant.com)
  if (host.endsWith(`.${base}`)) {
    const sub = host.slice(0, -(base.length + 1));
    if (sub && sub !== 'www' && sub !== 'admin' && sub !== 'app') {
      return params.restaurants.find((r) => r.slug.toLowerCase() === sub) ?? null;
    }
  }

  // 3. Fallback for localhost / preview environments
  return params.restaurants.find((r) => r.slug === DEFAULT_TENANT_SLUG) ?? params.restaurants[0] ?? null;
}

export function buildTenantCartStorageKey(restaurantId: string): string {
  return `corestack_cart_v1_${restaurantId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

export function buildStorefrontUrl(slug: string, baseDomain = PLATFORM_BASE_DOMAIN): string {
  return `https://${slug}.${baseDomain}`;
}

export function buildDomainDnsInstructions(hostname: string, verificationToken: string, cnameTarget: string) {
  const cleanHost = hostname.toLowerCase().trim();
  const isApex = cleanHost.split('.').length === 2;
  return {
    ownershipRecord: {
      type: 'TXT',
      host: `_corestack.${cleanHost}`,
      value: verificationToken,
    },
    routingRecord: isApex
      ? {
          type: 'A',
          host: '@',
          value: 'Set PLATFORM_SERVER_IP in hosting configuration',
        }
      : {
          type: 'CNAME',
          host: cleanHost.split('.')[0],
          value: cnameTarget,
        },
  };
}

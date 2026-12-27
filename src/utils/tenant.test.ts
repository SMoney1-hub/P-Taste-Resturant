import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTenantCartStorageKey, resolveTenantByHostname } from './tenant';
import type { Restaurant } from '../types';

const mockRestaurants: Restaurant[] = [
  { id: 'ptaste', slug: 'ptaste', name: 'P-Taste Restaurant' } as Restaurant,
  { id: 'mama-put', slug: 'mamaput', name: 'Mama Put Express' } as Restaurant,
];

test('resolves active custom domain before fallback', () => {
  const match = resolveTenantByHostname({
    hostname: 'www.ptasterestaurant.com',
    restaurants: mockRestaurants,
    domains: [
      {
        id: 'd1',
        hostname: 'www.ptasterestaurant.com',
        restaurantId: 'ptaste',
        type: 'custom',
        status: 'active',
        isPrimary: true,
        verificationToken: 'tok_12345678',
        updatedAt: '',
      },
    ],
  });
  assert.equal(match?.id, 'ptaste');
});

test('ignores unverified custom domains and resolves wildcard subdomain', () => {
  const unverified = resolveTenantByHostname({
    hostname: 'mamaput.corestackrestaurant.com',
    restaurants: mockRestaurants,
    domains: [
      {
        id: 'd2',
        hostname: 'mamaput.corestackrestaurant.com',
        restaurantId: 'ptaste',
        type: 'custom',
        status: 'pending_verification',
        isPrimary: false,
        verificationToken: 'tok_12345678',
        updatedAt: '',
      },
    ],
  });
  assert.equal(unverified?.id, 'mama-put');
});

test('builds isolated tenant cart storage keys', () => {
  assert.notEqual(buildTenantCartStorageKey('ptaste'), buildTenantCartStorageKey('mama-put'));
  assert.equal(buildTenantCartStorageKey('../evil'), 'corestack_cart_v1_evil');
});

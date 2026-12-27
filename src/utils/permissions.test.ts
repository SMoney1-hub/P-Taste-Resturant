import test from 'node:test';
import assert from 'node:assert/strict';
import { canAccessSection, canCollectCash, canManageStaff } from './permissions';

test('owner has full access including staff and settings', () => {
  assert.equal(canAccessSection('owner', 'staff'), true);
  assert.equal(canManageStaff('owner'), true);
  assert.equal(canCollectCash('owner'), true);
});

test('menu manager cannot access orders, payments, or staff', () => {
  assert.equal(canAccessSection('menu_manager', 'menu'), true);
  assert.equal(canAccessSection('menu_manager', 'orders'), false);
  assert.equal(canAccessSection('menu_manager', 'staff'), false);
  assert.equal(canCollectCash('menu_manager'), false);
});

test('order manager can manage orders and collect cash but not edit menu', () => {
  assert.equal(canAccessSection('order_manager', 'orders'), true);
  assert.equal(canCollectCash('order_manager'), true);
  assert.equal(canAccessSection('order_manager', 'menu'), false);
});

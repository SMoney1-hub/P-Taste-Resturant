import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDeliveryFeeKobo,
  calculateDiscountKobo,
  calculateOrderTotals,
  calculateUnitPriceKobo,
  canTransitionOrderStatus,
  formatNaira,
  isSafeHttpUrl,
  nairaToKobo,
} from './commerce';

test('kobo conversion and NGN formatting remain exact', () => {
  assert.equal(nairaToKobo(4500), 450000);
  assert.equal(nairaToKobo(-100), 0);
  assert.match(formatNaira(450000), /4,500/);
});

test('unit price includes selected variation and extras', () => {
  const unit = calculateUnitPriceKobo(
    350000,
    { id: 'lg', label: 'Large', priceDeltaKobo: 100000 },
    [
      { id: 'dodo', label: 'Fried Plantain', priceKobo: 80000 },
      { id: 'slaw', label: 'Coleslaw', priceKobo: 60000 },
    ]
  );
  assert.equal(unit, 590000);
});

test('delivery fee enforces minimum order and free delivery threshold', () => {
  const zone = {
    id: 'ikole-core',
    restaurantId: 'ptaste',
    name: 'Ikole Central',
    feeKobo: 100000,
    minOrderKobo: 300000,
    freeThresholdKobo: 1500000,
    etaMinutes: 35,
    isActive: true,
    createdAt: '',
    updatedAt: '',
  };
  assert.equal(calculateDeliveryFeeKobo({ fulfillmentType: 'pickup', subtotalKobo: 100000, zone }).feeKobo, 0);
  assert.equal(calculateDeliveryFeeKobo({ fulfillmentType: 'delivery', subtotalKobo: 200000, zone }).meetsMinimum, false);
  assert.equal(calculateDeliveryFeeKobo({ fulfillmentType: 'delivery', subtotalKobo: 500000, zone }).feeKobo, 100000);
  assert.equal(calculateDeliveryFeeKobo({ fulfillmentType: 'delivery', subtotalKobo: 1600000, zone }).feeKobo, 0);
});

test('order totals combine subtotal, delivery, and promo discount cleanly', () => {
  const totals = calculateOrderTotals({
    items: [{ unitPriceKobo: 400000, quantity: 2 }],
    fulfillmentType: 'delivery',
    zone: {
      id: 'z1',
      restaurantId: 'ptaste',
      name: 'School Road',
      feeKobo: 70000,
      minOrderKobo: 200000,
      freeThresholdKobo: 2000000,
      etaMinutes: 25,
      isActive: true,
      createdAt: '',
      updatedAt: '',
    },
    promo: {
      id: 'p1',
      restaurantId: 'ptaste',
      code: 'SAVE10',
      title: '10% Off',
      discountType: 'percentage',
      discountValue: 10,
      minOrderKobo: 500000,
      isActive: true,
      createdAt: '',
      updatedAt: '',
    },
  });
  assert.equal(totals.subtotalKobo, 800000);
  assert.equal(totals.discountKobo, 80000);
  assert.equal(totals.deliveryFeeKobo, 70000);
  assert.equal(totals.totalKobo, 790000);
});

test('promo discount rejects orders below minimum threshold', () => {
  const res = calculateDiscountKobo(200000, {
    id: 'p1',
    restaurantId: 'ptaste',
    code: 'WELCOME',
    title: 'Welcome',
    discountType: 'fixed_kobo',
    discountValue: 100000,
    minOrderKobo: 500000,
    isActive: true,
    createdAt: '',
    updatedAt: '',
  });
  assert.equal(res.discountKobo, 0);
  assert.ok(res.error);
});

test('order status transitions lock terminal states', () => {
  assert.equal(canTransitionOrderStatus('pending', 'accepted'), true);
  assert.equal(canTransitionOrderStatus('completed', 'preparing'), false);
  assert.equal(canTransitionOrderStatus('rejected', 'accepted'), false);
});

test('safe url validator blocks javascript and data schemes', () => {
  assert.equal(isSafeHttpUrl('https://corestackrestaurant.com'), true);
  assert.equal(isSafeHttpUrl('/src/assets/images/food.jpg'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>'), false);
});

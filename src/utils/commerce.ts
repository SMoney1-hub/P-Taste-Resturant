import type {
  CartItem,
  DeliveryZone,
  FulfillmentType,
  OrderStatus,
  ProductExtra,
  ProductVariation,
  Promotion,
} from '../types';

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['accepted', 'rejected', 'cancelled'],
  accepted: ['preparing', 'rejected', 'cancelled'],
  preparing: ['ready_for_pickup', 'out_for_delivery', 'cancelled'],
  ready_for_pickup: ['completed', 'cancelled'],
  out_for_delivery: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
  rejected: [],
};

export function nairaToKobo(naira: number): number {
  if (!Number.isFinite(naira) || naira < 0) return 0;
  return Math.round(naira * 100);
}

export function koboToNaira(kobo: number): number {
  if (!Number.isFinite(kobo)) return 0;
  return kobo / 100;
}

export function formatNaira(kobo: number, showKobo = false): string {
  const value = koboToNaira(Number.isFinite(kobo) ? kobo : 0);
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: showKobo ? 2 : 0,
    maximumFractionDigits: showKobo ? 2 : 0,
  }).format(value);
}

export function buildCartItemKey(
  productId: string,
  variation?: ProductVariation,
  extras: ProductExtra[] = []
): string {
  const extraIds = [...extras].map((e) => e.id).sort().join(',');
  return `${productId}::${variation?.id ?? 'base'}::${extraIds}`;
}

export function calculateUnitPriceKobo(
  basePriceKobo: number,
  variation?: ProductVariation,
  extras: ProductExtra[] = []
): number {
  const variationDelta = variation?.priceDeltaKobo ?? 0;
  const extrasTotal = extras.reduce((sum, extra) => sum + extra.priceKobo, 0);
  return Math.max(0, basePriceKobo + variationDelta + extrasTotal);
}

export function calculateSubtotalKobo(items: Pick<CartItem, 'unitPriceKobo' | 'quantity'>[]): number {
  return items.reduce((sum, item) => sum + item.unitPriceKobo * Math.max(0, Math.floor(item.quantity)), 0);
}

export function calculateDeliveryFeeKobo(params: {
  fulfillmentType: FulfillmentType;
  subtotalKobo: number;
  zone?: DeliveryZone | null;
}): { feeKobo: number; qualifiesForFreeDelivery: boolean; meetsMinimum: boolean; error?: string } {
  const { fulfillmentType, subtotalKobo, zone } = params;
  if (fulfillmentType === 'pickup') {
    return { feeKobo: 0, qualifiesForFreeDelivery: false, meetsMinimum: true };
  }
  if (!zone || !zone.isActive) {
    return {
      feeKobo: 0,
      qualifiesForFreeDelivery: false,
      meetsMinimum: false,
      error: 'Select an active delivery zone',
    };
  }
  if (zone.minOrderKobo > 0 && subtotalKobo < zone.minOrderKobo) {
    return {
      feeKobo: zone.feeKobo,
      qualifiesForFreeDelivery: false,
      meetsMinimum: false,
      error: `Minimum order for ${zone.name} is ${formatNaira(zone.minOrderKobo)}`,
    };
  }
  const free = zone.freeThresholdKobo > 0 && subtotalKobo >= zone.freeThresholdKobo;
  return {
    feeKobo: free ? 0 : zone.feeKobo,
    qualifiesForFreeDelivery: free,
    meetsMinimum: true,
  };
}

export function calculateDiscountKobo(subtotalKobo: number, promo?: Promotion | null): {
  discountKobo: number;
  error?: string;
} {
  if (!promo || !promo.isActive) {
    return { discountKobo: 0, error: 'Promo code is not active' };
  }
  if (subtotalKobo < promo.minOrderKobo) {
    return {
      discountKobo: 0,
      error: `Minimum order of ${formatNaira(promo.minOrderKobo)} required for ${promo.code}`,
    };
  }
  if (promo.discountType === 'percentage') {
    const pct = Math.min(100, Math.max(0, promo.discountValue));
    return { discountKobo: Math.round((subtotalKobo * pct) / 100) };
  }
  return { discountKobo: Math.min(subtotalKobo, Math.max(0, promo.discountValue)) };
}

export function calculateOrderTotals(params: {
  items: Pick<CartItem, 'unitPriceKobo' | 'quantity'>[];
  fulfillmentType: FulfillmentType;
  zone?: DeliveryZone | null;
  promo?: Promotion | null;
}) {
  const subtotalKobo = calculateSubtotalKobo(params.items);
  const delivery = calculateDeliveryFeeKobo({
    fulfillmentType: params.fulfillmentType,
    subtotalKobo,
    zone: params.zone,
  });
  const discountResult = params.promo
    ? calculateDiscountKobo(subtotalKobo, params.promo)
    : { discountKobo: 0 };
  const totalKobo = Math.max(0, subtotalKobo + delivery.feeKobo - discountResult.discountKobo);
  return {
    subtotalKobo,
    deliveryFeeKobo: delivery.feeKobo,
    qualifiesForFreeDelivery: delivery.qualifiesForFreeDelivery,
    meetsMinimum: delivery.meetsMinimum,
    deliveryError: delivery.error,
    discountKobo: discountResult.discountKobo,
    promoError: discountResult.error,
    totalKobo,
  };
}

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_ORDER_TRANSITIONS[from]?.includes(to) ?? false;
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return !url.startsWith('//');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function generateTrackingToken(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let result = '';
  const bytes = new Uint8Array(24);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length; i++) {
      result += chars[bytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 24; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `trk_${result}`;
}

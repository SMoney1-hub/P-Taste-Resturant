import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { DEFAULT_TENANT_SLUG, PLATFORM_BASE_DOMAIN } from '../config/constants';
import { db } from '../services/firebase/config';
import { OperationType, handleFirestoreError } from '../services/firebase/errors';
import { createDemoSeedState } from '../services/tenant/demoSeed';
import type {
  Category,
  DeliveryZone,
  DomainMapping,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Plan,
  PlatformDataState,
  Product,
  Promotion,
  Restaurant,
  RestaurantStatus,
  Review,
  StaffMember,
  StaffRole,
  SubscriptionStatus,
  SupportTicket,
} from '../types';
import { canTransitionOrderStatus, generateTrackingToken } from '../utils/commerce';
import { resolveTenantByHostname } from '../utils/tenant';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'ptaste_restaurant_v2';
const PREFS_KEY = 'ptaste_customer_prefs_v1';

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  landmark?: string;
  isDefault: boolean;
}

export interface GuestProfile {
  fullName: string;
  email: string;
  phone: string;
}

export interface NotificationPrefs {
  orderUpdates: boolean;
  promotions: boolean;
  emailReceipts: boolean;
}

interface CustomerPrefs {
  favorites: string[];
  savedAddresses: SavedAddress[];
  guestProfile: GuestProfile;
  notificationPrefs: NotificationPrefs;
}

const DEFAULT_PREFS: CustomerPrefs = {
  favorites: [],
  savedAddresses: [
    {
      id: 'addr-default-1',
      label: 'Home',
      address: '14 School Road, Behind FRSC, Ikole-Ekiti',
      landmark: 'Near FRSC Gate',
      isDefault: true,
    },
  ],
  guestProfile: {
    fullName: 'Adekunle T.',
    email: 'adekunle@example.com',
    phone: '08012345678',
  },
  notificationPrefs: {
    orderUpdates: true,
    promotions: true,
    emailReceipts: false,
  },
};

function loadCustomerPrefs(): CustomerPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CustomerPrefs>;
      return {
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        savedAddresses: Array.isArray(parsed.savedAddresses) ? parsed.savedAddresses : DEFAULT_PREFS.savedAddresses,
        guestProfile: parsed.guestProfile ?? DEFAULT_PREFS.guestProfile,
        notificationPrefs: parsed.notificationPrefs ?? DEFAULT_PREFS.notificationPrefs,
      };
    }
  } catch {
    // ignore
  }
  return DEFAULT_PREFS;
}

function loadInitialState(): PlatformDataState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlatformDataState;
      if (parsed && Array.isArray(parsed.restaurants) && parsed.restaurants.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh deterministic demo seed
  }
  return createDemoSeedState();
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface PlaceOrderInput {
  restaurantId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerId?: string;
  fulfillmentType: 'pickup' | 'delivery';
  deliveryAddress?: string;
  deliveryZoneId?: string;
  deliveryZoneName?: string;
  instructions?: string;
  items: OrderItem[];
  promoCode?: string;
  subtotalKobo: number;
  deliveryFeeKobo: number;
  discountKobo: number;
  totalKobo: number;
  paymentMethod: PaymentMethod;
  simulatedOnlineOutcome?: 'paid' | 'failed';
}

interface PlatformContextValue {
  state: PlatformDataState;
  activeRestaurant: Restaurant;
  activeTenantId: string;
  setActiveTenantSlug: (slug: string) => void;
  activeRole: StaffRole;
  setActiveRole: (role: StaffRole) => void;
  resetDemoState: () => void;
  placeOrder: (input: PlaceOrderInput) => Order;
  transitionOrderStatus: (orderId: string, nextStatus: OrderStatus, actor: string, reason?: string) => boolean;
  confirmCashCollection: (orderId: string, actor: string) => boolean;
  saveProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  deleteOrArchiveProduct: (productId: string) => void;
  saveCategory: (category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  deleteCategory: (categoryId: string) => void;
  saveDeliveryZone: (zone: Omit<DeliveryZone, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  deleteDeliveryZone: (zoneId: string) => void;
  savePromotion: (promo: Omit<Promotion, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  togglePromotion: (promoId: string) => void;
  addReview: (input: { restaurantId: string; customerId: string; customerName: string; rating: number; comment: string }) => void;
  toggleReviewPublished: (reviewId: string) => void;
  inviteStaff: (input: { restaurantId: string; fullName: string; email: string; role: StaffRole }) => void;
  updateStaffRole: (uid: string, role: StaffRole) => void;
  removeStaff: (uid: string) => void;
  updateRestaurantSettings: (restaurantId: string, patch: Partial<Restaurant>) => void;
  setRestaurantStatus: (restaurantId: string, status: RestaurantStatus, actorEmail: string) => void;
  registerRestaurant: (input: {
    name: string;
    slug: string;
    tagline: string;
    description: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    state: string;
    primaryColor: string;
    planId: string;
    openingHoursNote: string;
    ownerId?: string;
    activateImmediately?: boolean;
  }) => Restaurant;
  registerDomain: (input: { restaurantId: string; hostname: string; type: 'subdomain' | 'custom' }) => DomainMapping;
  updateDomainStatus: (domainId: string, status: DomainMapping['status'], note?: string) => void;
  setPrimaryDomain: (domainId: string) => void;
  removeDomain: (domainId: string) => void;
  updateSubscription: (restaurantId: string, planId: string, status: SubscriptionStatus, billingCycle: 'monthly' | 'annual') => void;
  updatePlan: (plan: Plan) => void;
  createSupportTicket: (input: Omit<SupportTicket, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => void;
  updateSupportTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  cancelCustomerOrder: (orderId: string, actor?: string) => boolean;
  favorites: string[];
  toggleFavorite: (productId: string) => void;
  savedAddresses: SavedAddress[];
  addSavedAddress: (addr: Omit<SavedAddress, 'id' | 'isDefault'>) => void;
  deleteSavedAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  guestProfile: GuestProfile;
  updateGuestProfile: (profile: Partial<GuestProfile>) => void;
  notificationPrefs: NotificationPrefs;
  updateNotificationPrefs: (patch: Partial<NotificationPrefs>) => void;
  syncRestaurantToFirestore: (restaurantId: string) => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [state, setState] = useState<PlatformDataState>(() => loadInitialState());
  const [activeTenantSlug, setActiveTenantSlugState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('corestack_active_tenant_slug');
      if (saved) return saved;
    } catch {
      // ignore
    }
    const resolved = resolveTenantByHostname({
      hostname: typeof window !== 'undefined' ? window.location.hostname : 'localhost',
      restaurants: loadInitialState().restaurants,
      domains: loadInitialState().domains,
    });
    return resolved?.slug || DEFAULT_TENANT_SLUG;
  });
  const [activeRole, setActiveRole] = useState<StaffRole>('owner');
  const [customerPrefs, setCustomerPrefs] = useState<CustomerPrefs>(() => loadCustomerPrefs());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota fallback — keep working in memory
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(customerPrefs));
    } catch {
      // ignore
    }
  }, [customerPrefs]);

  const setActiveTenantSlug = useCallback((slug: string) => {
    setActiveTenantSlugState(slug);
    try {
      localStorage.setItem('corestack_active_tenant_slug', slug);
    } catch {
      // ignore
    }
  }, []);

  const activeRestaurant = useMemo(() => {
    return (
      state.restaurants.find((r) => r.slug === activeTenantSlug) ??
      state.restaurants.find((r) => r.slug === DEFAULT_TENANT_SLUG) ??
      state.restaurants[0]
    );
  }, [state.restaurants, activeTenantSlug]);

  // Propagate tenant brand color CSS variables
  useEffect(() => {
    if (!activeRestaurant) return;
    document.documentElement.style.setProperty('--brand-primary', activeRestaurant.primaryColor || '#b91c1c');
  }, [activeRestaurant]);

  const resetDemoState = useCallback(() => {
    const fresh = createDemoSeedState();
    setState(fresh);
    setActiveTenantSlug(DEFAULT_TENANT_SLUG);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [setActiveTenantSlug]);

  const placeOrder = useCallback((input: PlaceOrderInput): Order => {
    const now = new Date().toISOString();
    const restaurantOrdersCount = state.orders.filter((o) => o.restaurantId === input.restaurantId).length;
    const prefix = input.restaurantId.slice(0, 2).toUpperCase();
    const orderNumber = `${prefix}-${1001 + restaurantOrdersCount}`;
    const orderId = makeId('ord');
    const trackingToken = generateTrackingToken();

    const isOnline = input.paymentMethod === 'online_flutterwave';
    const paymentStatus = isOnline
      ? input.simulatedOnlineOutcome === 'paid'
        ? 'paid'
        : input.simulatedOnlineOutcome === 'failed'
          ? 'failed'
          : 'pending'
      : 'pending';

    const txRef = `DEMO-${orderNumber}-${Date.now().toString().slice(-5)}`;
    const newOrder: Order = {
      id: orderId,
      restaurantId: input.restaurantId,
      trackingToken,
      orderNumber,
      customerId: input.customerId,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      fulfillmentType: input.fulfillmentType,
      deliveryAddress: input.deliveryAddress,
      deliveryZoneId: input.deliveryZoneId,
      deliveryZoneName: input.deliveryZoneName,
      instructions: input.instructions,
      items: input.items,
      promoCode: input.promoCode,
      subtotalKobo: input.subtotalKobo,
      deliveryFeeKobo: input.deliveryFeeKobo,
      discountKobo: input.discountKobo,
      totalKobo: input.totalKobo,
      currency: 'NGN',
      paymentMethod: input.paymentMethod,
      paymentStatus,
      status: paymentStatus === 'failed' ? 'cancelled' : 'pending',
      txRef,
      isDemo: true,
      timeline: [
        {
          status: 'pending',
          note:
            input.fulfillmentType === 'delivery'
              ? 'Demo delivery order placed via guest checkout.'
              : 'Demo pickup order placed via guest checkout.',
          actor: input.customerName,
          at: now,
        },
        ...(isOnline && paymentStatus === 'paid'
          ? [{ status: 'payment_verified' as const, note: 'Demo payment simulated (no real funds charged).', actor: 'Demo Simulator', at: now }]
          : []),
        ...(isOnline && paymentStatus === 'failed'
          ? [{ status: 'payment_failed' as const, note: 'Simulated payment failed.', actor: 'Demo Simulator', at: now }]
          : []),
      ],
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      transactions: [
        {
          id: makeId('txn'),
          restaurantId: input.restaurantId,
          orderId,
          orderNumber,
          txRef,
          amountKobo: input.totalKobo,
          currency: 'NGN',
          method: input.paymentMethod,
          status: paymentStatus === 'paid' ? 'verified' : paymentStatus === 'failed' ? 'failed' : 'pending',
          provider: isOnline ? 'demo_simulator' : 'cash',
          isDemo: true,
          createdAt: now,
          updatedAt: now,
        },
        ...prev.transactions,
      ],
      notifications: [
        {
          id: makeId('notif'),
          restaurantId: input.restaurantId,
          audience: 'staff',
          title: `New demo order ${orderNumber}`,
          message: `${input.customerName} placed a ${input.fulfillmentType} order (${input.items.reduce((s, i) => s + i.quantity, 0)} items).`,
          read: false,
          createdAt: now,
        },
        ...prev.notifications,
      ],
    }));

    return newOrder;
  }, [state.orders]);

  const transitionOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus, actor: string, reason?: string): boolean => {
      let updated = false;
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((ord) => {
          if (ord.id !== orderId) return ord;
          if (!canTransitionOrderStatus(ord.status, nextStatus)) return ord;
          updated = true;
          return {
            ...ord,
            status: nextStatus,
            rejectionReason: nextStatus === 'rejected' ? reason || 'Rejected by restaurant staff' : ord.rejectionReason,
            timeline: [
              ...ord.timeline,
              {
                status: nextStatus,
                note: reason ? `${nextStatus.replaceAll('_', ' ')}: ${reason}` : `Order updated to ${nextStatus.replaceAll('_', ' ')}.`,
                actor,
                at: now,
              },
            ],
            updatedAt: now,
          };
        }),
      }));
      return updated;
    },
    []
  );

  const confirmCashCollection = useCallback((orderId: string, actor: string): boolean => {
    const now = new Date().toISOString();
    let ok = false;
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target || target.paymentMethod === 'online_flutterwave' || target.paymentStatus === 'collected') {
        return prev;
      }
      ok = true;
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id !== orderId
            ? o
            : {
                ...o,
                paymentStatus: 'collected',
                cashCollectedAmountKobo: o.totalKobo,
                cashCollectedAt: now,
                cashCollectedBy: actor,
                timeline: [
                  ...o.timeline,
                  {
                    status: 'payment_collected',
                    note: `Cash payment confirmed collected by ${actor}.`,
                    actor,
                    at: now,
                  },
                ],
                updatedAt: now,
              }
        ),
        transactions: prev.transactions.map((t) =>
          t.orderId !== orderId
            ? t
            : { ...t, status: 'collected', collectedBy: actor, updatedAt: now }
        ),
      };
    });
    return ok;
  }, []);

  const saveProduct = useCallback((product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const existing = product.id ? prev.products.find((p) => p.id === product.id) : undefined;
      if (existing) {
        return {
          ...prev,
          products: prev.products.map((p) => (p.id === existing.id ? { ...existing, ...product, updatedAt: now } : p)),
        };
      }
      const next: Product = {
        ...product,
        id: product.id || makeId('prod'),
        createdAt: now,
        updatedAt: now,
      };
      return { ...prev, products: [next, ...prev.products] };
    });
  }, []);

  const deleteOrArchiveProduct = useCallback((productId: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, isArchived: true, isAvailable: false, updatedAt: now } : p)),
    }));
  }, []);

  const saveCategory = useCallback((cat: Omit<Category, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const existing = cat.id ? prev.categories.find((c) => c.id === cat.id) : undefined;
      if (existing) {
        return {
          ...prev,
          categories: prev.categories.map((c) => (c.id === existing.id ? { ...existing, ...cat, updatedAt: now } : c)),
        };
      }
      return {
        ...prev,
        categories: [...prev.categories, { ...cat, id: cat.id || makeId('cat'), createdAt: now, updatedAt: now }],
      };
    });
  }, []);

  const deleteCategory = useCallback((categoryId: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
    }));
  }, []);

  const saveDeliveryZone = useCallback((zone: Omit<DeliveryZone, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const existing = zone.id ? prev.deliveryZones.find((z) => z.id === zone.id) : undefined;
      if (existing) {
        return {
          ...prev,
          deliveryZones: prev.deliveryZones.map((z) => (z.id === existing.id ? { ...existing, ...zone, updatedAt: now } : z)),
        };
      }
      return {
        ...prev,
        deliveryZones: [...prev.deliveryZones, { ...zone, id: zone.id || makeId('zone'), createdAt: now, updatedAt: now }],
      };
    });
  }, []);

  const deleteDeliveryZone = useCallback((zoneId: string) => {
    setState((prev) => ({
      ...prev,
      deliveryZones: prev.deliveryZones.filter((z) => z.id !== zoneId),
    }));
  }, []);

  const savePromotion = useCallback((promo: Omit<Promotion, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const existing = promo.id ? prev.promotions.find((p) => p.id === promo.id) : undefined;
      if (existing) {
        return {
          ...prev,
          promotions: prev.promotions.map((p) => (p.id === existing.id ? { ...existing, ...promo, updatedAt: now } : p)),
        };
      }
      return {
        ...prev,
        promotions: [
          { ...promo, code: promo.code.toUpperCase(), id: promo.id || makeId('promo'), createdAt: now, updatedAt: now },
          ...prev.promotions,
        ],
      };
    });
  }, []);

  const togglePromotion = useCallback((promoId: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      promotions: prev.promotions.map((p) => (p.id === promoId ? { ...p, isActive: !p.isActive, updatedAt: now } : p)),
    }));
  }, []);

  const addReview = useCallback((input: { restaurantId: string; customerId: string; customerName: string; rating: number; comment: string }) => {
    const now = new Date().toISOString();
    const review: Review = {
      id: makeId('rev'),
      restaurantId: input.restaurantId,
      customerId: input.customerId,
      customerName: input.customerName,
      rating: input.rating,
      comment: input.comment,
      isPublished: true,
      createdAt: now,
    };
    setState((prev) => ({ ...prev, reviews: [review, ...prev.reviews] }));
  }, []);

  const toggleReviewPublished = useCallback((reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === reviewId ? { ...r, isPublished: !r.isPublished } : r)),
    }));
  }, []);

  const inviteStaff = useCallback((input: { restaurantId: string; fullName: string; email: string; role: StaffRole }) => {
    const now = new Date().toISOString();
    const member: StaffMember = {
      uid: makeId('staff'),
      restaurantId: input.restaurantId,
      fullName: input.fullName,
      email: input.email,
      role: input.role,
      status: 'invited',
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({ ...prev, staff: [...prev.staff, member] }));
  }, []);

  const updateStaffRole = useCallback((uid: string, role: StaffRole) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((m) => (m.uid === uid ? { ...m, role, updatedAt: now } : m)),
    }));
  }, []);

  const removeStaff = useCallback((uid: string) => {
    setState((prev) => ({ ...prev, staff: prev.staff.filter((m) => m.uid !== uid) }));
  }, []);

  const updateRestaurantSettings = useCallback((restaurantId: string, patch: Partial<Restaurant>) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) => (r.id === restaurantId ? { ...r, ...patch, updatedAt: now } : r)),
    }));
  }, []);

  const setRestaurantStatus = useCallback((restaurantId: string, status: RestaurantStatus, actorEmail: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) => (r.id === restaurantId ? { ...r, status, updatedAt: now } : r)),
      auditLogs: [
        {
          id: makeId('log'),
          actorUid: user?.uid || 'demo-admin',
          actorEmail,
          action: `RESTAURANT_${status.toUpperCase()}`,
          targetType: 'restaurant',
          targetId: restaurantId,
          summary: `Updated restaurant ${restaurantId} status to ${status}.`,
          createdAt: now,
        },
        ...prev.auditLogs,
      ],
    }));
  }, [user?.uid]);

  const registerRestaurant = useCallback(
    (input: {
      name: string;
      slug: string;
      tagline: string;
      description: string;
      phone: string;
      email: string;
      address: string;
      city: string;
      state: string;
      primaryColor: string;
      planId: string;
      openingHoursNote: string;
      ownerId?: string;
      activateImmediately?: boolean;
    }): Restaurant => {
      const now = new Date().toISOString();
      const id = input.slug.toLowerCase();
      const plan = state.plans.find((p) => p.id === input.planId) ?? state.plans[0];
      const newRestaurant: Restaurant = {
        id,
        slug: id,
        name: input.name,
        tagline: input.tagline,
        description: input.description,
        phone: input.phone,
        email: input.email,
        address: input.address,
        city: input.city,
        state: input.state,
        country: 'Nigeria',
        currency: 'NGN',
        primaryColor: input.primaryColor,
        logoUrl: '',
        coverImageUrl: '',
        status: input.activateImmediately ? 'active' : 'pending',
        ownerId: input.ownerId || user?.uid || makeId('owner'),
        planId: input.planId,
        isDemo: true,
        deliveryEnabled: true,
        pickupEnabled: true,
        prepTimeMinutes: 30,
        openingHoursNote: input.openingHoursNote || 'Configure verified opening hours in Settings',
        pickupInstructions: 'Show your order number at the counter to pick up.',
        cashOnDeliveryEnabled: true,
        cashOnPickupEnabled: true,
        flutterwaveEnabled: false,
        flutterwavePublicKey: '',
        emailNotificationsEnabled: true,
        pushNotificationsEnabled: false,
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => ({
        ...prev,
        restaurants: [...prev.restaurants, newRestaurant],
        categories: [
          ...prev.categories,
          { id: makeId('cat'), restaurantId: id, name: 'Main Dishes', description: 'Primary meals', sortOrder: 1, isActive: true, createdAt: now, updatedAt: now },
        ],
        domains: [
          ...prev.domains,
          {
            id: makeId('dom'),
            hostname: `${id}.${PLATFORM_BASE_DOMAIN}`,
            restaurantId: id,
            type: 'subdomain',
            status: input.activateImmediately ? 'active' : 'pending_verification',
            isPrimary: true,
            verificationToken: `corestack-verify-${id}`,
            updatedAt: now,
          },
        ],
        subscriptions: [
          ...prev.subscriptions,
          {
            id: makeId('sub'),
            restaurantId: id,
            planId: plan.id,
            billingCycle: 'monthly',
            status: 'trial',
            priceKobo: plan.monthlyPriceKobo,
            currency: 'NGN',
            renewalMode: 'not_configured',
            updatedAt: now,
          },
        ],
        auditLogs: [
          {
            id: makeId('log'),
            actorUid: user?.uid || 'demo-admin',
            actorEmail: user?.email || input.email,
            action: 'RESTAURANT_ONBOARDED',
            targetType: 'restaurant',
            targetId: id,
            summary: `Registered restaurant ${input.name} (${newRestaurant.status}).`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      return newRestaurant;
    },
    [state.plans, user?.email, user?.uid]
  );

  const registerDomain = useCallback(
    (input: { restaurantId: string; hostname: string; type: 'subdomain' | 'custom' }): DomainMapping => {
      const now = new Date().toISOString();
      const dom: DomainMapping = {
        id: makeId('dom'),
        hostname: input.hostname.toLowerCase().trim(),
        restaurantId: input.restaurantId,
        type: input.type,
        status: 'pending_verification',
        isPrimary: false,
        verificationToken: `corestack-verify-${Math.random().toString(36).slice(2, 10)}`,
        notes: 'Awaiting DNS TXT ownership verification.',
        updatedAt: now,
      };
      setState((prev) => ({ ...prev, domains: [dom, ...prev.domains] }));
      return dom;
    },
    []
  );

  const updateDomainStatus = useCallback((domainId: string, status: DomainMapping['status'], note?: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      domains: prev.domains.map((d) =>
        d.id === domainId ? { ...d, status, lastCheckedAt: now, notes: note ?? d.notes, updatedAt: now } : d
      ),
    }));
  }, []);

  const setPrimaryDomain = useCallback((domainId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.domains.find((d) => d.id === domainId);
      if (!target || target.status !== 'active') return prev;
      return {
        ...prev,
        domains: prev.domains.map((d) =>
          d.restaurantId !== target.restaurantId ? d : { ...d, isPrimary: d.id === domainId, updatedAt: now }
        ),
      };
    });
  }, []);

  const removeDomain = useCallback((domainId: string) => {
    setState((prev) => ({ ...prev, domains: prev.domains.filter((d) => d.id !== domainId) }));
  }, []);

  const updateSubscription = useCallback(
    (restaurantId: string, planId: string, status: SubscriptionStatus, billingCycle: 'monthly' | 'annual') => {
      const now = new Date().toISOString();
      const plan = state.plans.find((p) => p.id === planId);
      const priceKobo = plan ? (billingCycle === 'annual' ? plan.annualPriceKobo : plan.monthlyPriceKobo) : 0;
      setState((prev) => ({
        ...prev,
        restaurants: prev.restaurants.map((r) => (r.id === restaurantId ? { ...r, planId, updatedAt: now } : r)),
        subscriptions: prev.subscriptions.some((s) => s.restaurantId === restaurantId)
          ? prev.subscriptions.map((s) =>
              s.restaurantId === restaurantId ? { ...s, planId, status, billingCycle, priceKobo, updatedAt: now } : s
            )
          : [
              ...prev.subscriptions,
              { id: makeId('sub'), restaurantId, planId, status, billingCycle, priceKobo, currency: 'NGN', renewalMode: 'not_configured', updatedAt: now },
            ],
      }));
    },
    [state.plans]
  );

  const updatePlan = useCallback((plan: Plan) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => (p.id === plan.id ? { ...plan, updatedAt: now } : p)),
    }));
  }, []);

  const createSupportTicket = useCallback((input: Omit<SupportTicket, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      supportTickets: [
        { ...input, id: makeId('tkt'), status: 'open', createdAt: now, updatedAt: now },
        ...prev.supportTickets,
      ],
    }));
  }, []);

  const updateSupportTicketStatus = useCallback((ticketId: string, status: SupportTicket['status']) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      supportTickets: prev.supportTickets.map((t) => (t.id === ticketId ? { ...t, status, updatedAt: now } : t)),
    }));
  }, []);

  const markNotificationRead = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const cancelCustomerOrder = useCallback((orderId: string, actor = 'Customer'): boolean => {
    const now = new Date().toISOString();
    let ok = false;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) => {
        if (ord.id !== orderId) return ord;
        if (ord.status === 'completed' || ord.status === 'cancelled' || ord.status === 'rejected') {
          return ord;
        }
        ok = true;
        return {
          ...ord,
          status: 'cancelled',
          rejectionReason: 'Cancelled by customer.',
          timeline: [
            ...ord.timeline,
            { status: 'cancelled', note: 'Order cancelled by customer.', actor, at: now },
          ],
          updatedAt: now,
        };
      }),
    }));
    return ok;
  }, []);

  const toggleFavorite = useCallback((productId: string) => {
    setCustomerPrefs((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(productId)
        ? prev.favorites.filter((id) => id !== productId)
        : [...prev.favorites, productId],
    }));
  }, []);

  const addSavedAddress = useCallback((addr: Omit<SavedAddress, 'id' | 'isDefault'>) => {
    setCustomerPrefs((prev) => ({
      ...prev,
      savedAddresses: [
        ...prev.savedAddresses,
        { ...addr, id: makeId('addr'), isDefault: prev.savedAddresses.length === 0 },
      ],
    }));
  }, []);

  const deleteSavedAddress = useCallback((id: string) => {
    setCustomerPrefs((prev) => {
      const next = prev.savedAddresses.filter((a) => a.id !== id);
      if (next.length > 0 && !next.some((a) => a.isDefault)) {
        next[0] = { ...next[0], isDefault: true };
      }
      return { ...prev, savedAddresses: next };
    });
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    setCustomerPrefs((prev) => ({
      ...prev,
      savedAddresses: prev.savedAddresses.map((a) => ({ ...a, isDefault: a.id === id })),
    }));
  }, []);

  const updateGuestProfile = useCallback((patch: Partial<GuestProfile>) => {
    setCustomerPrefs((prev) => ({
      ...prev,
      guestProfile: { ...prev.guestProfile, ...patch },
    }));
  }, []);

  const updateNotificationPrefs = useCallback((patch: Partial<NotificationPrefs>) => {
    setCustomerPrefs((prev) => ({
      ...prev,
      notificationPrefs: { ...prev.notificationPrefs, ...patch },
    }));
  }, []);

  const syncRestaurantToFirestore = useCallback(
    async (restaurantId: string) => {
      if (!user) throw new Error('Sign in with Google to sync to Firestore.');
      const rest = state.restaurants.find((r) => r.id === restaurantId);
      if (!rest) return;
      const path = `restaurants/${rest.id}`;
      try {
        await setDoc(
          doc(db, 'restaurants', rest.id),
          {
            id: rest.id,
            slug: rest.slug,
            name: rest.name,
            tagline: rest.tagline,
            description: rest.description,
            phone: rest.phone,
            email: rest.email,
            address: rest.address,
            city: rest.city,
            state: rest.state,
            country: rest.country,
            currency: 'NGN',
            primaryColor: rest.primaryColor,
            status: 'active',
            ownerId: user.uid,
            planId: rest.planId,
            isDemo: rest.isDemo,
            deliveryEnabled: rest.deliveryEnabled,
            pickupEnabled: rest.pickupEnabled,
            prepTimeMinutes: rest.prepTimeMinutes,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: false }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [state.restaurants, user]
  );

  return (
    <PlatformContext.Provider
      value={{
        state,
        activeRestaurant,
        activeTenantId: activeRestaurant.id,
        setActiveTenantSlug,
        activeRole,
        setActiveRole,
        resetDemoState,
        placeOrder,
        transitionOrderStatus,
        confirmCashCollection,
        saveProduct,
        deleteOrArchiveProduct,
        saveCategory,
        deleteCategory,
        saveDeliveryZone,
        deleteDeliveryZone,
        savePromotion,
        togglePromotion,
        addReview,
        toggleReviewPublished,
        inviteStaff,
        updateStaffRole,
        removeStaff,
        updateRestaurantSettings,
        setRestaurantStatus,
        registerRestaurant,
        registerDomain,
        updateDomainStatus,
        setPrimaryDomain,
        removeDomain,
        updateSubscription,
        updatePlan,
        createSupportTicket,
        updateSupportTicketStatus,
        markNotificationRead,
        markAllNotificationsRead,
        cancelCustomerOrder,
        favorites: customerPrefs.favorites,
        toggleFavorite,
        savedAddresses: customerPrefs.savedAddresses,
        addSavedAddress,
        deleteSavedAddress,
        setDefaultAddress,
        guestProfile: customerPrefs.guestProfile,
        updateGuestProfile,
        notificationPrefs: customerPrefs.notificationPrefs,
        updateNotificationPrefs,
        syncRestaurantToFirestore,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used inside PlatformProvider');
  return ctx;
}

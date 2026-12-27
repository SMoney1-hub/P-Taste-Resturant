export type CurrencyCode = 'NGN';

export type RestaurantStatus = 'draft' | 'pending' | 'active' | 'suspended' | 'deactivated';

export type StaffRole = 'owner' | 'manager' | 'order_manager' | 'menu_manager';

export type FulfillmentType = 'pickup' | 'delivery';

export type PaymentMethod = 'online_flutterwave' | 'cash_on_delivery' | 'cash_on_pickup';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'collected';

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled'
  | 'rejected';

export type DomainType = 'subdomain' | 'custom';
export type DomainStatus = 'pending_verification' | 'verified' | 'active' | 'failed';

export type BillingCycle = 'monthly' | 'annual';
export type SubscriptionStatus = 'trial' | 'active' | 'past_due' | 'cancelled';

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  country: string;
  currency: CurrencyCode;
  primaryColor: string;
  logoUrl: string;
  coverImageUrl: string;
  status: RestaurantStatus;
  ownerId: string;
  planId: string;
  isDemo: boolean;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  prepTimeMinutes: number;
  openingHoursNote: string;
  pickupInstructions: string;
  cashOnDeliveryEnabled: boolean;
  cashOnPickupEnabled: boolean;
  flutterwaveEnabled: boolean;
  flutterwavePublicKey: string;
  emailNotificationsEnabled: boolean;
  pushNotificationsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariation {
  id: string;
  label: string;
  priceDeltaKobo: number;
}

export interface ProductExtra {
  id: string;
  label: string;
  priceKobo: number;
}

export interface Product {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string;
  priceKobo: number;
  imageUrl: string;
  variations: ProductVariation[];
  extras: ProductExtra[];
  isAvailable: boolean;
  isFeatured: boolean;
  isPopular: boolean;
  isArchived: boolean;
  isSamplePrice: boolean;
  prepTimeMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  imageUrl: string;
  basePriceKobo: number;
  variation?: ProductVariation;
  extras: ProductExtra[];
  unitPriceKobo: number;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  unitPriceKobo: number;
  quantity: number;
  lineTotalKobo: number;
  variationLabel?: string;
  extraLabels: string[];
}

export interface OrderTimelineEvent {
  status: OrderStatus | 'payment_collected' | 'payment_verified' | 'payment_failed';
  note: string;
  actor: string;
  at: string;
}

export interface Order {
  id: string;
  restaurantId: string;
  trackingToken: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  fulfillmentType: FulfillmentType;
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
  currency: CurrencyCode;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  rejectionReason?: string;
  cashCollectedAmountKobo?: number;
  cashCollectedAt?: string;
  cashCollectedBy?: string;
  txRef?: string;
  isDemo: boolean;
  timeline: OrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryZone {
  id: string;
  restaurantId: string;
  name: string;
  feeKobo: number;
  minOrderKobo: number;
  freeThresholdKobo: number;
  etaMinutes: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Promotion {
  id: string;
  restaurantId: string;
  code: string;
  title: string;
  discountType: 'percentage' | 'fixed_kobo';
  discountValue: number;
  minOrderKobo: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  restaurantId: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  isPublished: boolean;
  createdAt: string;
}

export interface StaffMember {
  uid: string;
  restaurantId: string;
  fullName: string;
  email: string;
  role: StaffRole;
  status: 'active' | 'invited' | 'suspended';
  createdAt: string;
  updatedAt: string;
}

export interface CustomerRecord {
  id: string;
  restaurantId: string;
  fullName: string;
  phone: string;
  email?: string;
  savedAddress?: string;
  orderCount: number;
  totalSpentKobo: number;
  lastOrderAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransaction {
  id: string;
  restaurantId: string;
  orderId: string;
  orderNumber: string;
  txRef: string;
  amountKobo: number;
  currency: CurrencyCode;
  method: PaymentMethod;
  status: 'pending' | 'verified' | 'failed' | 'collected';
  provider: 'flutterwave' | 'cash' | 'demo_simulator';
  collectedBy?: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DomainMapping {
  id: string;
  hostname: string;
  restaurantId: string;
  type: DomainType;
  status: DomainStatus;
  isPrimary: boolean;
  verificationToken: string;
  lastCheckedAt?: string;
  notes?: string;
  updatedAt: string;
}

export interface Plan {
  id: string;
  name: string;
  audience: string;
  description: string;
  monthlyPriceKobo: number;
  annualPriceKobo: number;
  maxStaff: number;
  customDomainEnabled: boolean;
  promotionsEnabled: boolean;
  analyticsLevel: 'basic' | 'standard' | 'advanced';
  isActive: boolean;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  restaurantId: string;
  planId: string;
  billingCycle: BillingCycle;
  status: SubscriptionStatus;
  priceKobo: number;
  currency: CurrencyCode;
  renewalMode: 'manual_invoice' | 'not_configured';
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  restaurantId: string;
  createdByUid: string;
  createdByName: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  priority: 'low' | 'normal' | 'high';
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  restaurantId: string;
  audience: 'customer' | 'staff';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface PlatformDataState {
  restaurants: Restaurant[];
  categories: Category[];
  products: Product[];
  deliveryZones: DeliveryZone[];
  promotions: Promotion[];
  reviews: Review[];
  staff: StaffMember[];
  orders: Order[];
  transactions: PaymentTransaction[];
  domains: DomainMapping[];
  plans: Plan[];
  subscriptions: Subscription[];
  auditLogs: AuditLog[];
  supportTickets: SupportTicket[];
  notifications: AppNotification[];
  platformSettings: {
    platformName: string;
    companyName: string;
    baseDomain: string;
    supportEmail: string;
    defaultCurrency: CurrencyCode;
  };
}

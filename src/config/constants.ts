export const PLATFORM_NAME = 'CoreStack Restaurant';
export const COMPANY_NAME = 'CoreStack Digital';
export const PLATFORM_TAGLINE = 'Everything your restaurant needs to serve better.';
export const PLATFORM_BASE_DOMAIN = 'corestackrestaurant.com';
export const PLATFORM_CNAME_TARGET = 'cname.corestackrestaurant.com';
export const DEFAULT_CURRENCY = 'NGN' as const;
export const DEFAULT_TENANT_SLUG = 'ptaste';
export const BOOTSTRAP_ADMIN_EMAIL = 'smoney1098@gmail.com';

export const ORDER_STATUS_ORDER = [
  'pending',
  'accepted',
  'preparing',
  'ready_for_pickup',
  'out_for_delivery',
  'completed',
] as const;

export const TERMINAL_ORDER_STATUSES = ['completed', 'cancelled', 'rejected'] as const;

export const DEMO_IMAGES = {
  heroFeast: '/src/assets/images/hero_ptaste_feast_1798392735456.jpg',
  jollofChicken: '/src/assets/images/dish_jollof_chicken_1798392735242.jpg',
  friedRice: '/src/assets/images/dish_fried_rice_1798392736007.jpg',
  coconutRice: '/src/assets/images/dish_coconut_rice_1798392735878.jpg',
  swallowEgusi: '/src/assets/images/dish_swallow_egusi_1798392738165.jpg',
  pepperSoup: '/src/assets/images/dish_pepper_soup_1798392738300.jpg',
} as const;

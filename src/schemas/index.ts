import { z } from 'zod';

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Enter your full name').max(120),
  customerPhone: z.string().trim().min(7, 'Enter a valid phone number').max(32),
  customerEmail: z.union([z.literal(''), z.string().trim().email('Enter a valid email')]).optional(),
  fulfillmentType: z.enum(['pickup', 'delivery']),
  deliveryZoneId: z.string().max(64).optional(),
  deliveryAddress: z.string().trim().max(400).optional(),
  instructions: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(['online_flutterwave', 'cash_on_delivery', 'cash_on_pickup']),
  promoCode: z.string().trim().max(32).optional(),
}).superRefine((val, ctx) => {
  if (val.fulfillmentType === 'delivery') {
    if (!val.deliveryAddress || val.deliveryAddress.length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['deliveryAddress'],
        message: 'Enter your delivery address',
      });
    }
    if (!val.deliveryZoneId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['deliveryZoneId'],
        message: 'Select a delivery zone',
      });
    }
  }
  if (val.fulfillmentType === 'pickup' && val.paymentMethod === 'cash_on_delivery') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['paymentMethod'],
      message: 'Select cash on pickup or online payment for pickup orders',
    });
  }
  if (val.fulfillmentType === 'delivery' && val.paymentMethod === 'cash_on_pickup') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['paymentMethod'],
      message: 'Select cash on delivery or online payment for delivery orders',
    });
  }
});

export const productFormSchema = z.object({
  name: z.string().trim().min(2, 'Dish name is required').max(120),
  categoryId: z.string().min(1, 'Select a category').max(64),
  description: z.string().trim().max(600),
  priceNaira: z.number().finite().min(0, 'Price cannot be negative').max(1000000),
  prepTimeMinutes: z.number().int().min(5).max(240),
  isAvailable: z.boolean(),
  isFeatured: z.boolean(),
  isPopular: z.boolean(),
  isSamplePrice: z.boolean(),
  imageUrl: z.string().max(500).optional(),
});

export const restaurantOnboardingSchema = z.object({
  name: z.string().trim().min(2, 'Restaurant name is required').max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers, and hyphens only'),
  tagline: z.string().trim().max(200),
  description: z.string().trim().max(1200),
  phone: z.string().trim().min(7, 'Phone number is required').max(32),
  email: z.string().trim().email('Valid email is required').max(160),
  address: z.string().trim().min(5, 'Address is required').max(300),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex color'),
  planId: z.string().min(2).max(64),
  openingHoursNote: z.string().trim().max(240),
});

export const staffInviteSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter staff member name').max(120),
  email: z.string().trim().email('Enter a valid email').max(160),
  role: z.enum(['owner', 'manager', 'order_manager', 'menu_manager']),
});

export const domainRegisterSchema = z.object({
  hostname: z
    .string()
    .trim()
    .toLowerCase()
    .min(4)
    .max(180)
    .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/, 'Enter a valid domain name (e.g. www.restaurant.com)'),
  type: z.enum(['subdomain', 'custom']),
});

import type { StaffRole } from '../types';

export type DashboardSection =
  | 'overview'
  | 'orders'
  | 'menu'
  | 'categories'
  | 'customers'
  | 'payments'
  | 'delivery'
  | 'promotions'
  | 'reviews'
  | 'analytics'
  | 'staff'
  | 'settings';

const ROLE_PERMISSIONS: Record<StaffRole, DashboardSection[]> = {
  owner: [
    'overview',
    'orders',
    'menu',
    'categories',
    'customers',
    'payments',
    'delivery',
    'promotions',
    'reviews',
    'analytics',
    'staff',
    'settings',
  ],
  manager: [
    'overview',
    'orders',
    'menu',
    'categories',
    'customers',
    'payments',
    'delivery',
    'promotions',
    'reviews',
    'analytics',
    'settings',
  ],
  order_manager: ['overview', 'orders', 'customers', 'payments'],
  menu_manager: ['overview', 'menu', 'categories'],
};

export function canAccessSection(role: StaffRole, section: DashboardSection): boolean {
  return ROLE_PERMISSIONS[role]?.includes(section) ?? false;
}

export function getAllowedSections(role: StaffRole): DashboardSection[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function formatRoleLabel(role: StaffRole): string {
  switch (role) {
    case 'owner':
      return 'Owner';
    case 'manager':
      return 'Manager';
    case 'order_manager':
      return 'Order Manager';
    case 'menu_manager':
      return 'Menu Manager';
  }
}

export function canCollectCash(role: StaffRole): boolean {
  return role === 'owner' || role === 'manager' || role === 'order_manager';
}

export function canManageStaff(role: StaffRole): boolean {
  return role === 'owner';
}

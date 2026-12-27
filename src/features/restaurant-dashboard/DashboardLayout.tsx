import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Percent,
  RotateCcw,
  Settings,
  Truck,
  UserCog,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { usePlatform } from '../../contexts/PlatformContext';
import type { StaffRole } from '../../types';
import { canAccessSection, formatRoleLabel, type DashboardSection } from '../../utils/permissions';

const NAV_ITEMS: { to: string; section: DashboardSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { to: '/dashboard', section: 'overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/dashboard/orders', section: 'orders', label: 'Orders', icon: ClipboardList },
  { to: '/dashboard/menu', section: 'menu', label: 'Menu', icon: UtensilsCrossed },
  { to: '/dashboard/categories', section: 'categories', label: 'Categories', icon: FolderKanban },
  { to: '/dashboard/customers', section: 'customers', label: 'Customers', icon: Users },
  { to: '/dashboard/payments', section: 'payments', label: 'Payments', icon: CreditCard },
  { to: '/dashboard/delivery', section: 'delivery', label: 'Delivery', icon: Truck },
  { to: '/dashboard/promotions', section: 'promotions', label: 'Promotions', icon: Percent },
  { to: '/dashboard/reviews', section: 'reviews', label: 'Reviews', icon: MessageSquare },
  { to: '/dashboard/analytics', section: 'analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/dashboard/staff', section: 'staff', label: 'Staff', icon: UserCog },
  { to: '/dashboard/settings', section: 'settings', label: 'Settings', icon: Settings },
];

export function DashboardLayout() {
  const { activeRestaurant, activeRole, setActiveRole, state, markNotificationRead, resetDemoState } = usePlatform();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => canAccessSection(activeRole, item.section));
  const unreadNotifs = state.notifications.filter(
    (n) => n.restaurantId === activeRestaurant.id && n.audience === 'staff' && !n.read
  );
  const pendingOrdersCount = state.orders.filter(
    (o) => o.restaurantId === activeRestaurant.id && o.status === 'pending'
  ).length;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-slate-200">
          <p className="text-xs font-medium text-slate-500">Restaurant Dashboard</p>
          <p className="mt-0.5 font-display text-base font-bold text-slate-900 truncate">{activeRestaurant.name}</p>
        </div>

        <nav aria-label="Restaurant dashboard navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.to === '/dashboard'} className={navLinkClass}>
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.section === 'orders' && pendingOrdersCount > 0 && (
                  <span className="text-xs font-mono tabular-nums">{pendingOrdersCount}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2 text-xs">
          <Link to="/" className="flex items-center justify-between px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 font-medium">
            <span>View Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link to="/admin" className="block px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium">
            CoreStack Super Admin
          </Link>
          <button
            type="button"
            onClick={resetDemoState}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Dashboard navigation">
          <button type="button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/40" />
          <aside className="relative w-64 max-w-full bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="px-4 py-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-display text-sm font-bold truncate">{activeRestaurant.name}</span>
              <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Close menu" className="p-1.5 text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/dashboard'}
                    onClick={() => setSidebarOpen(false)}
                    className={navLinkClass}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 space-y-2 text-xs">
              <Link to="/" onClick={() => setSidebarOpen(false)} className="block py-1.5 font-medium text-slate-700">
                Back to Storefront
              </Link>
              <Link to="/admin" onClick={() => setSidebarOpen(false)} className="block py-1.5 font-medium text-slate-700">
                CoreStack Super Admin
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-sm text-slate-500 truncate">
              <span className="text-slate-900 font-semibold">{activeRestaurant.name}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">/</span>
              Demo Workspace
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="demo-role-select" className="hidden sm:inline text-slate-500">Role:</label>
              <select
                id="demo-role-select"
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as StaffRole)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
              >
                {(['owner', 'manager', 'order_manager', 'menu_manager'] as StaffRole[]).map((role) => (
                  <option key={role} value={role}>
                    {formatRoleLabel(role)}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label={`Notifications, ${unreadNotifs.length} unread`}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 relative"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 text-[10px] font-mono font-bold bg-slate-900 text-white rounded px-1">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-3 z-40">
                  <p className="text-xs font-semibold text-slate-900 px-2 pb-2 border-b border-slate-100">Notifications</p>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {state.notifications.filter((n) => n.restaurantId === activeRestaurant.id).slice(0, 6).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left px-2 py-2.5 hover:bg-slate-50 ${n.read ? 'opacity-60' : ''}`}
                      >
                        <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

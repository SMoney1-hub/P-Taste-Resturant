import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  Building2,
  CreditCard,
  Globe,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { COMPANY_NAME, PLATFORM_NAME } from '../../config/constants';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/restaurants', label: 'Restaurants', icon: Building2 },
  { to: '/admin/subscriptions', label: 'Subscriptions', icon: ShieldCheck },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/domains', label: 'Domains', icon: Globe },
  { to: '/admin/plans', label: 'Plans', icon: Layers },
  { to: '/admin/users', label: 'Platform Users', icon: Users },
  { to: '/admin/support', label: 'Support', icon: LifeBuoy },
  { to: '/admin/logs', label: 'Activity Logs', icon: Activity },
  { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
];

export function AdminLayout() {
  const { user, isPlatformAdmin, signInWithGoogle, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
      isActive ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-900'
    }`;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 bg-slate-950 text-slate-200 sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-slate-800">
          <p className="text-xs text-slate-400">{COMPANY_NAME}</p>
          <p className="mt-0.5 font-display text-base font-bold text-white">{PLATFORM_NAME}</p>
        </div>
        <nav aria-label="Super admin navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.to === '/admin'} className={navClass}>
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800 space-y-2 text-xs">
          <Link to="/onboarding" className="block px-3 py-2 rounded-lg bg-white text-slate-950 font-semibold text-center hover:bg-slate-200">
            + Onboard Restaurant
          </Link>
          <Link to="/" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-900 text-center">
            Back to Storefront
          </Link>
        </div>
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Super admin navigation">
          <button type="button" aria-label="Close admin menu" onClick={() => setDrawerOpen(false)} className="fixed inset-0 bg-black/50" />
          <aside className="relative w-64 max-w-full bg-slate-950 text-slate-200 h-full flex flex-col">
            <div className="px-4 py-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-display text-sm font-bold text-white">CoreStack Admin</span>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu" className="p-1 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} end={item.to === '/admin'} onClick={() => setDrawerOpen(false)} className={navClass}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open admin menu" className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100">
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-sm font-semibold text-slate-900 truncate">Super Admin Console</p>
            <span className="hidden sm:inline text-xs text-slate-500">· Demo Sandbox</span>
          </div>
          <div className="flex items-center gap-3 text-xs shrink-0">
            {user ? (
              <>
                <span className="hidden sm:inline text-slate-600">
                  {user.email} {isPlatformAdmin ? '(Verified Admin)' : '(Standard User)'}
                </span>
                <button type="button" onClick={() => void logout()} className="px-3 py-1.5 border border-slate-300 rounded-lg font-medium hover:bg-slate-50">
                  Sign out
                </button>
              </>
            ) : (
              <button type="button" onClick={() => void signInWithGoogle()} className="px-3.5 py-1.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 whitespace-nowrap">
                Sign in with Google
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

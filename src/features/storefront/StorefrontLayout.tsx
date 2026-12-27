import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ClipboardList,
  Home,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { usePlatform } from '../../contexts/PlatformContext';
import { PWAInstallButton } from '../../components/common/PWAInstallButton';
import { PTasteWordmark } from '../../components/common/PTasteLogo';
import { CartDrawer } from '../cart/CartDrawer';
import { COMPANY_NAME, PLATFORM_TAGLINE } from '../../config/constants';

export function StorefrontLayout({ onReplaySplash }: { onReplaySplash?: () => void }) {
  const { activeRestaurant, state, markNotificationRead, markAllNotificationsRead } = usePlatform();
  const { itemCount, openDrawer } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const notifications = state.notifications.filter((n) => n.restaurantId === activeRestaurant.id);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold whitespace-nowrap shrink-0 transition-colors border-b-2 py-1 ${
      isActive ? 'text-[#b9090b] border-[#b9090b]' : 'text-slate-700 border-transparent hover:text-[#b9090b]'
    }`;

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/menu?search=${encodeURIComponent(q)}` : '/menu');
  };

  const bottomTabs = [
    { to: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
    { to: '/menu', label: 'Menu', icon: UtensilsCrossed, match: (p: string) => p.startsWith('/menu') },
    { to: '/orders', label: 'Orders', icon: ClipboardList, match: (p: string) => p.startsWith('/orders') || p.startsWith('/track') },
    { to: '/account', label: 'Account', icon: User, match: (p: string) => p.startsWith('/account') },
    { to: '/contact', label: 'Contact', icon: Phone, match: (p: string) => p.startsWith('/contact') },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 pb-16 md:pb-0">
      {/* Crisp white sticky top bar matching P-Taste brand design */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-100 shadow-[0_1px_12px_rgba(15,23,42,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0" aria-label="P-Taste Restaurant Home">
            <PTasteWordmark />
          </Link>

          <nav aria-label="Storefront navigation" className="hidden md:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/menu" className={navLinkClass}>
              Menu
            </NavLink>
            <NavLink to="/orders" className={navLinkClass}>
              Orders
            </NavLink>
            <NavLink to="/account" className={navLinkClass}>
              Account
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative">
            {/* Search button */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v);
                setNotifOpen(false);
              }}
              aria-label="Search meals"
              className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-800 transition-colors"
            >
              <Search className="h-[19px] w-[19px]" aria-hidden="true" />
            </button>

            {/* Notifications bell */}
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setSearchOpen(false);
              }}
              aria-label={`Notifications, ${unreadCount} unread`}
              className="relative w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-800 transition-colors"
            >
              <Bell className="h-[19px] w-[19px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#b9090b] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Cart button */}
            <button
              type="button"
              onClick={() => {
                setNotifOpen(false);
                setSearchOpen(false);
                openDrawer();
              }}
              aria-label={`Open shopping bag, ${itemCount} items`}
              className="relative w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-800 transition-colors"
            >
              <ShoppingCart className="h-[19px] w-[19px]" aria-hidden="true" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#b9090b] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Hamburger menu drawer trigger */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((v) => !v);
                setNotifOpen(false);
                setSearchOpen(false);
              }}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* Notifications popover */}
            {notifOpen && (
              <div
                role="region"
                aria-label="Notifications"
                className="fixed sm:absolute right-4 sm:right-0 top-[68px] sm:top-12 w-[calc(100vw-2rem)] sm:w-80 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-40"
              >
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-[#b9090b] hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <p className="p-5 text-sm text-slate-500 text-center">You are all caught up.</p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          navigate('/orders');
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${
                          n.read ? 'opacity-70' : 'bg-red-50/40'
                        }`}
                      >
                        <p className="text-xs font-bold text-slate-900">{n.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Inline search bar dropdown */}
        {searchOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-3">
            <form onSubmit={submitSearch} className="max-w-2xl mx-auto flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for Jollof, Fried Rice, Chicken, Pepper Soup..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#b9090b]/25"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-[#b9090b] text-white text-sm font-semibold hover:bg-[#990707] transition-colors whitespace-nowrap"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Slide-down navigation & staff drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Full navigation drawer"
            className="border-t border-slate-100 bg-white px-4 sm:px-8 py-4 shadow-lg"
          >
            <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex flex-col">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Explore P-Taste
                </p>
                {[
                  { to: '/', label: 'Home' },
                  { to: '/menu', label: 'Our Menu' },
                  { to: '/orders', label: 'My Orders' },
                  { to: '/track', label: 'Track by Token' },
                  { to: '/account', label: 'My Account' },
                  { to: '/about', label: 'About P-Taste' },
                  { to: '/contact', label: 'Contact Us' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-sm font-semibold text-slate-800 hover:text-[#b9090b] border-b border-slate-100 last:border-b-0"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-col">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Management & Actions
                </p>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-sm font-semibold text-slate-700 hover:text-[#b9090b] border-b border-slate-100"
                >
                  Restaurant Dashboard
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-sm font-semibold text-slate-700 hover:text-[#b9090b] border-b border-slate-100"
                >
                  CoreStack Admin
                </Link>
                {onReplaySplash && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onReplaySplash();
                    }}
                    className="text-left py-2 text-sm font-semibold text-[#b9090b] hover:underline border-b border-slate-100"
                  >
                    View Welcome Screen
                  </button>
                )}
                <div className="pt-3">
                  <PWAInstallButton />
                </div>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <PTasteWordmark />
            <p className="mt-3 text-sm text-slate-600 max-w-md leading-relaxed">
              {activeRestaurant.description}
            </p>
            <div className="mt-4 space-y-1 text-sm text-slate-600">
              <p>{activeRestaurant.address}</p>
              <a href={`tel:${activeRestaurant.phone}`} className="font-mono tabular-nums font-semibold text-[#b9090b] hover:underline">
                {activeRestaurant.phone}
              </a>
              <p className="text-xs text-slate-500 pt-1">{activeRestaurant.openingHoursNote}</p>
            </div>
            <div className="mt-4">
              <PWAInstallButton />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">Quick Links</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link to="/" className="hover:text-[#b9090b]">Home</Link></li>
              <li><Link to="/menu" className="hover:text-[#b9090b]">Our Menu</Link></li>
              <li><Link to="/orders" className="hover:text-[#b9090b]">My Orders</Link></li>
              <li><Link to="/account" className="hover:text-[#b9090b]">My Account</Link></li>
              <li><Link to="/contact" className="hover:text-[#b9090b]">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">Management</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link to="/dashboard" className="hover:text-[#b9090b]">Restaurant Dashboard</Link></li>
              <li><Link to="/admin" className="hover:text-[#b9090b]">CoreStack Admin</Link></li>
              <li><Link to="/about" className="hover:text-[#b9090b]">About P-Taste</Link></li>
              <li><Link to="/track" className="hover:text-[#b9090b]">Track by Token</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200 py-5 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {activeRestaurant.name}. All rights reserved.</p>
          <p>Powered by {COMPANY_NAME} — {PLATFORM_TAGLINE}</p>
        </div>
      </footer>

      {/* Mobile fixed 5-tab bottom navigation bar matching all reference screens */}
      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.05)]"
      >
        <div className="grid grid-cols-5 h-16">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const active = tab.match(location.pathname);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                  active ? 'text-[#b9090b]' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
                <span>{tab.label}</span>
                {active && (
                  <span className="absolute bottom-0 w-10 h-[3px] rounded-t-full bg-[#b9090b]" aria-hidden="true" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <CartDrawer />
    </div>
  );
}

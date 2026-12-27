import { useCallback, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { PlatformProvider } from './contexts/PlatformContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { SplashScreen } from './components/common/SplashScreen';

import { StorefrontLayout } from './features/storefront/StorefrontLayout';
import { HomePage } from './features/storefront/HomePage';
import { MenuPage } from './features/storefront/MenuPage';
import { FoodDetailPage } from './features/storefront/FoodDetailPage';
import { AccountPage } from './features/storefront/AccountPage';
import { AboutPage } from './features/storefront/AboutPage';
import { ContactPage } from './features/storefront/ContactPage';
import { OrdersPage } from './features/orders/OrdersPage';
import { CheckoutPage } from './features/checkout/CheckoutPage';
import { OrderConfirmationPage } from './features/orders/OrderConfirmationPage';
import { OrderTrackingPage } from './features/orders/OrderTrackingPage';

import { DashboardLayout } from './features/restaurant-dashboard/DashboardLayout';
import { OverviewView } from './features/restaurant-dashboard/OverviewView';
import { OrdersView } from './features/restaurant-dashboard/OrdersView';
import { CategoriesView, MenuManagementView } from './features/restaurant-dashboard/MenuAndCategoriesView';
import {
  AnalyticsView,
  CustomersView,
  DeliveryView,
  PaymentsView,
  PromotionsView,
  ReviewsView,
  SettingsView,
  StaffView,
} from './features/restaurant-dashboard/OperationsViews';

import { AdminLayout } from './features/super-admin/AdminLayout';
import {
  AdminAuditLogsView,
  AdminDomainsView,
  AdminOverviewView,
  AdminPaymentsView,
  AdminPlansView,
  AdminRestaurantsView,
  AdminSettingsView,
  AdminSubscriptionsView,
  AdminSupportView,
  AdminUsersView,
} from './features/super-admin/SuperAdminViews';
import { OnboardingWizardPage } from './features/onboarding/OnboardingWizardPage';

const queryClient = new QueryClient();

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem('ptaste_splash_seen');
    } catch {
      return true;
    }
  });

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('ptaste_splash_seen', '1');
    } catch {
      // ignore
    }
  }, []);

  const replaySplash = useCallback(() => {
    setShowSplash(true);
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <PlatformProvider>
            <CartProvider>
              {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
              <BrowserRouter>
                <Routes>
                  {/* Customer Storefront */}
                  <Route element={<StorefrontLayout onReplaySplash={replaySplash} />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/menu" element={<MenuPage />} />
                    <Route path="/menu/:productId" element={<FoodDetailPage />} />
                    <Route path="/orders" element={<OrdersPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/track" element={<OrderTrackingPage />} />
                    <Route path="/account" element={<AccountPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                  </Route>

                  {/* Standalone Order Success Screen */}
                  <Route path="/order-confirmation/:trackingToken" element={<OrderConfirmationPage />} />

                  {/* Restaurant Management Dashboard */}
                  <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route index element={<OverviewView />} />
                    <Route path="orders" element={<OrdersView />} />
                    <Route path="menu" element={<MenuManagementView />} />
                    <Route path="categories" element={<CategoriesView />} />
                    <Route path="customers" element={<CustomersView />} />
                    <Route path="payments" element={<PaymentsView />} />
                    <Route path="delivery" element={<DeliveryView />} />
                    <Route path="promotions" element={<PromotionsView />} />
                    <Route path="reviews" element={<ReviewsView />} />
                    <Route path="analytics" element={<AnalyticsView />} />
                    <Route path="staff" element={<StaffView />} />
                    <Route path="settings" element={<SettingsView />} />
                  </Route>

                  {/* CoreStack Super Admin Dashboard */}
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminOverviewView />} />
                    <Route path="restaurants" element={<AdminRestaurantsView />} />
                    <Route path="subscriptions" element={<AdminSubscriptionsView />} />
                    <Route path="payments" element={<AdminPaymentsView />} />
                    <Route path="domains" element={<AdminDomainsView />} />
                    <Route path="plans" element={<AdminPlansView />} />
                    <Route path="users" element={<AdminUsersView />} />
                    <Route path="support" element={<AdminSupportView />} />
                    <Route path="logs" element={<AdminAuditLogsView />} />
                    <Route path="settings" element={<AdminSettingsView />} />
                  </Route>

                  {/* Onboarding Wizard */}
                  <Route path="/onboarding" element={<OnboardingWizardPage />} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                <OfflineIndicator />
              </BrowserRouter>
            </CartProvider>
          </PlatformProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

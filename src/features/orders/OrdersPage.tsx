import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  Check,
  ChevronRight,
  MessageCircle,
  Phone,
  Search,
  XCircle,
} from 'lucide-react';
import { DEMO_IMAGES } from '../../config/constants';
import { usePlatform } from '../../contexts/PlatformContext';
import type { Order } from '../../types';
import { formatNaira } from '../../utils/commerce';
import { SafeImage } from '../../components/common/SafeImage';

const STEPS = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'completed', label: 'Delivered' },
] as const;

function getStepIndex(status: Order['status']): number {
  switch (status) {
    case 'pending':
    case 'accepted':
      return 0;
    case 'preparing':
    case 'ready_for_pickup':
      return 1;
    case 'out_for_delivery':
      return 2;
    case 'completed':
      return 3;
    default:
      return 0;
  }
}

export function OrdersPage() {
  const { activeRestaurant, state, cancelCustomerOrder, guestProfile } = usePlatform();
  const [tab, setTab] = useState<'active' | 'history' | 'all'>('active');
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [tokenInput, setTokenInput] = useState('');
  const navigate = useNavigate();

  const orders = useMemo(
    () => state.orders.filter((o) => o.restaurantId === activeRestaurant.id),
    [state.orders, activeRestaurant.id]
  );

  const activeOrders = useMemo(
    () => orders.filter((o) => !['completed', 'cancelled', 'rejected'].includes(o.status)),
    [orders]
  );
  const historyOrders = useMemo(
    () => orders.filter((o) => ['completed', 'cancelled', 'rejected'].includes(o.status)),
    [orders]
  );

  const displayedActive = tab === 'history' ? [] : activeOrders;
  const displayedHistory =
    tab === 'active'
      ? showAllHistory
        ? historyOrders
        : historyOrders.slice(0, 2)
      : tab === 'history'
        ? historyOrders
        : historyOrders;

  const getProductImage = (productId: string) =>
    state.products.find((p) => p.id === productId)?.imageUrl || DEMO_IMAGES.jollofChicken;

  const handleCancel = (orderId: string) => {
    cancelCustomerOrder(orderId, guestProfile.fullName || 'Customer');
    setConfirmCancelId(null);
  };

  const handleTokenLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    navigate(`/track?token=${encodeURIComponent(tokenInput.trim())}`);
  };

  const waPhone = activeRestaurant.phone.replace(/^0/, '234').replace(/\D/g, '');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
      {/* Crimson "My Orders" Hero Banner */}
      <div
        className="relative overflow-hidden rounded-3xl px-5 py-6 sm:px-9 sm:py-8 grid grid-cols-12 items-center shadow-lg shadow-red-950/15"
        style={{ background: 'linear-gradient(115deg, #b9090b 0%, #8c0202 65%, #5c0000 100%)' }}
      >
        <div className="col-span-7 sm:col-span-8 z-10">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white leading-tight">
            My Orders
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-white/90 max-w-xs">
            Track your orders and view your order history.
          </p>
        </div>
        <div className="col-span-5 sm:col-span-4 flex justify-end">
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white/90 overflow-hidden shadow-xl bg-slate-100">
            <SafeImage
              src={DEMO_IMAGES.jollofChicken}
              alt="Fresh P-Taste meal"
              fallbackLabel="Orders"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Filter Pill Tabs */}
      <div className="mt-5 flex items-center gap-2.5" role="tablist" aria-label="Order filter tabs">
        {[
          { id: 'active' as const, label: `Active (${activeOrders.length})` },
          { id: 'history' as const, label: 'History' },
          { id: 'all' as const, label: 'All' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-[#b9090b] text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Active Order Cards */}
      {displayedActive.length > 0 && (
        <div className="mt-5 space-y-5">
          {displayedActive.map((order) => {
            const currentStep = getStepIndex(order.status);
            const isConfirming = confirmCancelId === order.id;

            return (
              <article
                key={order.id}
                className="bg-white rounded-3xl border border-slate-100 shadow-[0_6px_24px_rgba(15,23,42,0.06)] overflow-hidden"
              >
                {/* Status Banner Header */}
                <div className="bg-emerald-50/90 px-4 sm:px-6 py-3 flex items-center justify-between border-b border-emerald-100">
                  <div className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
                    <span className="text-sm font-bold text-emerald-800 capitalize">
                      {order.status.replaceAll('_', ' ')}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-700">
                    #{order.orderNumber}
                  </span>
                </div>

                <div className="p-4 sm:p-6">
                  {/* 4-Step Progress Bar */}
                  <div className="relative flex items-start justify-between mb-6">
                    <div className="absolute left-6 right-6 top-4 h-0.5 bg-slate-200" aria-hidden="true" />
                    <div
                      className="absolute left-6 top-4 h-0.5 bg-emerald-600 transition-all duration-500"
                      style={{ width: `calc(${(currentStep / 3) * 100}% - 12px)` }}
                      aria-hidden="true"
                    />
                    {STEPS.map((step, idx) => {
                      const done = idx < currentStep;
                      const current = idx === currentStep;
                      return (
                        <div key={step.key} className="relative z-10 flex flex-col items-center w-1/4 text-center">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${
                              done
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : current
                                  ? 'bg-[#b9090b] border-[#b9090b] text-white shadow-md shadow-red-900/25'
                                  : 'bg-slate-100 border-slate-200 text-slate-400'
                            }`}
                          >
                            {done ? (
                              <Check className="h-4 w-4" aria-hidden="true" />
                            ) : current ? (
                              <Bike className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </div>
                          <span className="mt-1.5 text-[10px] sm:text-xs font-semibold text-slate-700 leading-tight">
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Delivery status summary */}
                  <div className="flex items-center gap-3 mb-4 bg-slate-50 rounded-2xl p-3.5">
                    <div className="w-11 h-11 rounded-full bg-red-100 text-[#b9090b] flex items-center justify-center shrink-0">
                      <Bike className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {order.status === 'out_for_delivery'
                          ? 'Your order is on the way!'
                          : order.status === 'preparing'
                            ? 'Kitchen is preparing your meal.'
                            : 'Order received and confirmed.'}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {order.fulfillmentType === 'delivery'
                          ? 'Estimated arrival ~15–25 mins'
                          : 'Pickup at School Road, Ikole-Ekiti'}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/track?token=${encodeURIComponent(order.trackingToken)}`}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-[#b9090b]/40 text-[#b9090b] hover:bg-red-50 text-xs sm:text-sm font-bold transition-colors mb-5"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Track Order Live
                  </Link>

                  {/* Line Items */}
                  <div className="divide-y divide-slate-100 border-t border-slate-100">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="py-3 flex items-center gap-3">
                        <SafeImage
                          src={getProductImage(item.productId)}
                          alt={item.name}
                          fallbackLabel={item.name}
                          className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-100"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{item.name}</p>
                          <p className="text-xs text-slate-500">× {item.quantity}</p>
                        </div>
                        <span className="font-mono text-sm font-bold tabular-nums text-slate-900">
                          {formatNaira(item.lineTotalKobo)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 pt-3 space-y-1.5 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Delivery Fee</span>
                      <span className="font-mono tabular-nums">{formatNaira(order.deliveryFeeKobo)}</span>
                    </div>
                    <div className="flex justify-between items-baseline pt-1">
                      <span className="font-display font-extrabold text-base text-slate-900">Total</span>
                      <span className="font-mono font-extrabold text-lg tabular-nums text-[#b9090b]">
                        {formatNaira(order.totalKobo)}
                      </span>
                    </div>
                  </div>

                  {/* Cancel / Contact Rider buttons */}
                  {isConfirming ? (
                    <div className="mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-rose-900">Cancel order #{order.orderNumber}?</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCancel(order.id)}
                          className="px-4 py-1.5 rounded-full bg-rose-700 text-white text-xs font-bold hover:bg-rose-800"
                        >
                          Yes, Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          className="px-4 py-1.5 rounded-full bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50"
                        >
                          Keep Order
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(order.id)}
                        className="py-2.5 px-4 rounded-full border border-[#b9090b] text-[#b9090b] hover:bg-red-50 text-xs sm:text-sm font-bold transition-colors"
                      >
                        Cancel Order
                      </button>
                      <a
                        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(`Hello P-Taste, checking on my order #${order.orderNumber}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#b9090b] hover:bg-[#990707] text-white text-xs sm:text-sm font-bold transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        Contact Rider
                      </a>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {((tab === 'active' && activeOrders.length === 0) || (tab === 'all' && orders.length === 0)) && (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 p-10 text-center">
          <p className="font-display text-base font-bold text-slate-900">
            {orders.length === 0 ? 'No orders yet' : 'No active orders right now'}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {orders.length === 0
              ? 'Place an order from our menu and it will show up right here.'
              : 'Ready for freshly cooked Jollof Rice or Pepper Soup?'}
          </p>
          <Link
            to="/menu"
            className="mt-4 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#b9090b] text-white text-sm font-bold hover:bg-[#990707]"
          >
            Browse Menu
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Order History Section */}
      {(displayedHistory.length > 0 || tab === 'history') && (
        <section className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
              Order History
            </h2>
            {tab === 'active' && historyOrders.length > 2 && (
              <button
                type="button"
                onClick={() => setShowAllHistory((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#b9090b] hover:underline"
              >
                {showAllHistory ? 'Show Less' : 'See All'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {displayedHistory.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No past orders yet.</p>
          ) : (
            <div className="space-y-3">
              {displayedHistory.map((ord) => {
                const isDone = ord.status === 'completed';
                const firstItem = ord.items[0];
                return (
                  <Link
                    key={ord.id}
                    to={`/track?token=${encodeURIComponent(ord.trackingToken)}`}
                    className="block bg-white rounded-2xl border border-slate-100 shadow-[0_4px_16px_rgba(15,23,42,0.05)] p-4 hover:border-slate-200 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs mb-2.5">
                      <span className={`inline-flex items-center gap-1.5 font-bold ${isDone ? 'text-emerald-700' : 'text-slate-600'}`}>
                        {isDone ? (
                          <Check className="h-4 w-4 rounded-full bg-emerald-600 text-white p-0.5" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        )}
                        {isDone ? 'Completed' : 'Cancelled'}
                      </span>
                      <span className="text-slate-500 tabular-nums">
                        {new Date(ord.createdAt).toLocaleDateString('en-NG', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={firstItem ? getProductImage(firstItem.productId) : DEMO_IMAGES.jollofChicken}
                        alt={firstItem?.name || 'Order'}
                        fallbackLabel={ord.orderNumber}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 bg-slate-100"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {firstItem?.name || `Order #${ord.orderNumber}`}
                        </p>
                        <p className="text-xs text-slate-500">
                          × {ord.items.reduce((s, i) => s + i.quantity, 0)}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold tabular-nums text-slate-900">
                        {formatNaira(ord.totalKobo)}
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tracking Token Lookup */}
      <form onSubmit={handleTokenLookup} className="mt-10 bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5">
        <label htmlFor="orders-token-lookup" className="block text-xs font-bold text-slate-800 mb-2">
          Have a private tracking token? Look up any order:
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="orders-token-lookup"
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Enter your tracking token"
              className="w-full pl-9 pr-3 py-2.5 rounded-full bg-white border border-slate-300 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#b9090b]/25"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-[#b9090b] text-white text-xs sm:text-sm font-bold hover:bg-[#990707] whitespace-nowrap"
          >
            Find
          </button>
        </div>
      </form>
    </div>
  );
}

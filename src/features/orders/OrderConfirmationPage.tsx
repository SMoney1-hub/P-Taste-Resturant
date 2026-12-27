import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  Check,
  ClipboardList,
  Clock,
  CreditCard,
  Home,
  Phone,
  RotateCcw,
  ShoppingBag,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { usePlatform } from '../../contexts/PlatformContext';
import { formatNaira } from '../../utils/commerce';
import { Order, OrderStatus } from '../../types';

function formatTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
}

function paymentMethodLabel(method: Order['paymentMethod']): string {
  if (method === 'online_flutterwave') return 'Online Payment';
  if (method === 'cash_on_pickup') return 'Cash on Pickup';
  return 'Cash on Delivery';
}

function statusPillLabel(status: OrderStatus): string {
  switch (status) {
    case 'pending':
      return 'Received';
    case 'accepted':
      return 'Confirmed';
    case 'preparing':
      return 'Preparing';
    case 'ready_for_pickup':
      return 'Ready';
    case 'out_for_delivery':
      return 'On the Way';
    case 'completed':
      return 'Delivered';
    case 'cancelled':
      return 'Cancelled';
    case 'rejected':
      return 'Rejected';
  }
}

/**
 * Returns the 1-based step index reached on the 5-step tracker:
 * 1 = Order Received
 * 2 = Payment Confirmed
 * 3 = Preparing Your Meal
 * 4 = Out for Delivery / Ready for Pickup
 * 5 = Delivered / Picked Up
 */
function getReachedStep(order: Order): number {
  if (order.status === 'completed') return 5;
  if (order.status === 'out_for_delivery' || order.status === 'ready_for_pickup') return 4;
  if (order.status === 'preparing') return 3;
  if (order.paymentStatus === 'paid' || order.paymentStatus === 'collected' || order.status === 'accepted') return 2;
  return 1;
}

export function OrderConfirmationPage() {
  const { trackingToken } = useParams();
  const { state, activeRestaurant } = usePlatform();
  const { addItem, openDrawer } = useCart();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const order = state.orders.find((o) => o.trackingToken === trackingToken);

  const bottomTabs = [
    { to: '/', label: 'Home', icon: Home, active: false },
    { to: '/menu', label: 'Menu', icon: UtensilsCrossed, active: false },
    { to: '/orders', label: 'Orders', icon: ClipboardList, active: true },
    { to: '/account', label: 'Account', icon: User, active: false },
    { to: '/contact', label: 'Contact', icon: Phone, active: false },
  ];

  const renderHeader = () => (
    <header className="relative overflow-hidden bg-gradient-to-br from-[#c90a0c] via-[#b9090b] to-[#870202] text-white">
      <div className="max-w-lg mx-auto px-4 pt-3.5 pb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/orders')}
          aria-label="Back to orders"
          className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors shrink-0"
        >
          <ArrowLeft className="h-6 w-6" aria-hidden="true" />
        </button>

        {/* Centered white P-Taste chef-hat logo matching the success reference screen */}
        <Link to="/" className="flex flex-col items-center leading-none" aria-label="P-Taste Restaurant Home">
          <div className="flex items-end gap-0.5">
            <svg className="w-7 h-7 -mr-1 -mb-0.5 shrink-0" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <path
                d="M14 31C9 31 6 27 7 22C7.8 18 11 15 15 15.5C17 11 21 8 26 8C31 8 35 11 37 15.5C41 15 44.2 18 45 22C46 27 43 31 38 31V37H14V31Z"
                fill="#FFFFFF"
                transform="rotate(-14 24 24)"
              />
            </svg>
            <span className="font-display italic font-extrabold text-2xl tracking-tight text-white">
              P-Taste
            </span>
          </div>
          <span className="text-[10px] font-bold tracking-[0.26em] uppercase text-white/95 mt-0.5">
            Restaurant
          </span>
        </Link>

        <Link
          to="/"
          aria-label="Go to homepage"
          className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors shrink-0"
        >
          <Home className="h-6 w-6" aria-hidden="true" />
        </Link>
      </div>

      {/* Soft pink layered wave edge under crimson header */}
      <svg
        className="w-full h-7 block -mt-4"
        viewBox="0 0 430 40"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 18 Q 108 0 215 18 T 430 14 L 430 40 L 0 40 Z" fill="#fdf1f1" />
        <path d="M0 28 Q 120 10 235 28 T 430 22 L 430 40 L 0 40 Z" fill="#FFFFFF" />
      </svg>
    </header>
  );

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-50 md:py-10">
        <div className="max-w-lg mx-auto bg-white min-h-screen md:min-h-0 md:rounded-3xl md:shadow-xl md:overflow-hidden flex flex-col">
          {renderHeader()}
          <div className="flex-1 px-6 py-16 text-center">
            <h1 className="font-display text-2xl font-extrabold text-slate-900">Order not found</h1>
            <p className="mt-2 text-sm text-slate-600">
              Check your tracking link or browse the menu to place a new order.
            </p>
            <Link
              to="/orders"
              className="mt-6 inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#b9090b] text-white text-sm font-bold hover:bg-[#990707]"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const reachedStep = getReachedStep(order);
  const receivedEvent = order.timeline.find((e) => e.status === 'pending') ?? order.timeline[0];
  const paymentEvent = order.timeline.find(
    (e) => e.status === 'payment_verified' || e.status === 'payment_collected' || e.status === 'accepted'
  );
  const isPickup = order.fulfillmentType === 'pickup';
  const prepBase = activeRestaurant.prepTimeMinutes || 25;
  const etaRange = `${Math.max(15, prepBase)} – ${prepBase + 10} mins`;

  const steps = [
    { label: 'Order\nReceived', time: formatTime(receivedEvent?.at || order.createdAt), done: reachedStep >= 1 },
    { label: 'Payment\nConfirmed', time: reachedStep >= 2 ? formatTime(paymentEvent?.at || order.updatedAt) : '', done: reachedStep >= 2 },
    { label: 'Preparing\nYour Meal', time: '', done: reachedStep >= 3 },
    { label: isPickup ? 'Ready for\nPickup' : 'Out for\nDelivery', time: '', done: reachedStep >= 4 },
    { label: isPickup ? 'Picked Up' : 'Delivered', time: '', done: reachedStep >= 5 },
  ];

  const handleOrderAgain = () => {
    let addedAny = false;
    for (const item of order.items) {
      const product = state.products.find((p) => p.id === item.productId && !p.isArchived);
      if (product) {
        const matchedVariation = product.variations.find((v) => v.label === item.variationLabel);
        const matchedExtras = product.extras.filter((ex) => item.extraLabels.includes(ex.label));
        addItem({
          product,
          quantity: item.quantity,
          variation: matchedVariation,
          extras: matchedExtras,
        });
        addedAny = true;
      }
    }
    if (addedAny) {
      openDrawer();
      navigate('/menu');
    } else {
      navigate('/menu');
    }
  };

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(order.trackingToken);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  const isOnline = order.paymentMethod === 'online_flutterwave';
  const progressFraction = Math.max(0, Math.min(1, (reachedStep - 1) / (steps.length - 1)));

  return (
    <div className="min-h-screen bg-slate-50 md:py-10 pb-20 md:pb-10">
      <div className="max-w-lg mx-auto bg-white min-h-screen md:min-h-0 md:rounded-3xl md:shadow-[0_18px_50px_rgba(15,23,42,0.1)] md:overflow-hidden flex flex-col">
        {renderHeader()}

        <main className="flex-1 px-4 sm:px-6 pb-6">
          {/* Crisp vector success illustration matching reference: green checkmark + P-Taste red takeout bag */}
          <div className="flex justify-center -mt-2">
            <svg
              viewBox="0 0 360 144"
              className="w-full max-w-[268px] sm:max-w-[300px] h-auto"
              role="img"
              aria-label="Order confirmed with P-Taste takeout bag"
            >
              {/* Soft mint organic backdrop blob */}
              <ellipse cx="182" cy="84" rx="132" ry="48" fill="#eef6f2" />
              <circle cx="110" cy="106" r="24" fill="#eef6f2" />
              <circle cx="268" cy="68" r="26" fill="#eef6f2" />

              {/* Green accent leaves at bag base */}
              <path d="M180 126 C195 110 220 114 232 126 Z" fill="#4ade80" opacity="0.85" />
              <path d="M250 126 C264 108 288 110 298 124 Z" fill="#4ade80" opacity="0.85" />

              {/* Green burst rays (top-left of checkmark) */}
              <g stroke="#16a34a" strokeWidth="4" strokeLinecap="round">
                <line x1="88" y1="28" x2="96" y2="40" />
                <line x1="72" y1="48" x2="84" y2="52" />
                <line x1="106" y1="22" x2="108" y2="34" />
              </g>

              {/* Bright green circle with white checkmark */}
              <circle cx="122" cy="80" r="38" fill="#22a545" />
              <path
                d="M104 81 L116 93 L140 67"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="8.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Red burst rays (top-right of takeout bag) */}
              <g stroke="#dc2626" strokeWidth="4" strokeLinecap="round">
                <line x1="274" y1="28" x2="266" y2="40" />
                <line x1="292" y1="40" x2="278" y2="46" />
                <line x1="298" y1="58" x2="285" y2="59" />
              </g>

              {/* Peeking golden food box inside bag */}
              <rect x="206" y="23" width="44" height="32" rx="4" transform="rotate(-7 228 39)" fill="#f59e0b" />
              <rect x="210" y="23" width="38" height="10" rx="2" transform="rotate(-7 229 28)" fill="#fbbf24" />
              <path d="M196 34 L220 26 L224 42 L196 42 Z" fill="#b91c1c" />

              {/* P-Taste Red Takeout Bag */}
              <g>
                <path d="M254 32 L274 112 L250 126 L244 38 Z" fill="#990707" />
                <path d="M192 36 L254 32 L250 126 L182 122 Z" fill="#d90f12" />
                <path d="M192 36 L254 32 L254 42 L191 46 Z" fill="#b9090b" />
                <g transform="translate(220, 72) rotate(-3)">
                  <path
                    d="M-11 -6 C-15 -6 -17 -10 -15 -13 C-14 -16 -11 -17 -8 -16 C-6 -20 -1 -22 3 -20 C6 -19 8 -17 9 -14 C12 -14 14 -11 13 -8 C12 -5 9 -4 6 -5 V-1 H-11 V-6 Z"
                    fill="#FFFFFF"
                  />
                  <text
                    x="0"
                    y="12"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontWeight="800"
                    fontStyle="italic"
                    fontFamily="sans-serif"
                  >
                    P-Taste
                  </text>
                  <text
                    x="0"
                    y="21"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="5"
                    fontWeight="700"
                    letterSpacing="1.2"
                    fontFamily="sans-serif"
                  >
                    RESTAURANT
                  </text>
                </g>
              </g>
            </svg>
          </div>

          {/* Title & Confirmation Subtitle */}
          <div className="text-center mt-0.5">
            <h1 className="font-display font-extrabold text-[24px] sm:text-[28px] leading-tight text-slate-900">
              Order Placed Successfully!
            </h1>
            <p className="mt-1.5 text-[13px] sm:text-sm text-slate-600 max-w-sm mx-auto leading-snug">
              Thank you for choosing P-Taste. Your order has been received and is being processed.
            </p>
          </div>

          {/* Soft blush summary strip with proportional columns so Payment Method never truncates */}
          <div className="mt-4 rounded-2xl bg-[#fdf1f1] border border-red-100/90 px-2.5 py-3.5 grid grid-cols-[1fr_0.88fr_1.32fr] divide-x divide-red-200/70">
            <div className="px-2 min-w-0">
              <p className="text-[10.5px] sm:text-[11px] font-medium text-slate-600 whitespace-nowrap">Order Number</p>
              <p className="mt-1 font-display font-extrabold text-[13.5px] sm:text-base text-slate-900 tabular-nums whitespace-nowrap">
                #{order.orderNumber.replace(/^#/, '')}
              </p>
            </div>
            <div className="px-2 min-w-0">
              <p className="text-[10.5px] sm:text-[11px] font-medium text-slate-600 whitespace-nowrap">Total Amount</p>
              <p className="mt-1 font-display font-extrabold text-[13.5px] sm:text-base text-[#b9090b] tabular-nums whitespace-nowrap">
                {formatNaira(order.totalKobo)}
              </p>
            </div>
            <div className="px-2 min-w-0">
              <p className="text-[10.5px] sm:text-[11px] font-medium text-slate-600 whitespace-nowrap">Payment Method</p>
              <p className="mt-1 flex items-center gap-1 text-[11.5px] sm:text-[12.5px] font-bold text-slate-900 leading-tight">
                {isOnline ? (
                  <CreditCard className="h-3.5 w-3.5 text-slate-800 shrink-0" aria-hidden="true" />
                ) : (
                  <Banknote className="h-3.5 w-3.5 text-slate-800 shrink-0" aria-hidden="true" />
                )}
                <span className="leading-tight">{paymentMethodLabel(order.paymentMethod)}</span>
              </p>
            </div>
          </div>

          {/* Order Status 5-Step Progress Card */}
          <section className="mt-4 rounded-2xl bg-white border border-slate-100 shadow-[0_6px_24px_rgba(15,23,42,0.06)] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display font-extrabold text-base text-slate-900">Order Status</h2>
              <span className="px-4 py-1 rounded-full bg-[#b9090b] text-white text-xs font-bold whitespace-nowrap">
                {statusPillLabel(order.status)}
              </span>
            </div>

            {/* 5-step horizontal node track */}
            <div className="relative mt-5">
              {/* Connecting line behind circles */}
              <div className="absolute top-[11px] left-[10%] right-[10%] h-[2.5px] bg-slate-200 rounded-full" aria-hidden="true">
                <div
                  className="h-full bg-[#b9090b] rounded-full transition-all duration-500"
                  style={{ width: `${progressFraction * 100}%` }}
                />
              </div>

              <div className="relative grid grid-cols-5 gap-1">
                {steps.map((step, idx) => (
                  <div key={idx} className="flex flex-col items-center text-center">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                        step.done ? 'bg-[#b9090b] text-white' : 'bg-slate-400/80 text-white'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-[10.5px] sm:text-[11px] font-semibold text-slate-800 leading-tight whitespace-pre-line">
                      {step.label}
                    </p>
                    {step.time && (
                      <p className="mt-0.5 text-[10px] font-medium text-slate-500 tabular-nums">
                        {step.time}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Estimated Time Blush Pill Bar */}
            <div className="mt-5 rounded-xl bg-[#fdf1f1] py-2.5 px-4 flex items-center justify-center gap-2 text-xs sm:text-sm">
              <Clock className="h-4 w-4 text-[#b9090b] shrink-0" aria-hidden="true" />
              <span className="font-medium text-slate-700">Estimated Time:</span>
              <span className="font-extrabold text-[#b9090b] tabular-nums">{etaRange}</span>
            </div>
          </section>

          {/* Primary & Secondary Actions */}
          <div className="mt-4 space-y-2.5">
            <Link
              to={`/track?token=${encodeURIComponent(order.trackingToken)}`}
              className="w-full py-3 px-6 rounded-full bg-[#b9090b] hover:bg-[#990707] text-white font-display font-bold text-sm sm:text-[15px] shadow-lg shadow-red-900/20 flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Track Order
            </Link>

            <button
              type="button"
              onClick={handleOrderAgain}
              className="w-full py-3 px-6 rounded-full bg-white hover:bg-red-50/70 border-[1.5px] border-[#b9090b] text-[#b9090b] font-display font-bold text-sm sm:text-[15px] flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Order Again
            </button>
          </div>

          {/* Discreet private tracking code copy action */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => void handleCopyToken()}
              className="text-[11px] font-medium text-slate-500 hover:text-[#b9090b] transition-colors"
            >
              {copied ? 'Tracking code copied!' : `Copy tracking code: ${order.trackingToken}`}
            </button>
          </div>
        </main>
      </div>

      {/* Fixed mobile 5-tab bottom navigation bar matching Orders active tab */}
      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.05)]"
      >
        <div className="grid grid-cols-5 h-16">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                  tab.active ? 'text-[#b9090b]' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={tab.active ? 2.4 : 1.9} aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.active && (
                  <span className="absolute bottom-0 w-10 h-[3px] rounded-t-full bg-[#b9090b]" aria-hidden="true" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

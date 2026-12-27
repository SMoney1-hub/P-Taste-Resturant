import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, MapPin, Store } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { usePlatform } from '../../contexts/PlatformContext';
import { checkoutSchema } from '../../schemas';
import type { FulfillmentType, PaymentMethod } from '../../types';
import { calculateOrderTotals, formatNaira } from '../../utils/commerce';

export function CheckoutPage() {
  const { activeRestaurant, state, placeOrder } = usePlatform();
  const { items, clearCart } = useCart();
  const { user } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();

  const activeZones = useMemo(
    () => state.deliveryZones.filter((z) => z.restaurantId === activeRestaurant.id && z.isActive),
    [state.deliveryZones, activeRestaurant.id]
  );

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>(
    activeRestaurant.deliveryEnabled ? 'delivery' : 'pickup'
  );
  const [deliveryZoneId, setDeliveryZoneId] = useState(activeZones[0]?.id ?? '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    activeRestaurant.deliveryEnabled ? 'cash_on_delivery' : 'cash_on_pickup'
  );
  const [simulatedOnlineOutcome, setSimulatedOnlineOutcome] = useState<'paid' | 'failed'>('paid');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedZone = activeZones.find((z) => z.id === deliveryZoneId) ?? null;
  const appliedPromo = useMemo(() => {
    if (!appliedPromoCode) return null;
    return (
      state.promotions.find(
        (p) =>
          p.restaurantId === activeRestaurant.id &&
          p.code.toUpperCase() === appliedPromoCode.toUpperCase()
      ) ?? null
    );
  }, [state.promotions, activeRestaurant.id, appliedPromoCode]);

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        items,
        fulfillmentType,
        zone: selectedZone,
        promo: appliedPromo,
      }),
    [items, fulfillmentType, selectedZone, appliedPromo]
  );

  const switchFulfillment = (next: FulfillmentType) => {
    setFulfillmentType(next);
    if (paymentMethod !== 'online_flutterwave') {
      setPaymentMethod(next === 'delivery' ? 'cash_on_delivery' : 'cash_on_pickup');
    }
  };

  const handleApplyPromo = () => {
    const clean = promoInput.trim().toUpperCase();
    if (!clean) {
      setAppliedPromoCode('');
      return;
    }
    const found = state.promotions.find(
      (p) => p.restaurantId === activeRestaurant.id && p.code.toUpperCase() === clean && p.isActive
    );
    if (!found) {
      setFieldErrors((prev) => ({ ...prev, promoCode: 'Promo code not found or inactive.' }));
      setAppliedPromoCode('');
      return;
    }
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.promoCode;
      return next;
    });
    setAppliedPromoCode(clean);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setFieldErrors({});

    if (!isOnline) {
      setSubmitError('You appear to be offline. Reconnect to the internet before placing an order.');
      return;
    }

    const parsed = checkoutSchema.safeParse({
      customerName,
      customerPhone,
      customerEmail,
      fulfillmentType,
      deliveryZoneId: fulfillmentType === 'delivery' ? deliveryZoneId : undefined,
      deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress : undefined,
      instructions,
      paymentMethod,
      promoCode: appliedPromoCode || undefined,
    });

    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    if (fulfillmentType === 'delivery' && !totals.meetsMinimum) {
      setSubmitError(totals.deliveryError || 'Your order does not meet the minimum amount for this delivery zone.');
      return;
    }

    const order = placeOrder({
      restaurantId: activeRestaurant.id,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      customerEmail: parsed.data.customerEmail || undefined,
      customerId: user?.uid,
      fulfillmentType: parsed.data.fulfillmentType,
      deliveryAddress: parsed.data.deliveryAddress,
      deliveryZoneId: parsed.data.deliveryZoneId,
      deliveryZoneName: selectedZone?.name,
      instructions: parsed.data.instructions,
      promoCode: appliedPromoCode || undefined,
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        unitPriceKobo: item.unitPriceKobo,
        quantity: item.quantity,
        lineTotalKobo: item.unitPriceKobo * item.quantity,
        variationLabel: item.variation?.label,
        extraLabels: item.extras.map((ex) => ex.label),
      })),
      subtotalKobo: totals.subtotalKobo,
      deliveryFeeKobo: totals.deliveryFeeKobo,
      discountKobo: totals.discountKobo,
      totalKobo: totals.totalKobo,
      paymentMethod: parsed.data.paymentMethod,
      simulatedOnlineOutcome: paymentMethod === 'online_flutterwave' ? simulatedOnlineOutcome : undefined,
    });

    clearCart();
    navigate(`/order-confirmation/${order.trackingToken}`);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Your bag is empty</h1>
        <p className="mt-2 text-sm text-slate-600">Add meals from the menu before checking out.</p>
        <Link
          to="/menu"
          className="mt-6 inline-block rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
          style={{ backgroundColor: activeRestaurant.primaryColor }}
        >
          Browse menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-3xl font-bold text-slate-900">Guest Checkout</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ordering from {activeRestaurant.name} · No account required · Demo mode collects no real money.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10" noValidate>
        <div className="lg:col-span-7 space-y-8">
          {/* Fulfillment */}
          <section>
            <h2 className="text-base font-semibold text-slate-900">1. How would you like your order?</h2>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!activeRestaurant.deliveryEnabled}
                onClick={() => switchFulfillment('delivery')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  fulfillmentType === 'delivery' ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  Delivery
                </div>
                <p className="mt-1 text-xs text-slate-500">Delivered by restaurant staff to your address.</p>
              </button>
              <button
                type="button"
                disabled={!activeRestaurant.pickupEnabled}
                onClick={() => switchFulfillment('pickup')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  fulfillmentType === 'pickup' ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Store className="h-4 w-4" aria-hidden="true" />
                  Pickup
                </div>
                <p className="mt-1 text-xs text-slate-500">Collect at {activeRestaurant.address}</p>
              </button>
            </div>
          </section>

          {/* Customer Details */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">2. Contact Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cust-name" className="block text-xs font-medium text-slate-700">Full name *</label>
                <input
                  id="cust-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  placeholder="e.g. Adebayo Ogunleye"
                />
                {fieldErrors.customerName && <p className="mt-1 text-xs text-rose-600">{fieldErrors.customerName}</p>}
              </div>
              <div>
                <label htmlFor="cust-phone" className="block text-xs font-medium text-slate-700">Phone number *</label>
                <input
                  id="cust-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  placeholder="e.g. 08012345678"
                />
                {fieldErrors.customerPhone && <p className="mt-1 text-xs text-rose-600">{fieldErrors.customerPhone}</p>}
              </div>
            </div>
            <div>
              <label htmlFor="cust-email" className="block text-xs font-medium text-slate-700">Email address (optional)</label>
              <input
                id="cust-email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                placeholder="For order receipt notifications"
              />
              {fieldErrors.customerEmail && <p className="mt-1 text-xs text-rose-600">{fieldErrors.customerEmail}</p>}
            </div>

            {fulfillmentType === 'delivery' ? (
              <>
                <div>
                  <label htmlFor="delivery-zone" className="block text-xs font-medium text-slate-700">Delivery zone *</label>
                  <select
                    id="delivery-zone"
                    value={deliveryZoneId}
                    onChange={(e) => setDeliveryZoneId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  >
                    {activeZones.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.name} — {formatNaira(zone.feeKobo)} ({zone.etaMinutes} min est.)
                      </option>
                    ))}
                  </select>
                  {fieldErrors.deliveryZoneId && <p className="mt-1 text-xs text-rose-600">{fieldErrors.deliveryZoneId}</p>}
                </div>
                <div>
                  <label htmlFor="delivery-address" className="block text-xs font-medium text-slate-700">Delivery address *</label>
                  <input
                    id="delivery-address"
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                    placeholder="Street, house number, and landmark"
                  />
                  {fieldErrors.deliveryAddress && <p className="mt-1 text-xs text-rose-600">{fieldErrors.deliveryAddress}</p>}
                </div>
              </>
            ) : (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">Pickup instructions</p>
                <p className="mt-1">{activeRestaurant.pickupInstructions}</p>
                <p className="mt-2 text-xs text-slate-500">Address: {activeRestaurant.address}</p>
              </div>
            )}

            <div>
              <label htmlFor="order-notes" className="block text-xs font-medium text-slate-700">Order instructions (optional)</label>
              <textarea
                id="order-notes"
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                placeholder="Spice preference, gate code, or cutlery request"
              />
            </div>
          </section>

          {/* Payment */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900">3. Payment Method</h2>
            <label
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                paymentMethod !== 'online_flutterwave' ? 'border-slate-900 bg-slate-50' : 'border-slate-200'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                className="mt-1"
                checked={paymentMethod !== 'online_flutterwave'}
                onChange={() => setPaymentMethod(fulfillmentType === 'delivery' ? 'cash_on_delivery' : 'cash_on_pickup')}
              />
              <div>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Banknote className="h-4 w-4" aria-hidden="true" />
                  {fulfillmentType === 'delivery' ? 'Cash on Delivery' : 'Cash on Pickup'}
                </span>
                <p className="mt-0.5 text-xs text-slate-500">
                  Order stays marked unpaid until restaurant staff confirm cash collection.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                paymentMethod === 'online_flutterwave' ? 'border-slate-900 bg-slate-50' : 'border-slate-200'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                className="mt-1"
                checked={paymentMethod === 'online_flutterwave'}
                onChange={() => setPaymentMethod('online_flutterwave')}
              />
              <div className="flex-1">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  Online Payment (Flutterwave / Demo Simulator)
                </span>
                <p className="mt-0.5 text-xs text-slate-500">
                  Live keys stay server-side only. In demo mode, simulate payment outcome safely with no real charges.
                </p>
                {paymentMethod === 'online_flutterwave' && (
                  <div className="mt-3 flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setSimulatedOnlineOutcome('paid')}
                      className={`px-3 py-1.5 rounded-md font-medium border ${
                        simulatedOnlineOutcome === 'paid' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Simulate success
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimulatedOnlineOutcome('failed')}
                      className={`px-3 py-1.5 rounded-md font-medium border ${
                        simulatedOnlineOutcome === 'failed' ? 'bg-rose-700 text-white border-rose-700' : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Simulate failed payment
                    </button>
                  </div>
                )}
              </div>
            </label>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="border border-slate-200 rounded-xl p-6 bg-slate-50 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-semibold text-slate-900">Order Summary</h2>
            <ul className="mt-4 divide-y divide-slate-200 text-sm">
              {items.map((item) => (
                <li key={item.key} className="py-3 flex justify-between gap-4">
                  <div>
                    <p className="font-medium text-slate-900">
                      {item.quantity} × {item.name}
                    </p>
                    {(item.variation || item.extras.length > 0) && (
                      <p className="text-xs text-slate-500">
                        {[item.variation?.label, ...item.extras.map((e) => e.label)].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                  <span className="font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                    {formatNaira(item.unitPriceKobo * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 pt-4 border-t border-slate-200 flex gap-2">
              <label htmlFor="promo-code" className="sr-only">Promo code</label>
              <input
                id="promo-code"
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (e.g. DEMO10)"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-3.5 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
              >
                Apply
              </button>
            </div>
            {(fieldErrors.promoCode || totals.promoError) && (
              <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.promoCode || totals.promoError}</p>
            )}

            <dl className="mt-5 pt-4 border-t border-slate-200 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums text-slate-900">{formatNaira(totals.subtotalKobo)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Delivery fee</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {fulfillmentType === 'pickup' ? 'Free (pickup)' : totals.qualifiesForFreeDelivery ? 'Free' : formatNaira(totals.deliveryFeeKobo)}
                </dd>
              </div>
              {totals.discountKobo > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Discount ({appliedPromoCode})</dt>
                  <dd className="font-mono tabular-nums">-{formatNaira(totals.discountKobo)}</dd>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-bold text-slate-900">
                <dt>Total (NGN)</dt>
                <dd className="font-mono tabular-nums">{formatNaira(totals.totalKobo)}</dd>
              </div>
            </dl>

            {totals.deliveryError && fulfillmentType === 'delivery' && (
              <p className="mt-3 text-xs text-amber-700 font-medium">{totals.deliveryError}</p>
            )}
            {submitError && (
              <p role="alert" className="mt-3 text-xs text-rose-700 font-medium">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              className="mt-6 w-full py-3 rounded-lg text-sm font-semibold text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: activeRestaurant.primaryColor }}
            >
              Place Demo Order · {formatNaira(totals.totalKobo)}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

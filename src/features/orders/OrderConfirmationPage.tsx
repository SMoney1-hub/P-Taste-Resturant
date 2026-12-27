import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Copy } from 'lucide-react';
import { usePlatform } from '../../contexts/PlatformContext';
import { formatNaira } from '../../utils/commerce';
import { OrderStatusText, PaymentStatusText } from '../../components/common/OrderStatusBadge';

export function OrderConfirmationPage() {
  const { trackingToken } = useParams();
  const { state, activeRestaurant } = usePlatform();
  const [copied, setCopied] = React.useState(false);

  const order = state.orders.find((o) => o.trackingToken === trackingToken);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Order not found</h1>
        <p className="mt-2 text-sm text-slate-600">Check your tracking link or browse the menu to place a new order.</p>
        <Link to="/track" className="mt-6 inline-block px-5 py-2.5 text-sm font-medium bg-slate-900 text-white rounded-lg">
          Go to order tracking
        </Link>
      </div>
    );
  }

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(order.trackingToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border border-slate-200 rounded-xl p-8 bg-white">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="h-8 w-8 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500">Demo Order Confirmation</p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Order {order.orderNumber} received
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              No real funds were charged. Save your private tracking token below to follow status updates live.
            </p>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Private tracking token</p>
            <p className="font-mono text-sm font-medium text-slate-900 break-all">{order.trackingToken}</p>
          </div>
          <button
            type="button"
            onClick={() => void copyToken()}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border border-slate-300 bg-white rounded-lg text-slate-800 hover:bg-slate-50 shrink-0"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Order Status</dt>
            <dd className="mt-1"><OrderStatusText status={order.status} /></dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Payment</dt>
            <dd className="mt-1"><PaymentStatusText status={order.paymentStatus} /></dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Fulfillment</dt>
            <dd className="mt-1 font-medium capitalize text-slate-900">{order.fulfillmentType}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Total</dt>
            <dd className="mt-1 font-mono tabular-nums font-semibold text-slate-900">{formatNaira(order.totalKobo)}</dd>
          </div>
        </dl>

        <div className="mt-6">
          <h2 className="text-sm font-semibold text-slate-900">Items Ordered</h2>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {order.items.map((item, idx) => (
              <li key={idx} className="py-2.5 flex justify-between gap-4">
                <span>
                  {item.quantity} × {item.name}
                  {item.variationLabel && <span className="text-slate-500"> ({item.variationLabel})</span>}
                </span>
                <span className="font-mono tabular-nums font-medium">{formatNaira(item.lineTotalKobo)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 p-4 rounded-lg bg-slate-50 text-xs text-slate-600">
          {order.fulfillmentType === 'pickup' ? (
            <>
              <span className="font-semibold text-slate-900">Pickup location:</span> {activeRestaurant.address}.{' '}
              {activeRestaurant.pickupInstructions}
            </>
          ) : (
            <>
              <span className="font-semibold text-slate-900">Delivery address:</span> {order.deliveryAddress}
            </>
          )}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to={`/track?token=${encodeURIComponent(order.trackingToken)}`}
            className="px-5 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90"
            style={{ backgroundColor: activeRestaurant.primaryColor }}
          >
            Track this order
          </Link>
          <Link
            to="/dashboard/orders"
            className="px-5 py-2.5 text-sm font-medium border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-50"
          >
            Open in Restaurant Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { usePlatform } from '../../contexts/PlatformContext';
import { formatNaira } from '../../utils/commerce';
import { OrderStatusText, PaymentStatusText } from '../../components/common/OrderStatusBadge';

export function OrderTrackingPage() {
  const { state, activeRestaurant } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();
  const [input, setInput] = useState(searchParams.get('token') || '');

  const query = (searchParams.get('token') || '').trim();
  const matchedOrder = useMemo(() => {
    if (!query) return null;
    return state.orders.find(
      (o) =>
        o.trackingToken === query ||
        (o.isDemo && o.orderNumber.toLowerCase() === query.toLowerCase())
    );
  }, [state.orders, query]);

  const demoOrders = state.orders.filter((o) => o.restaurantId === activeRestaurant.id).slice(0, 4);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(input.trim() ? { token: input.trim() } : {});
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display text-3xl font-bold text-slate-900">Track Your Order</h1>
      <p className="mt-1 text-sm text-slate-600">
        Enter your private tracking token (or demo order number) to inspect live order progress.
      </p>

      <form onSubmit={handleLookup} className="mt-6 flex gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <label htmlFor="tracking-input" className="sr-only">Tracking token</label>
          <input
            id="tracking-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. trk_demo_ptaste_sample_1001"
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 font-mono"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 whitespace-nowrap"
          style={{ backgroundColor: activeRestaurant.primaryColor }}
        >
          Track Order
        </button>
      </form>

      {query && !matchedOrder && (
        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
          No order matched <span className="font-mono font-medium text-slate-900">{query}</span>. Double-check your tracking token.
        </div>
      )}

      {matchedOrder && (
        <div className="mt-8 border border-slate-200 rounded-xl p-6 sm:p-8 bg-white">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <p className="text-xs font-medium text-slate-500">Order {matchedOrder.orderNumber}</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                <OrderStatusText status={matchedOrder.status} />
              </h2>
            </div>
            <div className="text-right text-sm">
              <p className="text-xs text-slate-500">Payment status</p>
              <p className="mt-0.5"><PaymentStatusText status={matchedOrder.paymentStatus} /></p>
              <p className="mt-1 font-mono tabular-nums font-semibold text-slate-900">{formatNaira(matchedOrder.totalKobo)}</p>
            </div>
          </div>

          <h3 className="mt-6 text-sm font-semibold text-slate-900">Order Timeline</h3>
          <ol className="mt-4 space-y-4">
            {matchedOrder.timeline.map((evt, idx) => (
              <li key={idx} className="flex gap-4 text-sm">
                <span className="text-xs font-mono tabular-nums text-slate-500 w-24 shrink-0 pt-0.5">
                  {new Date(evt.at).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <div>
                  <p className="font-medium text-slate-900 capitalize">{evt.status.replaceAll('_', ' ')}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{evt.note}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Updated by {evt.actor}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {demoOrders.length > 0 && (
        <div className="mt-10">
          <h2 className="text-sm font-semibold text-slate-900">Recent demo orders for {activeRestaurant.name}</h2>
          <div className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
            {demoOrders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => {
                  setInput(ord.trackingToken);
                  setSearchParams({ token: ord.trackingToken });
                }}
                className="w-full py-3 flex items-center justify-between text-left hover:bg-slate-50 px-2 transition-colors"
              >
                <div>
                  <span className="font-mono text-sm font-semibold text-slate-900">{ord.orderNumber}</span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span className="text-xs text-slate-600">{ord.customerName}</span>
                </div>
                <div className="text-xs flex items-center gap-3">
                  <OrderStatusText status={ord.status} />
                  <span className="font-mono tabular-nums text-slate-700">{formatNaira(ord.totalKobo)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

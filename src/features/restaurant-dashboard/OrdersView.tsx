import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../../contexts/PlatformContext';
import type { OrderStatus } from '../../types';
import { formatNaira } from '../../utils/commerce';
import { canCollectCash, formatRoleLabel } from '../../utils/permissions';
import { OrderStatusText, PaymentStatusText } from '../../components/common/OrderStatusBadge';

const FILTERS: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'New' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready_for_pickup', label: 'Ready' },
  { value: 'out_for_delivery', label: 'Out for delivery' },
  { value: 'completed', label: 'Completed' },
  { value: 'closed', label: 'Cancelled / Rejected' },
];

export function OrdersView() {
  const { activeRestaurant, activeRole, state, transitionOrderStatus, confirmCashCollection } = usePlatform();
  const [filter, setFilter] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const actorLabel = `Demo ${formatRoleLabel(activeRole)}`;

  const orders = useMemo(() => {
    return state.orders.filter((o) => {
      if (o.restaurantId !== activeRestaurant.id) return false;
      if (filter === 'all') return true;
      if (filter === 'closed') return o.status === 'cancelled' || o.status === 'rejected';
      return o.status === filter;
    });
  }, [state.orders, activeRestaurant.id, filter]);

  const selectedOrder =
    state.orders.find((o) => o.id === selectedOrderId && o.restaurantId === activeRestaurant.id) ??
    orders[0] ??
    null;

  const advanceOrder = (orderId: string, nextStatus: OrderStatus, reason?: string) => {
    transitionOrderStatus(orderId, nextStatus, actorLabel, reason);
    setRejectReason('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Orders</h1>
        <p className="text-sm text-slate-600">Accept, prepare, dispatch, complete orders, and confirm cash collection.</p>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {FILTERS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilter(tab.value)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              filter === tab.value ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
          No orders in this status bucket for {activeRestaurant.name}.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            {orders.map((ord) => {
              const active = selectedOrder?.id === ord.id;
              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setSelectedOrderId(ord.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    active ? 'border-slate-900 bg-white shadow-sm' : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-slate-900">{ord.orderNumber}</span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">{formatNaira(ord.totalKobo)}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{ord.customerName}</p>
                  <p className="mt-1 text-xs text-slate-500 flex items-center gap-2">
                    <span className="capitalize">{ord.fulfillmentType}</span>
                    <span aria-hidden="true">·</span>
                    <OrderStatusText status={ord.status} />
                    <span aria-hidden="true">·</span>
                    <PaymentStatusText status={ord.paymentStatus} />
                  </p>
                </button>
              );
            })}
          </div>

          {selectedOrder && (
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs text-slate-500 font-mono">{selectedOrder.trackingToken}</p>
                  <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                    Order {selectedOrder.orderNumber}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {selectedOrder.customerName} · {selectedOrder.customerPhone}
                  </p>
                </div>
                <div className="text-right text-sm">
                  <OrderStatusText status={selectedOrder.status} />
                  <p className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900">
                    {formatNaira(selectedOrder.totalKobo)}
                  </p>
                </div>
              </div>

              <div className="text-sm space-y-1">
                <p><span className="text-slate-500">Fulfillment:</span> <strong className="capitalize">{selectedOrder.fulfillmentType}</strong></p>
                {selectedOrder.deliveryAddress && (
                  <p><span className="text-slate-500">Address:</span> {selectedOrder.deliveryAddress}</p>
                )}
                {selectedOrder.instructions && (
                  <p><span className="text-slate-500">Notes:</span> {selectedOrder.instructions}</p>
                )}
                <p>
                  <span className="text-slate-500">Payment:</span>{' '}
                  <span className="capitalize">{selectedOrder.paymentMethod.replaceAll('_', ' ')}</span>
                  <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                  <PaymentStatusText status={selectedOrder.paymentStatus} />
                </p>
              </div>

              <ul className="divide-y divide-slate-100 border-y border-slate-200 text-sm">
                {selectedOrder.items.map((item, idx) => (
                  <li key={idx} className="py-2.5 flex justify-between gap-4">
                    <span>
                      {item.quantity} × {item.name}
                      {item.variationLabel && <span className="text-slate-500"> ({item.variationLabel})</span>}
                    </span>
                    <span className="font-mono tabular-nums">{formatNaira(item.lineTotalKobo)}</span>
                  </li>
                ))}
              </ul>

              {/* Action Controls */}
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {selectedOrder.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => advanceOrder(selectedOrder.id, 'accepted')}
                      className="px-4 py-2 text-xs font-semibold text-white rounded-lg"
                      style={{ backgroundColor: activeRestaurant.primaryColor }}
                    >
                      Accept Order
                    </button>
                  )}
                  {selectedOrder.status === 'accepted' && (
                    <button
                      type="button"
                      onClick={() => advanceOrder(selectedOrder.id, 'preparing')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
                    >
                      Start Preparing
                    </button>
                  )}
                  {selectedOrder.status === 'preparing' && selectedOrder.fulfillmentType === 'pickup' && (
                    <button
                      type="button"
                      onClick={() => advanceOrder(selectedOrder.id, 'ready_for_pickup')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800"
                    >
                      Mark Ready for Pickup
                    </button>
                  )}
                  {selectedOrder.status === 'preparing' && selectedOrder.fulfillmentType === 'delivery' && (
                    <button
                      type="button"
                      onClick={() => advanceOrder(selectedOrder.id, 'out_for_delivery')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800"
                    >
                      Mark Out for Delivery
                    </button>
                  )}
                  {(selectedOrder.status === 'ready_for_pickup' || selectedOrder.status === 'out_for_delivery') && (
                    <button
                      type="button"
                      onClick={() => advanceOrder(selectedOrder.id, 'completed')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800"
                    >
                      Mark Completed
                    </button>
                  )}
                  {canCollectCash(activeRole) &&
                    selectedOrder.paymentMethod !== 'online_flutterwave' &&
                    selectedOrder.paymentStatus !== 'collected' &&
                    selectedOrder.status !== 'cancelled' &&
                    selectedOrder.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => confirmCashCollection(selectedOrder.id, actorLabel)}
                        className="px-4 py-2 text-xs font-semibold border border-emerald-700 text-emerald-800 bg-emerald-50 rounded-lg hover:bg-emerald-100"
                      >
                        Confirm Cash Collected
                      </button>
                    )}
                </div>

                {(selectedOrder.status === 'pending' || selectedOrder.status === 'accepted') && (
                  <div className="flex gap-2 pt-2">
                    <label htmlFor="reject-reason" className="sr-only">Rejection reason</label>
                    <input
                      id="reject-reason"
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Optional rejection reason..."
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => advanceOrder(selectedOrder.id, 'rejected', rejectReason || 'Item unavailable')}
                      className="px-3.5 py-1.5 text-xs font-medium text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-900">Order Timeline</h3>
                  <Link
                    to={`/track?token=${encodeURIComponent(selectedOrder.trackingToken)}`}
                    className="text-xs text-slate-600 underline hover:text-slate-900"
                  >
                    Customer tracking view
                  </Link>
                </div>
                <ol className="mt-3 space-y-2 text-xs text-slate-600">
                  {selectedOrder.timeline.map((evt, idx) => (
                    <li key={idx} className="flex justify-between gap-4">
                      <span><strong className="text-slate-900 capitalize">{evt.status.replaceAll('_', ' ')}</strong> — {evt.note}</span>
                      <span className="font-mono tabular-nums text-slate-400 shrink-0">{evt.actor}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

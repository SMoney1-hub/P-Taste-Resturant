import React from 'react';
import type { OrderStatus, PaymentStatus } from '../../types';

const ORDER_LABELS: Record<OrderStatus, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'text-amber-700' },
  accepted: { label: 'Accepted', color: 'text-blue-700' },
  preparing: { label: 'Preparing', color: 'text-indigo-700' },
  ready_for_pickup: { label: 'Ready for pickup', color: 'text-teal-700' },
  out_for_delivery: { label: 'Out for delivery', color: 'text-sky-700' },
  completed: { label: 'Completed', color: 'text-emerald-700' },
  cancelled: { label: 'Cancelled', color: 'text-slate-600' },
  rejected: { label: 'Rejected', color: 'text-rose-700' },
};

const PAYMENT_LABELS: Record<PaymentStatus, { label: string; color: string }> = {
  pending: { label: 'Unpaid', color: 'text-amber-700' },
  paid: { label: 'Paid', color: 'text-emerald-700' },
  collected: { label: 'Cash collected', color: 'text-emerald-700' },
  failed: { label: 'Failed', color: 'text-rose-700' },
};

export function OrderStatusText({ status }: { status: OrderStatus }) {
  const cfg = ORDER_LABELS[status] ?? { label: status, color: 'text-slate-700' };
  return <span className={`font-medium whitespace-nowrap ${cfg.color}`}>{cfg.label}</span>;
}

export function PaymentStatusText({ status }: { status: PaymentStatus }) {
  const cfg = PAYMENT_LABELS[status] ?? { label: status, color: 'text-slate-700' };
  return <span className={`font-medium whitespace-nowrap ${cfg.color}`}>{cfg.label}</span>;
}

export function formatOrderStatus(status: OrderStatus): string {
  return ORDER_LABELS[status]?.label ?? status;
}

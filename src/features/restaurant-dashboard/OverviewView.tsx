import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { usePlatform } from '../../contexts/PlatformContext';
import { formatNaira, koboToNaira } from '../../utils/commerce';
import { OrderStatusText, PaymentStatusText } from '../../components/common/OrderStatusBadge';

export function OverviewView() {
  const { activeRestaurant, state } = usePlatform();

  const orders = useMemo(
    () => state.orders.filter((o) => o.restaurantId === activeRestaurant.id),
    [state.orders, activeRestaurant.id]
  );

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'rejected');
    const totalSalesKobo = validOrders.reduce((s, o) => s + o.totalKobo, 0);
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const completedCount = orders.filter((o) => o.status === 'completed').length;
    const avgOrderKobo = validOrders.length > 0 ? Math.round(totalSalesKobo / validOrders.length) : 0;

    const dishCounts = new Map<string, { name: string; qty: number; revenueKobo: number }>();
    for (const ord of validOrders) {
      for (const item of ord.items) {
        const cur = dishCounts.get(item.productId) ?? { name: item.name, qty: 0, revenueKobo: 0 };
        cur.qty += item.quantity;
        cur.revenueKobo += item.lineTotalKobo;
        dishCounts.set(item.productId, cur);
      }
    }
    const popular = [...dishCounts.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);

    const chartData = [
      { label: 'Pending', value: koboToNaira(orders.filter((o) => o.status === 'pending').reduce((s, o) => s + o.totalKobo, 0)) },
      { label: 'In Progress', value: koboToNaira(orders.filter((o) => ['accepted', 'preparing', 'ready_for_pickup', 'out_for_delivery'].includes(o.status)).reduce((s, o) => s + o.totalKobo, 0)) },
      { label: 'Completed', value: koboToNaira(orders.filter((o) => o.status === 'completed').reduce((s, o) => s + o.totalKobo, 0)) },
    ];

    return { totalSalesKobo, totalOrders: orders.length, pendingCount, completedCount, avgOrderKobo, popular, chartData };
  }, [orders]);

  if (orders.length === 0) {
    return (
      <div className="border border-dashed border-slate-300 rounded-xl bg-white p-12 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">No orders yet</h1>
        <p className="mt-2 text-sm text-slate-600">
          Place a test order from the customer storefront to see live revenue, average order value, and kitchen activity.
        </p>
        <Link
          to="/menu"
          className="mt-6 inline-block rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
          style={{ backgroundColor: activeRestaurant.primaryColor }}
        >
          Open Storefront Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Overview</h1>
          <p className="text-sm text-slate-600">Calculated strictly from actual {activeRestaurant.name} demo orders.</p>
        </div>
        <Link to="/dashboard/orders" className="text-sm font-medium text-slate-900 underline whitespace-nowrap">
          Manage order queue
        </Link>
      </div>

      {/* Flat KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {[
          { label: 'Order Volume', value: formatNaira(metrics.totalSalesKobo) },
          { label: 'Total Orders', value: String(metrics.totalOrders) },
          { label: 'Pending Orders', value: String(metrics.pendingCount) },
          { label: 'Completed Orders', value: String(metrics.completedCount) },
          { label: 'Average Order', value: formatNaira(metrics.avgOrderKobo) },
        ].map((kpi) => (
          <div key={kpi.label} className="p-5">
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-slate-900">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900">Order Value by Stage (NGN)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip formatter={(val: unknown) => `₦${Number(val || 0).toLocaleString('en-NG')}`} />
                <Bar dataKey="value" fill={activeRestaurant.primaryColor} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900">Popular Meals</h2>
          <ul className="mt-4 divide-y divide-slate-100 text-sm">
            {metrics.popular.map((dish) => (
              <li key={dish.name} className="py-3 flex items-center justify-between gap-3">
                <span className="text-slate-800 font-medium truncate">{dish.name}</span>
                <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                  {dish.qty} sold · {formatNaira(dish.revenueKobo)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Recent Orders</h2>
          <Link to="/dashboard/orders" className="text-xs font-medium text-slate-600 hover:text-slate-900">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Order</th>
                <th className="py-3 px-4 font-medium">Customer</th>
                <th className="py-3 px-4 font-medium">Fulfillment</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Payment</th>
                <th className="py-3 px-4 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.slice(0, 6).map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-medium text-slate-900">{ord.orderNumber}</td>
                  <td className="py-3 px-4 text-slate-700">{ord.customerName}</td>
                  <td className="py-3 px-4 capitalize text-slate-600">{ord.fulfillmentType}</td>
                  <td className="py-3 px-4"><OrderStatusText status={ord.status} /></td>
                  <td className="py-3 px-4"><PaymentStatusText status={ord.paymentStatus} /></td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right font-medium text-slate-900">{formatNaira(ord.totalKobo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

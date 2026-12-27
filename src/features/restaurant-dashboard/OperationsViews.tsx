import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { usePlatform } from '../../contexts/PlatformContext';
import { PLATFORM_CNAME_TARGET } from '../../config/constants';
import { domainRegisterSchema, staffInviteSchema } from '../../schemas';
import type { StaffRole } from '../../types';
import { formatNaira, nairaToKobo } from '../../utils/commerce';
import { canManageStaff, formatRoleLabel } from '../../utils/permissions';
import { buildDomainDnsInstructions } from '../../utils/tenant';
import { PaymentStatusText } from '../../components/common/OrderStatusBadge';

export function CustomersView() {
  const { activeRestaurant, state } = usePlatform();
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; email?: string; orders: number; totalKobo: number; lastAt: string }>();
    for (const o of state.orders.filter((x) => x.restaurantId === activeRestaurant.id)) {
      const key = o.customerPhone;
      const cur = map.get(key) ?? { name: o.customerName, phone: o.customerPhone, email: o.customerEmail, orders: 0, totalKobo: 0, lastAt: o.createdAt };
      cur.orders += 1;
      cur.totalKobo += o.totalKobo;
      if (o.createdAt > cur.lastAt) cur.lastAt = o.createdAt;
      map.set(key, cur);
    }
    return [...map.values()].sort((a, b) => b.totalKobo - a.totalKobo);
  }, [state.orders, activeRestaurant.id]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Customers</h1>
        <p className="text-sm text-slate-600">Customer history scoped strictly to {activeRestaurant.name}.</p>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        {customers.length === 0 ? (
          <p className="p-8 text-sm text-slate-500 text-center">No customer records yet.</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Customer</th>
                <th className="py-3 px-4 font-medium">Phone</th>
                <th className="py-3 px-4 font-medium text-right">Orders</th>
                <th className="py-3 px-4 font-medium text-right">Total Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.phone}>
                  <td className="py-3 px-4 font-medium text-slate-900">{c.name}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-600">{c.phone}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{c.orders}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">{formatNaira(c.totalKobo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function PaymentsView() {
  const { activeRestaurant, state } = usePlatform();
  const txns = state.transactions.filter((t) => t.restaurantId === activeRestaurant.id);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Payments</h1>
        <p className="text-sm text-slate-600">Transaction references, cash collections, and simulated demo payments.</p>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        {txns.length === 0 ? (
          <p className="p-8 text-sm text-slate-500 text-center">No transactions recorded yet.</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Reference</th>
                <th className="py-3 px-4 font-medium">Order</th>
                <th className="py-3 px-4 font-medium">Method</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {txns.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 px-4 font-mono text-xs text-slate-800">{t.txRef}</td>
                  <td className="py-3 px-4 font-mono font-medium">{t.orderNumber}</td>
                  <td className="py-3 px-4 capitalize text-slate-600">{t.method.replaceAll('_', ' ')}</td>
                  <td className="py-3 px-4">
                    <PaymentStatusText status={t.status === 'verified' ? 'paid' : t.status} />
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">{formatNaira(t.amountKobo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function DeliveryView() {
  const { activeRestaurant, state, saveDeliveryZone, deleteDeliveryZone } = usePlatform();
  const zones = state.deliveryZones.filter((z) => z.restaurantId === activeRestaurant.id);
  const [name, setName] = useState('');
  const [fee, setFee] = useState('800');
  const [minOrder, setMinOrder] = useState('2500');
  const [freeThreshold, setFreeThreshold] = useState('15000');
  const [eta, setEta] = useState('35');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    saveDeliveryZone({
      restaurantId: activeRestaurant.id,
      name: name.trim(),
      feeKobo: nairaToKobo(Number(fee)),
      minOrderKobo: nairaToKobo(Number(minOrder)),
      freeThresholdKobo: nairaToKobo(Number(freeThreshold)),
      etaMinutes: Number(eta) || 30,
      isActive: true,
    });
    setName('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Delivery Zones</h1>
        <p className="text-sm text-slate-600">Configure delivery fees, minimum orders, free thresholds, and estimated times.</p>
      </div>
      <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-700">Zone name</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Fee (NGN)</label>
          <input type="number" min="0" value={fee} onChange={(e) => setFee(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Min order (NGN)</label>
          <input type="number" min="0" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">ETA (min)</label>
          <input type="number" min="5" value={eta} onChange={(e) => setEta(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
        </div>
        <button type="submit" className="px-4 py-2 text-xs font-semibold text-white rounded-lg h-[38px]" style={{ backgroundColor: activeRestaurant.primaryColor }}>
          Add Zone
        </button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Zone</th>
              <th className="py-3 px-4 font-medium text-right">Fee</th>
              <th className="py-3 px-4 font-medium text-right">Min Order</th>
              <th className="py-3 px-4 font-medium text-right">Free Over</th>
              <th className="py-3 px-4 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {zones.map((z) => (
              <tr key={z.id}>
                <td className="py-3 px-4 font-medium text-slate-900">{z.name} <span className="text-xs text-slate-400">· {z.etaMinutes} min</span></td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">{formatNaira(z.feeKobo)}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">{formatNaira(z.minOrderKobo)}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">{z.freeThresholdKobo > 0 ? formatNaira(z.freeThresholdKobo) : '—'}</td>
                <td className="py-3 px-4 text-right">
                  <button type="button" onClick={() => deleteDeliveryZone(z.id)} className="text-xs font-medium text-rose-600 hover:underline">Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PromotionsView() {
  const { activeRestaurant, state, savePromotion, togglePromotion } = usePlatform();
  const promos = state.promotions.filter((p) => p.restaurantId === activeRestaurant.id);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('10');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    savePromotion({
      restaurantId: activeRestaurant.id,
      code: code.trim().toUpperCase(),
      title: title.trim(),
      discountType: 'percentage',
      discountValue: Math.min(100, Math.max(1, Number(value))),
      minOrderKobo: 300000,
      isActive: true,
    });
    setCode('');
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Promotions</h1>
        <p className="text-sm text-slate-600">Manage discount codes accepted during guest checkout.</p>
      </div>
      <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row gap-3">
        <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code (e.g. WELCOME10)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase" />
        <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Description" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input type="number" min="1" max="100" value={value} onChange={(e) => setValue(e.target.value)} className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" aria-label="Discount percentage" />
        <button type="submit" className="px-4 py-2 text-xs font-semibold text-white rounded-lg" style={{ backgroundColor: activeRestaurant.primaryColor }}>Create</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {promos.map((p) => (
          <div key={p.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-sm font-semibold text-slate-900">{p.code}</p>
              <p className="text-xs text-slate-600">{p.title}</p>
            </div>
            <button type="button" onClick={() => togglePromotion(p.id)} className="text-xs font-medium underline text-slate-800">
              {p.isActive ? 'Active (Pause)' : 'Paused (Enable)'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReviewsView() {
  const { activeRestaurant, state, toggleReviewPublished } = usePlatform();
  const reviews = state.reviews.filter((r) => r.restaurantId === activeRestaurant.id);
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-slate-900">Reviews</h1>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {reviews.length === 0 ? (
          <p className="p-8 text-sm text-slate-500 text-center">No customer reviews yet.</p>
        ) : (
          reviews.map((rev) => (
            <div key={rev.id} className="p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">{rev.customerName} · {rev.rating}/5</p>
                <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
              </div>
              <button type="button" onClick={() => toggleReviewPublished(rev.id)} className="text-xs font-medium underline shrink-0">
                {rev.isPublished ? 'Published (Hide)' : 'Hidden (Publish)'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AnalyticsView() {
  const { activeRestaurant, state } = usePlatform();
  const orders = state.orders.filter((o) => o.restaurantId === activeRestaurant.id && o.status !== 'cancelled' && o.status !== 'rejected');

  const fulfillmentData = [
    { name: 'Delivery', value: orders.filter((o) => o.fulfillmentType === 'delivery').length },
    { name: 'Pickup', value: orders.filter((o) => o.fulfillmentType === 'pickup').length },
  ];
  const paymentData = [
    { name: 'Cash', value: orders.filter((o) => o.paymentMethod !== 'online_flutterwave').length },
    { name: 'Online', value: orders.filter((o) => o.paymentMethod === 'online_flutterwave').length },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-600">Breakdowns computed directly from authorized {activeRestaurant.name} order records.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900">Pickup vs Delivery Orders</h2>
          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={fulfillmentData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} label>
                  <Cell fill={activeRestaurant.primaryColor} />
                  <Cell fill="#0f172a" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900">Payment Method Split</h2>
          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StaffView() {
  const { activeRestaurant, activeRole, state, inviteStaff, updateStaffRole, removeStaff } = usePlatform();
  const members = state.staff.filter((m) => m.restaurantId === activeRestaurant.id);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffRole>('order_manager');
  const [error, setError] = useState<string | null>(null);

  if (!canManageStaff(activeRole)) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        <h1 className="font-display text-xl font-bold text-slate-900">Access Restricted</h1>
        <p className="mt-2 text-sm text-slate-600">Only restaurant Owners can manage staff permissions.</p>
      </div>
    );
  }

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = staffInviteSchema.safeParse({ fullName, email, role });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check staff details.');
      return;
    }
    setError(null);
    inviteStaff({ restaurantId: activeRestaurant.id, ...parsed.data });
    setFullName('');
    setEmail('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Staff & Roles</h1>
        <p className="text-sm text-slate-600">Invite staff and assign role-based permissions per restaurant.</p>
      </div>
      <form onSubmit={handleInvite} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-700">Full name</label>
          <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value as StaffRole)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
            {(['manager', 'order_manager', 'menu_manager', 'owner'] as StaffRole[]).map((r) => (
              <option key={r} value={r}>{formatRoleLabel(r)}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="px-4 py-2 text-xs font-semibold text-white rounded-lg h-[38px]" style={{ backgroundColor: activeRestaurant.primaryColor }}>
          Invite Staff
        </button>
      </form>
      {error && <p className="text-xs text-rose-600">{error}</p>}

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Name</th>
              <th className="py-3 px-4 font-medium">Email</th>
              <th className="py-3 px-4 font-medium">Role</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {members.map((m) => (
              <tr key={m.uid}>
                <td className="py-3 px-4 font-medium text-slate-900">{m.fullName}</td>
                <td className="py-3 px-4 text-slate-600">{m.email}</td>
                <td className="py-3 px-4">
                  <select value={m.role} onChange={(e) => updateStaffRole(m.uid, e.target.value as StaffRole)} className="border border-slate-300 rounded px-2 py-1 text-xs bg-white">
                    {(['owner', 'manager', 'order_manager', 'menu_manager'] as StaffRole[]).map((r) => (
                      <option key={r} value={r}>{formatRoleLabel(r)}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4 capitalize text-xs text-slate-600">{m.status}</td>
                <td className="py-3 px-4 text-right">
                  <button type="button" onClick={() => removeStaff(m.uid)} className="text-xs text-rose-600 hover:underline">Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SettingsView() {
  const { activeRestaurant, state, updateRestaurantSettings, registerDomain, updateDomainStatus, syncRestaurantToFirestore } = usePlatform();
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [hostname, setHostname] = useState('');
  const [domainFeedback, setDomainFeedback] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const domains = state.domains.filter((d) => d.restaurantId === activeRestaurant.id);

  const handleAddDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = domainRegisterSchema.safeParse({ hostname, type: 'custom' });
    if (!parsed.success) {
      setDomainFeedback(parsed.error.issues[0]?.message || 'Enter a valid domain.');
      return;
    }
    registerDomain({ restaurantId: activeRestaurant.id, hostname: parsed.data.hostname, type: 'custom' });
    setHostname('');
    setDomainFeedback('Domain added as pending verification. Add the DNS TXT record below.');
  };

  const handleVerifyDns = async (domainId: string, host: string, token: string) => {
    setDomainFeedback('Checking live DNS records...');
    try {
      const resp = await fetch('/api/domains/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostname: host, verificationToken: token }),
      });
      const data = (await resp.json()) as { verified?: boolean; status?: 'verified' | 'pending_verification'; message?: string };
      if (data.verified) {
        updateDomainStatus(domainId, 'verified', data.message);
      } else {
        updateDomainStatus(domainId, 'pending_verification', data.message);
      }
      setDomainFeedback(data.message || 'Verification check completed.');
    } catch {
      setDomainFeedback('Unable to reach DNS verification endpoint.');
    }
  };

  const handleCloudSync = async () => {
    setSyncMessage('Syncing restaurant profile to Firestore...');
    try {
      await syncRestaurantToFirestore(activeRestaurant.id);
      setSyncMessage('Restaurant profile saved to Firestore successfully.');
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Unable to sync to Firestore.');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-sm text-slate-600">Profile, branding, fulfillment, payments, and domain mapping.</p>
        </div>
        {user && (
          <button
            type="button"
            onClick={() => void handleCloudSync()}
            className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            Sync Profile to Firestore
          </button>
        )}
      </div>
      {syncMessage && <p className="text-xs font-medium text-slate-700">{syncMessage}</p>}

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">Business Profile & Branding</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700">Restaurant Name</label>
            <input type="text" value={activeRestaurant.name} onChange={(e) => updateRestaurantSettings(activeRestaurant.id, { name: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Primary Brand Color</label>
            <div className="mt-1 flex gap-2">
              <input type="color" value={activeRestaurant.primaryColor} onChange={(e) => updateRestaurantSettings(activeRestaurant.id, { primaryColor: e.target.value })} className="h-9 w-12 rounded border border-slate-300" />
              <input type="text" value={activeRestaurant.primaryColor} onChange={(e) => updateRestaurantSettings(activeRestaurant.id, { primaryColor: e.target.value })} className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Phone</label>
            <input type="text" value={activeRestaurant.phone} onChange={(e) => updateRestaurantSettings(activeRestaurant.id, { phone: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Address</label>
            <input type="text" value={activeRestaurant.address} onChange={(e) => updateRestaurantSettings(activeRestaurant.id, { address: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Opening Hours Note</label>
          <input type="text" value={activeRestaurant.openingHoursNote} onChange={(e) => updateRestaurantSettings(activeRestaurant.id, { openingHoursNote: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div className="flex flex-wrap gap-6 text-xs text-slate-700 pt-2">
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={activeRestaurant.deliveryEnabled} onChange={(e) => updateRestaurantSettings(activeRestaurant.id, { deliveryEnabled: e.target.checked })} /> Delivery enabled</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={activeRestaurant.pickupEnabled} onChange={(e) => updateRestaurantSettings(activeRestaurant.id, { pickupEnabled: e.target.checked })} /> Pickup enabled</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={activeRestaurant.flutterwaveEnabled} onChange={(e) => updateRestaurantSettings(activeRestaurant.id, { flutterwaveEnabled: e.target.checked })} /> Online payments (Flutterwave)</label>
        </div>
        <button type="button" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }} className="px-4 py-2 text-xs font-semibold text-white rounded-lg" style={{ backgroundColor: activeRestaurant.primaryColor }}>
          Save Settings
        </button>
        {saved && <span className="ml-3 text-xs text-emerald-700 font-medium">Saved.</span>}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">Domains & DNS Verification</h2>
        <p className="text-xs text-slate-600">
          Custom domains remain pending until DNS TXT ownership records verify and hosting SSL is configured.
        </p>
        <form onSubmit={handleAddDomain} className="flex gap-2">
          <input type="text" value={hostname} onChange={(e) => setHostname(e.target.value)} placeholder="www.yourrestaurant.com" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg whitespace-nowrap">Register Domain</button>
        </form>
        {domainFeedback && <p className="text-xs font-medium text-slate-700">{domainFeedback}</p>}

        <div className="divide-y divide-slate-100 border-t border-slate-200">
          {domains.map((dom) => {
            const dnsInfo = buildDomainDnsInstructions(dom.hostname, dom.verificationToken, PLATFORM_CNAME_TARGET);
            return (
              <div key={dom.id} className="py-4 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-sm font-semibold text-slate-900">{dom.hostname}</span>
                    <span className="mx-2 text-slate-300">·</span>
                    <span className="capitalize text-slate-600">{dom.status.replaceAll('_', ' ')}</span>
                    {dom.isPrimary && <span className="ml-2 text-emerald-700 font-medium">Primary</span>}
                  </div>
                  {dom.type === 'custom' && dom.status !== 'active' && (
                    <button
                      type="button"
                      onClick={() => void handleVerifyDns(dom.id, dom.hostname, dom.verificationToken)}
                      className="px-3 py-1 border border-slate-300 rounded font-medium text-slate-800 hover:bg-slate-50"
                    >
                      Verify DNS TXT
                    </button>
                  )}
                </div>
                {dom.type === 'custom' && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 font-mono text-[11px] text-slate-700 space-y-1">
                    <p>TXT · Host: {dnsInfo.ownershipRecord.host} · Value: {dnsInfo.ownershipRecord.value}</p>
                    <p>{dnsInfo.routingRecord.type} · Host: {dnsInfo.routingRecord.host} · Target: {dnsInfo.routingRecord.value}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { usePlatform } from '../../contexts/PlatformContext';
import type { Plan, RestaurantStatus, SubscriptionStatus, SupportTicket } from '../../types';
import { formatNaira, nairaToKobo } from '../../utils/commerce';
import { PaymentStatusText } from '../../components/common/OrderStatusBadge';

export function AdminOverviewView() {
  const { state } = usePlatform();
  const activeCount = state.restaurants.filter((r) => r.status === 'active').length;
  const suspendedCount = state.restaurants.filter((r) => r.status === 'suspended').length;
  const totalVolumeKobo = state.orders
    .filter((o) => o.status !== 'cancelled' && o.status !== 'rejected')
    .reduce((s, o) => s + o.totalKobo, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Platform Overview</h1>
          <p className="text-sm text-slate-600">Aggregated across all independent CoreStack Restaurant tenants in demo mode.</p>
        </div>
        <Link to="/onboarding" className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap">
          Register New Restaurant
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {[
          { label: 'Restaurants', value: String(state.restaurants.length) },
          { label: 'Active', value: String(activeCount) },
          { label: 'Suspended', value: String(suspendedCount) },
          { label: 'Platform Orders', value: String(state.orders.length) },
          { label: 'Order Volume', value: formatNaira(totalVolumeKobo) },
        ].map((kpi) => (
          <div key={kpi.label} className="p-5">
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-slate-900">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Registered Restaurants</h2>
          <Link to="/admin/restaurants" className="text-xs font-medium text-slate-600 hover:underline">Manage all</Link>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Restaurant</th>
              <th className="py-3 px-4 font-medium">Slug</th>
              <th className="py-3 px-4 font-medium">City</th>
              <th className="py-3 px-4 font-medium">Plan</th>
              <th className="py-3 px-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.restaurants.map((r) => (
              <tr key={r.id}>
                <td className="py-3 px-4 font-medium text-slate-900">{r.name}</td>
                <td className="py-3 px-4 font-mono text-xs text-slate-600">{r.slug}</td>
                <td className="py-3 px-4 text-slate-600">{r.city}</td>
                <td className="py-3 px-4 text-slate-600">{state.plans.find((p) => p.id === r.planId)?.name ?? r.planId}</td>
                <td className="py-3 px-4 capitalize font-medium text-slate-800">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminRestaurantsView() {
  const { state, setRestaurantStatus, setActiveTenantSlug } = usePlatform();
  const { user } = useAuth();
  const navigate = useNavigate();
  const actor = user?.email || 'demo-admin@corestackrestaurant.com';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Restaurants</h1>
          <p className="text-sm text-slate-600">Activate, suspend, deactivate, or inspect any tenant storefront.</p>
        </div>
        <Link to="/onboarding" className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg">
          + Onboard Restaurant
        </Link>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Restaurant</th>
              <th className="py-3 px-4 font-medium">Domain</th>
              <th className="py-3 px-4 font-medium">Orders</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.restaurants.map((r) => {
              const primaryDomain = state.domains.find((d) => d.restaurantId === r.id && d.isPrimary);
              const orderCount = state.orders.filter((o) => o.restaurantId === r.id).length;
              return (
                <tr key={r.id}>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{r.name}</p>
                    <p className="text-xs text-slate-500">{r.address}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">
                    {primaryDomain ? primaryDomain.hostname : `${r.slug}.corestackrestaurant.com`}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums">{orderCount}</td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Status for ${r.name}`}
                      value={r.status}
                      onChange={(e) => setRestaurantStatus(r.id, e.target.value as RestaurantStatus, actor)}
                      className="rounded border border-slate-300 px-2 py-1 text-xs bg-white capitalize"
                    >
                      {(['draft', 'pending', 'active', 'suspended', 'deactivated'] as RestaurantStatus[]).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-3 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTenantSlug(r.slug);
                        navigate('/');
                      }}
                      className="font-medium text-slate-900 hover:underline"
                    >
                      Storefront
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTenantSlug(r.slug);
                        navigate('/dashboard');
                      }}
                      className="font-medium text-slate-700 hover:underline"
                    >
                      Dashboard
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSubscriptionsView() {
  const { state, updateSubscription } = usePlatform();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Subscriptions</h1>
        <p className="text-sm text-slate-600">Subscription records and manual assignments. Automated recurring billing is not yet configured.</p>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Restaurant</th>
              <th className="py-3 px-4 font-medium">Plan</th>
              <th className="py-3 px-4 font-medium">Cycle</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.subscriptions.map((sub) => {
              const rest = state.restaurants.find((r) => r.id === sub.restaurantId);
              return (
                <tr key={sub.id}>
                  <td className="py-3 px-4 font-medium text-slate-900">{rest?.name ?? sub.restaurantId}</td>
                  <td className="py-3 px-4">
                    <select value={sub.planId} onChange={(e) => updateSubscription(sub.restaurantId, e.target.value, sub.status, sub.billingCycle)} className="border border-slate-300 rounded px-2 py-1 text-xs bg-white">
                      {state.plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <select value={sub.billingCycle} onChange={(e) => updateSubscription(sub.restaurantId, sub.planId, sub.status, e.target.value as 'monthly' | 'annual')} className="border border-slate-300 rounded px-2 py-1 text-xs bg-white">
                      <option value="monthly">Monthly</option>
                      <option value="annual">Annual</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <select value={sub.status} onChange={(e) => updateSubscription(sub.restaurantId, sub.planId, e.target.value as SubscriptionStatus, sub.billingCycle)} className="border border-slate-300 rounded px-2 py-1 text-xs bg-white capitalize">
                      {(['trial', 'active', 'past_due', 'cancelled'] as SubscriptionStatus[]).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">{formatNaira(sub.priceKobo)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminPaymentsView() {
  const { state } = usePlatform();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-slate-900">Platform Payment Ledger</h1>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Reference</th>
              <th className="py-3 px-4 font-medium">Restaurant</th>
              <th className="py-3 px-4 font-medium">Method</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.transactions.map((t) => (
              <tr key={t.id}>
                <td className="py-3 px-4 font-mono text-xs">{t.txRef}</td>
                <td className="py-3 px-4 text-slate-700">{t.restaurantId}</td>
                <td className="py-3 px-4 capitalize text-slate-600">{t.method.replaceAll('_', ' ')}</td>
                <td className="py-3 px-4"><PaymentStatusText status={t.status === 'verified' ? 'paid' : t.status} /></td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">{formatNaira(t.amountKobo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminDomainsView() {
  const { state, updateDomainStatus, setPrimaryDomain, removeDomain } = usePlatform();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Domain Mappings</h1>
        <p className="text-sm text-slate-600">Only verified domains should be activated for wildcard subdomain or custom domain routing.</p>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Hostname</th>
              <th className="py-3 px-4 font-medium">Restaurant</th>
              <th className="py-3 px-4 font-medium">Type</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.domains.map((d) => (
              <tr key={d.id}>
                <td className="py-3 px-4 font-mono text-xs font-medium text-slate-900">
                  {d.hostname} {d.isPrimary && <span className="ml-1 text-emerald-700">(Primary)</span>}
                </td>
                <td className="py-3 px-4 text-slate-600">{d.restaurantId}</td>
                <td className="py-3 px-4 capitalize text-slate-600">{d.type}</td>
                <td className="py-3 px-4 capitalize text-xs text-slate-700">{d.status.replaceAll('_', ' ')}</td>
                <td className="py-3 px-4 text-right space-x-3 text-xs whitespace-nowrap">
                  {d.status === 'verified' && (
                    <button type="button" onClick={() => updateDomainStatus(d.id, 'active', 'Activated by admin')} className="text-emerald-700 hover:underline">Activate</button>
                  )}
                  {d.status === 'active' && !d.isPrimary && (
                    <button type="button" onClick={() => setPrimaryDomain(d.id)} className="text-slate-800 hover:underline">Make Primary</button>
                  )}
                  <button type="button" onClick={() => removeDomain(d.id)} className="text-rose-600 hover:underline">Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminPlansView() {
  const { state, updatePlan } = usePlatform();
  const [editing, setEditing] = useState<Plan | null>(null);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-slate-900">Subscription Plans</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {state.plans.map((plan) => (
          <div key={plan.id} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
            <h2 className="font-display text-lg font-bold text-slate-900">{plan.name}</h2>
            <p className="text-xs text-slate-500 mt-1">{plan.audience}</p>
            <p className="mt-4 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {formatNaira(plan.monthlyPriceKobo)}<span className="text-xs font-sans font-normal text-slate-500"> / mo</span>
            </p>
            <p className="text-xs font-mono text-slate-500">{formatNaira(plan.annualPriceKobo)} / year</p>
            <p className="mt-4 text-sm text-slate-600 flex-1">{plan.description}</p>
            <dl className="mt-4 pt-4 border-t border-slate-100 text-xs space-y-1 text-slate-600">
              <div className="flex justify-between"><dt>Max staff</dt><dd className="font-mono">{plan.maxStaff}</dd></div>
              <div className="flex justify-between"><dt>Custom domain</dt><dd>{plan.customDomainEnabled ? 'Included' : 'No'}</dd></div>
              <div className="flex justify-between"><dt>Promotions</dt><dd>{plan.promotionsEnabled ? 'Included' : 'No'}</dd></div>
              <div className="flex justify-between"><dt>Analytics</dt><dd className="capitalize">{plan.analyticsLevel}</dd></div>
            </dl>
            <button type="button" onClick={() => setEditing(plan)} className="mt-5 w-full py-2 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50">
              Configure Plan
            </button>
          </div>
        ))}
      </div>

      {editing && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-xl space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Edit {editing.name}</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-slate-700">Monthly Price (NGN)</label>
              <input type="number" value={editing.monthlyPriceKobo / 100} onChange={(e) => setEditing({ ...editing, monthlyPriceKobo: nairaToKobo(Number(e.target.value)) })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Max Staff</label>
              <input type="number" value={editing.maxStaff} onChange={(e) => setEditing({ ...editing, maxStaff: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => { updatePlan(editing); setEditing(null); }} className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg">Save Plan</button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs border border-slate-300 rounded-lg">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminUsersView() {
  const { state } = usePlatform();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-slate-900">Platform Users & Staff</h1>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Name</th>
              <th className="py-3 px-4 font-medium">Email</th>
              <th className="py-3 px-4 font-medium">Restaurant</th>
              <th className="py-3 px-4 font-medium">Role</th>
              <th className="py-3 px-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.staff.map((m) => (
              <tr key={m.uid}>
                <td className="py-3 px-4 font-medium text-slate-900">{m.fullName}</td>
                <td className="py-3 px-4 text-slate-600">{m.email}</td>
                <td className="py-3 px-4 text-slate-600">{m.restaurantId}</td>
                <td className="py-3 px-4 capitalize text-slate-700">{m.role.replace('_', ' ')}</td>
                <td className="py-3 px-4 capitalize text-xs text-slate-600">{m.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSupportView() {
  const { state, updateSupportTicketStatus } = usePlatform();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-slate-900">Support Inbox</h1>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {state.supportTickets.map((t) => (
          <div key={t.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">{t.restaurantId} · {t.createdByName}</p>
              <h2 className="mt-0.5 text-sm font-semibold text-slate-900">{t.subject}</h2>
              <p className="mt-1 text-sm text-slate-600">{t.message}</p>
            </div>
            <select
              aria-label={`Ticket status for ${t.subject}`}
              value={t.status}
              onChange={(e) => updateSupportTicketStatus(t.id, e.target.value as SupportTicket['status'])}
              className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white capitalize shrink-0"
            >
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminAuditLogsView() {
  const { state } = usePlatform();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Activity Logs</h1>
        <p className="text-sm text-slate-600">Immutable record of administrative actions and tenant status changes.</p>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Action</th>
              <th className="py-3 px-4 font-medium">Target</th>
              <th className="py-3 px-4 font-medium">Actor</th>
              <th className="py-3 px-4 font-medium">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.auditLogs.map((log) => (
              <tr key={log.id}>
                <td className="py-3 px-4 font-mono text-xs font-medium text-slate-900">{log.action}</td>
                <td className="py-3 px-4 font-mono text-xs text-slate-600">{log.targetType}:{log.targetId}</td>
                <td className="py-3 px-4 text-xs text-slate-600">{log.actorEmail}</td>
                <td className="py-3 px-4 text-slate-700">{log.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSettingsView() {
  const { state } = usePlatform();
  const [health, setHealth] = useState<{ flutterwaveConfigured?: boolean; emailProviderConfigured?: boolean } | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setHealth(d))
      .catch(() => setHealth(null));
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-2xl font-bold text-slate-900">Platform Settings</h1>
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-500">Product Name</p>
            <p className="font-semibold text-slate-900">{state.platformSettings.platformName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Company</p>
            <p className="font-semibold text-slate-900">{state.platformSettings.companyName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Base Subdomain</p>
            <p className="font-mono text-slate-900">{state.platformSettings.baseDomain}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Default Currency</p>
            <p className="font-mono text-slate-900">{state.platformSettings.defaultCurrency}</p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 text-sm">
        <h2 className="text-sm font-semibold text-slate-900">External Server Configuration</h2>
        <p className="text-xs text-slate-600">
          Flutterwave Live Payments:{' '}
          <strong>{health?.flutterwaveConfigured ? 'Configured on server' : 'Not configured (set FLUTTERWAVE_SECRET_KEY & FLUTTERWAVE_WEBHOOK_HASH)'}</strong>
        </p>
        <p className="text-xs text-slate-600">
          Email Provider (Resend):{' '}
          <strong>{health?.emailProviderConfigured ? 'Configured on server' : 'Not configured (set RESEND_API_KEY)'}</strong>
        </p>
      </div>
    </div>
  );
}

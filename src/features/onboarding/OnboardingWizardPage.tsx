import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { usePlatform } from '../../contexts/PlatformContext';
import { PLATFORM_BASE_DOMAIN } from '../../config/constants';
import { restaurantOnboardingSchema } from '../../schemas';
import { formatNaira } from '../../utils/commerce';

const STEPS = ['Business Info', 'Branding & Contact', 'Plan & Preview'];

export function OnboardingWizardPage() {
  const { state, registerRestaurant, setActiveTenantSlug } = usePlatform();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#b91c1c');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Ekiti');
  const [openingHoursNote, setOpeningHoursNote] = useState('');
  const [planId, setPlanId] = useState(state.plans[0]?.id ?? 'plan-starter');
  const [activateImmediately, setActivateImmediately] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slug) {
      setSlug(
        value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 32)
      );
    }
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = restaurantOnboardingSchema.safeParse({
      name,
      slug,
      tagline,
      description,
      phone,
      email,
      address,
      city,
      state: stateName,
      primaryColor,
      planId,
      openingHoursNote,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check all required onboarding fields.');
      return;
    }

    if (state.restaurants.some((r) => r.slug === parsed.data.slug)) {
      setError('A restaurant with this subdomain slug already exists.');
      return;
    }

    const created = registerRestaurant({ ...parsed.data, activateImmediately });
    setActiveTenantSlug(created.slug);
    navigate(activateImmediately ? '/dashboard' : '/admin/restaurants');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <Link to="/admin/restaurants" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Super Admin
        </Link>

        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <p className="text-xs font-medium text-slate-500">Restaurant Onboarding</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">Register a New Restaurant</h1>
          <p className="mt-1 text-sm text-slate-600">
            New restaurants start in pending status by default so incomplete storefronts remain private.
          </p>

          <div className="mt-6 flex items-center gap-2 border-b border-slate-200 pb-4 overflow-x-auto">
            {STEPS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(idx)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
                  step === idx ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {idx + 1}. {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleComplete} className="mt-6 space-y-5">
            {step === 0 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Restaurant name *</label>
                    <input type="text" required value={name} onChange={(e) => handleNameChange(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="e.g. Taste Hub Lagos" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Subdomain slug *</label>
                    <input type="text" required value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" placeholder="tastehub" />
                    <p className="mt-1 text-[11px] text-slate-500 font-mono">{slug || 'slug'}.{PLATFORM_BASE_DOMAIN}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Tagline</label>
                  <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Fresh local meals delivered fast." />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Description</label>
                  <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Brand primary color *</label>
                    <div className="mt-1 flex gap-2">
                      <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-9 w-12 rounded border border-slate-300" />
                      <input type="text" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Phone *</label>
                    <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Business email *</label>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Street address *</label>
                  <input type="text" required value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">City *</label>
                    <input type="text" required value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">State *</label>
                    <input type="text" required value={stateName} onChange={(e) => setStateName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Opening hours note</label>
                  <input type="text" value={openingHoursNote} onChange={(e) => setOpeningHoursNote(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Optional verified schedule" />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {state.plans.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPlanId(p.id)}
                      className={`p-4 rounded-xl border text-left ${planId === p.id ? 'border-slate-900 bg-slate-50' : 'border-slate-200'}`}
                    >
                      <p className="font-semibold text-sm text-slate-900">{p.name}</p>
                      <p className="mt-1 font-mono text-xs text-slate-600">{formatNaira(p.monthlyPriceKobo)} / mo</p>
                    </button>
                  ))}
                </div>
                <div className="rounded-xl border border-slate-200 p-4 bg-slate-50 text-sm space-y-1">
                  <p className="flex items-center gap-2 font-semibold text-slate-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    Preview Summary
                  </p>
                  <p className="text-slate-700">{name || 'Untitled Restaurant'} · <span className="font-mono text-xs">{slug || 'slug'}.{PLATFORM_BASE_DOMAIN}</span></p>
                  <p className="text-xs text-slate-500">{address || 'Address pending'} · {phone || 'Phone pending'}</p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={activateImmediately} onChange={(e) => setActivateImmediately(e.target.checked)} />
                  Activate storefront immediately (otherwise saved as pending review)
                </label>
              </>
            )}

            {error && <p role="alert" className="text-xs text-rose-600 font-medium">{error}</p>}

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <button type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="px-4 py-2 text-xs font-medium border border-slate-300 rounded-lg disabled:opacity-40">
                Previous
              </button>
              {step < STEPS.length - 1 ? (
                <button type="button" onClick={() => setStep((s) => s + 1)} className="px-5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg">
                  Continue
                </button>
              ) : (
                <button type="submit" className="px-5 py-2 text-xs font-semibold text-white rounded-lg" style={{ backgroundColor: primaryColor }}>
                  Create Restaurant Workspace
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

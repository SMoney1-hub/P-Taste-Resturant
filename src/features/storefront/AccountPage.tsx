import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  CreditCard,
  Crown,
  Headphones,
  Info,
  LayoutDashboard,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePlatform } from '../../contexts/PlatformContext';

type PanelMode = 'none' | 'edit' | 'addresses' | 'payments' | 'notifications';

export function AccountPage() {
  const { user, signInWithGoogle, logout, authError } = useAuth();
  const {
    activeRestaurant,
    guestProfile,
    updateGuestProfile,
    savedAddresses,
    addSavedAddress,
    deleteSavedAddress,
    setDefaultAddress,
    notificationPrefs,
    updateNotificationPrefs,
    addReview,
  } = usePlatform();
  const navigate = useNavigate();

  const [panel, setPanel] = useState<PanelMode>('none');
  const [editName, setEditName] = useState(guestProfile.fullName);
  const [editEmail, setEditEmail] = useState(guestProfile.email);
  const [editPhone, setEditPhone] = useState(guestProfile.phone);

  const [newLabel, setNewLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newLandmark, setNewLandmark] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSaved, setReviewSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const displayName = user?.displayName || guestProfile.fullName;
  const displayEmail = user?.email || guestProfile.email;

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    updateGuestProfile({
      fullName: editName.trim(),
      email: editEmail.trim(),
      phone: editPhone.trim(),
    });
    setPanel('none');
    flashToast('Profile updated.');
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newAddress.trim()) return;
    addSavedAddress({
      label: newLabel.trim(),
      address: newAddress.trim(),
      landmark: newLandmark.trim() || undefined,
    });
    setNewLabel('');
    setNewAddress('');
    setNewLandmark('');
    flashToast('Saved delivery address added.');
  };

  const handleSignOut = async () => {
    if (user) {
      await logout();
      flashToast('Signed out.');
    } else {
      flashToast('You are browsing in guest mode.');
    }
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addReview({
      restaurantId: activeRestaurant.id,
      customerId: user?.uid || 'guest-customer',
      customerName: displayName || 'P-Taste Customer',
      rating,
      comment: comment.trim(),
    });
    setComment('');
    setReviewSaved(true);
    window.setTimeout(() => setReviewSaved(false), 3000);
  };

  const menuRows = [
    {
      icon: ShoppingBag,
      title: 'My Orders',
      subtitle: 'View your order history',
      onClick: () => navigate('/orders'),
    },
    {
      icon: MapPin,
      title: 'Saved Addresses',
      subtitle: `${savedAddresses.length} delivery address${savedAddresses.length === 1 ? '' : 'es'}`,
      onClick: () => setPanel(panel === 'addresses' ? 'none' : 'addresses'),
    },
    {
      icon: CreditCard,
      title: 'Payment Methods',
      subtitle: 'Manage your payment options',
      onClick: () => setPanel(panel === 'payments' ? 'none' : 'payments'),
    },
    {
      icon: Bell,
      title: 'Notifications',
      subtitle: 'Control your notifications',
      onClick: () => setPanel(panel === 'notifications' ? 'none' : 'notifications'),
    },
    {
      icon: Headphones,
      title: 'Help & Support',
      subtitle: 'Get help or contact us',
      onClick: () => navigate('/contact'),
    },
    {
      icon: Info,
      title: 'About P-Taste',
      subtitle: 'Learn more about us',
      onClick: () => navigate('/about'),
    },
    {
      icon: LayoutDashboard,
      title: 'Restaurant Dashboard',
      subtitle: 'Manage orders, menu & settings',
      onClick: () => navigate('/dashboard'),
    },
    {
      icon: ShieldCheck,
      title: 'CoreStack Admin',
      subtitle: 'Platform admin & settings',
      onClick: () => navigate('/admin'),
    },
    {
      icon: LogOut,
      title: user ? 'Log Out' : 'Guest Session',
      subtitle: user ? 'Sign out from your account' : 'Optional sign-in below',
      onClick: () => void handleSignOut(),
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
      {/* Toast feedback */}
      {toast && (
        <div role="status" className="mb-4 px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold text-center">
          {toast}
        </div>
      )}

      {/* Crimson Curved Profile Header matching reference */}
      <div
        className="relative overflow-hidden rounded-3xl px-6 py-8 text-center text-white shadow-lg shadow-red-950/15"
        style={{ background: 'linear-gradient(145deg, #b9090b 0%, #8b0202 65%, #5c0000 100%)' }}
      >
        <div className="w-24 h-24 rounded-full bg-slate-200 border-4 border-white mx-auto flex items-center justify-center shadow-lg overflow-hidden">
          {user?.photoURL ? (
            <img src={user.photoURL} alt={displayName} className="w-full h-full object-cover" />
          ) : (
            <User className="h-12 w-12 text-slate-500" aria-hidden="true" />
          )}
        </div>

        <h1 className="mt-3 font-display font-extrabold text-2xl">{displayName}</h1>
        <p className="text-sm text-white/85">{displayEmail}</p>

        <button
          type="button"
          onClick={() => {
            setEditName(displayName);
            setEditEmail(displayEmail);
            setEditPhone(guestProfile.phone);
            setPanel(panel === 'edit' ? 'none' : 'edit');
          }}
          className="mt-4 inline-flex items-center gap-2 px-5 py-2 rounded-full border border-white/80 hover:bg-white/15 text-xs sm:text-sm font-bold transition-colors"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Edit Profile
        </button>
      </div>

      {authError && <p className="mt-3 text-xs text-rose-600 text-center">{authError}</p>}

      {/* Expandable Interactive Panels */}
      {panel === 'edit' && (
        <form onSubmit={handleSaveProfile} className="mt-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900">Edit Profile</h2>
            <button type="button" aria-label="Close" onClick={() => setPanel('none')} className="p-1 text-slate-500 hover:bg-slate-100 rounded-full">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-700">Full Name</label>
              <input id="prof-name" type="text" required value={editName} onChange={(e) => setEditName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="prof-phone" className="block text-xs font-semibold text-slate-700">Phone Number</label>
              <input id="prof-phone" type="tel" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="prof-email" className="block text-xs font-semibold text-slate-700">Email</label>
            <input id="prof-email" type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="px-5 py-2 rounded-full bg-[#b9090b] text-white text-xs font-bold hover:bg-[#990707]">
            Save Changes
          </button>
        </form>
      )}

      {panel === 'addresses' && (
        <div className="mt-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900">Saved Addresses</h2>
            <button type="button" aria-label="Close" onClick={() => setPanel('none')} className="p-1 text-slate-500 hover:bg-slate-100 rounded-full">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-2.5">
            {savedAddresses.map((addr) => (
              <div key={addr.id} className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {addr.label}{' '}
                    {addr.isDefault && <span className="text-[10px] font-bold text-[#b9090b]">· Default</span>}
                  </p>
                  <p className="text-xs text-slate-600">{addr.address}</p>
                  {addr.landmark && <p className="text-[11px] text-slate-500">Landmark: {addr.landmark}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!addr.isDefault && (
                    <button type="button" onClick={() => setDefaultAddress(addr.id)} className="text-[11px] font-bold text-[#b9090b] hover:underline">
                      Set Default
                    </button>
                  )}
                  <button type="button" aria-label={`Delete ${addr.label}`} onClick={() => deleteSavedAddress(addr.id)} className="p-1.5 text-slate-400 hover:text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddAddress} className="border-t border-slate-100 pt-3 space-y-2.5">
            <p className="text-xs font-bold text-slate-700">Add New Address</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input type="text" required placeholder="Label (e.g. Office)" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" placeholder="Landmark (optional)" value={newLandmark} onChange={(e) => setNewLandmark(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <input type="text" required placeholder="Full street address in Ikole-Ekiti" value={newAddress} onChange={(e) => setNewAddress(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#b9090b] text-white text-xs font-bold hover:bg-[#990707]">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Address
            </button>
          </form>
        </div>
      )}

      {panel === 'payments' && (
        <div className="mt-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900">Payment Methods</h2>
            <button type="button" aria-label="Close" onClick={() => setPanel('none')} className="p-1 text-slate-500 hover:bg-slate-100 rounded-full">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm">
            <p className="font-bold text-slate-900">Cash on Delivery / Pickup</p>
            <p className="text-xs text-slate-600 mt-0.5">Active — orders stay unpaid until restaurant staff confirm cash collection.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm">
            <p className="font-bold text-slate-900">Online Payment (Flutterwave)</p>
            <p className="text-xs text-slate-600 mt-0.5">Available in demo simulator mode at checkout. Live keys stay securely on the server.</p>
          </div>
        </div>
      )}

      {panel === 'notifications' && (
        <div className="mt-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900">Notification Preferences</h2>
            <button type="button" aria-label="Close" onClick={() => setPanel('none')} className="p-1 text-slate-500 hover:bg-slate-100 rounded-full">
              <X className="h-4 w-4" />
            </button>
          </div>
          {[
            { key: 'orderUpdates' as const, label: 'Order status updates', desc: 'Get alerted when your meal is preparing or out for delivery.' },
            { key: 'promotions' as const, label: 'Special offers & promos', desc: 'Hear about discounts like 10% off DEMO10.' },
            { key: 'emailReceipts' as const, label: 'Email receipts', desc: 'Receive order summaries by email when configured.' },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 last:border-b-0 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-slate-900">{item.label}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={notificationPrefs[item.key]}
                onChange={(e) => updateNotificationPrefs({ [item.key]: e.target.checked })}
                className="w-5 h-5 accent-[#b9090b] rounded"
              />
            </label>
          ))}
        </div>
      )}

      {/* Main My Account Menu List */}
      <section className="mt-6 bg-white rounded-3xl border border-slate-100 shadow-[0_6px_24px_rgba(15,23,42,0.06)] p-5 sm:p-6">
        <h2 className="font-display font-extrabold text-xl text-slate-900">My Account</h2>
        <p className="text-xs sm:text-sm text-slate-500 mb-4">Manage your account and preferences</p>

        <div className="divide-y divide-slate-100">
          {menuRows.map(({ icon: Icon, title, subtitle, onClick }) => (
            <button
              key={title}
              type="button"
              onClick={onClick}
              className="w-full py-3.5 flex items-center gap-3.5 text-left hover:bg-slate-50/80 rounded-xl px-2 -mx-2 transition-colors"
            >
              <Icon className="h-5 w-5 text-[#b9090b] shrink-0" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900">{title}</p>
                <p className="text-xs text-slate-500 truncate">{subtitle}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      {/* Soft Pink "Enjoy a better experience!" Card */}
      <section className="mt-5 rounded-3xl bg-rose-50/90 border border-rose-100 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-500 flex items-center justify-center shrink-0">
            <Crown className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-base text-slate-900">
              Enjoy a better experience!
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
              {user
                ? 'Your Google account is connected. Enjoy faster ordering and synced history.'
                : 'Sign in to save addresses, track orders easily and get exclusive offers.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => (user ? navigate('/menu') : void signInWithGoogle())}
          className="mt-4 w-full py-3 rounded-full bg-[#b9090b] hover:bg-[#990707] text-white text-sm font-bold shadow-md shadow-red-900/20 transition-colors"
        >
          {user ? 'Order Now' : 'Create Account'}
        </button>
      </section>

      {/* Share a Review Section */}
      <section id="reviews" className="mt-8 bg-white border border-slate-200 rounded-3xl p-5 sm:p-6">
        <h2 className="font-display font-extrabold text-lg text-slate-900">Share a Review</h2>
        <p className="text-xs text-slate-500 mt-0.5">Your feedback appears on the P-Taste homepage.</p>
        <form onSubmit={submitReview} className="mt-4 space-y-3">
          <div className="flex items-center gap-1" role="group" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                onClick={() => setRating(n)}
                className="p-1"
              >
                <Star
                  className={`h-6 w-6 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                />
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us what you loved about your meal..."
            className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#b9090b]/25"
          />
          <div className="flex items-center justify-between gap-3">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#b9090b] hover:bg-[#990707] text-white text-xs sm:text-sm font-bold"
            >
              Submit Review
            </button>
            <Link to="/" className="text-xs font-semibold text-[#b9090b] hover:underline">
              View on Homepage
            </Link>
          </div>
          {reviewSaved && (
            <p className="text-xs font-semibold text-emerald-700">Thank you! Your review is live.</p>
          )}
        </form>
      </section>
    </div>
  );
}

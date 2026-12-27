import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { usePlatform } from '../../contexts/PlatformContext';
import { formatNaira } from '../../utils/commerce';
import { SafeImage } from '../../components/common/SafeImage';

export function CartDrawer() {
  const { items, subtotalKobo, isDrawerOpen, closeDrawer, updateQuantity, removeItem, clearCart } = useCart();
  const { activeRestaurant } = usePlatform();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <button
        type="button"
        aria-label="Close bag overlay"
        onClick={closeDrawer}
        className="fixed inset-0 bg-black/40"
      />
      <div className="relative w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">Your Order Bag</h2>
            <p className="text-xs text-slate-500">{activeRestaurant.name}</p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close bag"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-10 w-10 text-slate-300 stroke-[1.5]" aria-hidden="true" />
              <p className="mt-4 text-base font-medium text-slate-900">Your bag is empty</p>
              <p className="mt-1 text-sm text-slate-500">
                Add meals from {activeRestaurant.name} to start your order.
              </p>
              <Link
                to="/menu"
                onClick={closeDrawer}
                className="mt-6 rounded-lg px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
                style={{ backgroundColor: activeRestaurant.primaryColor }}
              >
                Browse menu
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {items.map((item) => (
                <li key={item.key} className="py-4 flex gap-4">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    fallbackLabel={item.name}
                    className="h-16 w-16 rounded-lg object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">{item.name}</h3>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-slate-400 hover:text-rose-600 p-0.5"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {(item.variation || item.extras.length > 0) && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        {[item.variation?.label, ...item.extras.map((e) => e.label)].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-slate-200 rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, -1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-l-lg"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3 text-xs font-medium tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-r-lg"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                        {formatNaira(item.unitPriceKobo * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 px-6 py-5 bg-slate-50">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold font-mono tabular-nums text-slate-900 text-base">
                {formatNaira(subtotalKobo)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Delivery fees and promo codes are calculated at checkout.
            </p>
            <Link
              to="/checkout"
              onClick={closeDrawer}
              className="mt-4 w-full inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: activeRestaurant.primaryColor }}
            >
              Proceed to Checkout
            </Link>
            <button
              type="button"
              onClick={clearCart}
              className="mt-2 w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Clear bag
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

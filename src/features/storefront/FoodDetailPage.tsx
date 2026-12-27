import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { usePlatform } from '../../contexts/PlatformContext';
import type { ProductExtra } from '../../types';
import { calculateUnitPriceKobo, formatNaira } from '../../utils/commerce';
import { SafeImage } from '../../components/common/SafeImage';

export function FoodDetailPage() {
  const { productId } = useParams();
  const { activeRestaurant, state } = usePlatform();
  const { addItem, openDrawer } = useCart();

  const product = state.products.find(
    (p) => p.id === productId && p.restaurantId === activeRestaurant.id && !p.isArchived
  );

  const [selectedVariationId, setSelectedVariationId] = useState<string>(
    product?.variations[0]?.id ?? ''
  );
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  const selectedVariation = useMemo(
    () => product?.variations.find((v) => v.id === selectedVariationId) ?? product?.variations[0],
    [product, selectedVariationId]
  );

  const selectedExtras: ProductExtra[] = useMemo(
    () => product?.extras.filter((e) => selectedExtraIds.includes(e.id)) ?? [],
    [product, selectedExtraIds]
  );

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Dish not found</h1>
        <p className="mt-2 text-sm text-slate-600">This item may belong to another restaurant or has been archived.</p>
        <Link to="/menu" className="mt-6 inline-block px-5 py-2.5 text-sm font-medium bg-slate-900 text-white rounded-lg">
          Back to menu
        </Link>
      </div>
    );
  }

  const categoryName = state.categories.find((c) => c.id === product.categoryId)?.name ?? 'Meal';
  const unitPriceKobo = calculateUnitPriceKobo(product.priceKobo, selectedVariation, selectedExtras);
  const totalKobo = unitPriceKobo * quantity;

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/menu" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to menu
      </Link>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <SafeImage
            src={product.imageUrl}
            alt={product.name}
            fallbackLabel={product.name}
            className="w-full aspect-[4/3] object-cover rounded-xl bg-slate-100"
          />
        </div>

        <div className="lg:col-span-6">
          <p className="text-xs font-medium text-slate-500">
            {categoryName}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {product.prepTimeMinutes} min prep
            {product.isSamplePrice && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                Sample price
              </>
            )}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900">{product.name}</h1>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {formatNaira(product.priceKobo)}
          </p>
          <p className="mt-4 text-sm text-slate-600 leading-relaxed">{product.description}</p>

          {product.variations.length > 0 && (
            <fieldset className="mt-8 border-t border-slate-200 pt-6">
              <legend className="text-sm font-semibold text-slate-900">Choose portion</legend>
              <div className="mt-3 space-y-2">
                {product.variations.map((v) => {
                  const active = (selectedVariation?.id ?? '') === v.id;
                  return (
                    <label
                      key={v.id}
                      className={`flex items-center justify-between p-3.5 rounded-lg border cursor-pointer transition-colors ${
                        active ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="variation"
                          checked={active}
                          onChange={() => setSelectedVariationId(v.id)}
                        />
                        <span className="text-sm font-medium text-slate-900">{v.label}</span>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-600">
                        {v.priceDeltaKobo > 0 ? `+${formatNaira(v.priceDeltaKobo)}` : 'Included'}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {product.extras.length > 0 && (
            <fieldset className="mt-8 border-t border-slate-200 pt-6">
              <legend className="text-sm font-semibold text-slate-900">Optional extras</legend>
              <div className="mt-3 space-y-2">
                {product.extras.map((extra) => {
                  const checked = selectedExtraIds.includes(extra.id);
                  return (
                    <label
                      key={extra.id}
                      className={`flex items-center justify-between p-3.5 rounded-lg border cursor-pointer transition-colors ${
                        checked ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleExtra(extra.id)}
                        />
                        <span className="text-sm font-medium text-slate-900">{extra.label}</span>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-600">
                        +{formatNaira(extra.priceKobo)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="mt-8 border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="inline-flex items-center justify-between border border-slate-300 rounded-lg px-2 py-1.5 sm:w-36">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-1.5 text-slate-600 hover:text-slate-900"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                aria-label="Increase quantity"
                className="p-1.5 text-slate-600 hover:text-slate-900"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.isAvailable}
              onClick={() => {
                addItem({ product, quantity, variation: selectedVariation, extras: selectedExtras });
                openDrawer();
              }}
              className="flex-1 py-3 px-6 rounded-lg text-sm font-semibold text-white hover:opacity-90 disabled:bg-slate-300 disabled:cursor-not-allowed transition-opacity"
              style={product.isAvailable ? { backgroundColor: activeRestaurant.primaryColor } : undefined}
            >
              {product.isAvailable
                ? `Add ${quantity} to bag · ${formatNaira(totalKobo)}`
                : 'Currently sold out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, Plus, Search, ShoppingCart, Star, X } from 'lucide-react';
import { DEMO_IMAGES } from '../../config/constants';
import { useCart } from '../../contexts/CartContext';
import { usePlatform } from '../../contexts/PlatformContext';
import { formatNaira } from '../../utils/commerce';
import { SafeImage } from '../../components/common/SafeImage';

const DISH_RATINGS: Record<string, { score: string; count: string }> = {
  'prod-jollof-rice': { score: '4.8', count: '1.2k' },
  'prod-fried-rice': { score: '4.7', count: '980' },
  'prod-coconut-rice': { score: '4.7', count: '750' },
  'prod-chicken': { score: '4.8', count: '1.1k' },
  'prod-beef': { score: '4.8', count: '820' },
  'prod-pepper-soup': { score: '4.7', count: '690' },
  'prod-swallow': { score: '4.9', count: '540' },
  'prod-salad': { score: '4.6', count: '310' },
  'prod-plantain': { score: '4.8', count: '420' },
};

export function MenuPage() {
  const { activeRestaurant, state, favorites, toggleFavorite } = usePlatform();
  const { addItem, itemCount, openDrawer } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    const urlSearch = searchParams.get('search');
    if (urlSearch !== null) setQuery(urlSearch);
  }, [searchParams]);

  const selectedCategory = searchParams.get('category') || 'all';

  const categories = useMemo(
    () =>
      state.categories
        .filter((c) => c.restaurantId === activeRestaurant.id && c.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.categories, activeRestaurant.id]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.products.filter((p) => {
      if (p.restaurantId !== activeRestaurant.id || p.isArchived) return false;
      if (selectedCategory === 'favorites' && !favorites.includes(p.id)) return false;
      if (selectedCategory !== 'all' && selectedCategory !== 'favorites' && p.categoryId !== selectedCategory) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.products, activeRestaurant.id, selectedCategory, query, favorites]);

  const handleQuickAdd = (product: (typeof filteredProducts)[number]) => {
    addItem({ product, quantity: 1, variation: product.variations[0] });
    setJustAddedId(product.id);
    window.setTimeout(() => setJustAddedId((curr) => (curr === product.id ? null : curr)), 900);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
      {/* Crimson "Our Menu" Hero Banner matching reference screenshot */}
      <div
        className="relative overflow-hidden rounded-3xl px-5 py-6 sm:px-10 sm:py-8 grid grid-cols-12 items-center shadow-lg shadow-red-950/15"
        style={{ background: 'linear-gradient(115deg, #8b0202 0%, #b9090b 65%, #7a0000 100%)' }}
      >
        <div className="col-span-7 sm:col-span-7 z-10">
          <h1 className="font-display italic font-extrabold text-3xl sm:text-5xl text-white leading-none">
            Our <span className="text-amber-300">Menu</span>
          </h1>
          <p className="mt-2 sm:mt-3 text-xs sm:text-base font-medium text-white/95 max-w-xs">
            Delicious meals, made with love.
          </p>
          <svg className="w-28 sm:w-40 h-3 mt-1" viewBox="0 0 180 14" fill="none" aria-hidden="true">
            <path d="M4 11 Q 85 2 176 6" stroke="#facc15" strokeWidth="4.5" strokeLinecap="round" />
          </svg>
        </div>

        <div className="col-span-5 sm:col-span-5 flex justify-end">
          <div className="w-28 h-28 sm:w-44 sm:h-44 rounded-full border-4 border-white/95 shadow-2xl overflow-hidden bg-slate-100">
            <SafeImage
              src={DEMO_IMAGES.jollofChicken}
              alt="Signature P-Taste Jollof rice and chicken"
              fallbackLabel="Menu"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Subtle golden burst rays */}
        <svg
          className="absolute left-[46%] top-3 w-10 h-10 text-amber-400/90 pointer-events-none"
          viewBox="0 0 60 60"
          fill="currentColor"
          aria-hidden="true"
        >
          <rect x="26" y="4" width="6" height="18" rx="3" transform="rotate(-12 26 4)" />
          <rect x="38" y="14" width="6" height="18" rx="3" transform="rotate(28 38 14)" />
          <rect x="14" y="14" width="6" height="16" rx="3" transform="rotate(-48 14 14)" />
        </svg>
      </div>

      {/* Rounded Search Input */}
      <div className="mt-5 relative">
        <Search className="h-5 w-5 text-[#7f0000] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <label htmlFor="menu-search" className="sr-only">Search for a meal</label>
        <input
          id="menu-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a meal..."
          className="w-full pl-12 pr-10 py-3 sm:py-3.5 rounded-full bg-slate-100/90 border border-slate-200/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#b9090b]/25 focus:bg-white transition-colors"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-500 hover:bg-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Scrollable Category Filter Chips */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2" role="tablist" aria-label="Food categories">
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          onClick={() => setSearchParams({})}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
            selectedCategory === 'all'
              ? 'bg-[#b9090b] text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          All
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'favorites'}
          onClick={() => setSearchParams({ category: 'favorites' })}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 ${
            selectedCategory === 'favorites'
              ? 'bg-[#b9090b] text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${selectedCategory === 'favorites' ? 'fill-current' : 'text-[#b9090b]'}`} aria-hidden="true" />
          Saved ({favorites.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat.id}
            onClick={() => setSearchParams({ category: cat.id })}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === cat.id
                ? 'bg-[#b9090b] text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product Grid — 2 columns on mobile matching screenshot, 3 on tablet/desktop */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p className="font-display text-base font-bold text-slate-900">No meals found</p>
          <p className="mt-1 text-sm text-slate-500">
            {selectedCategory === 'favorites'
              ? 'Tap the heart icon on any meal to save it here.'
              : 'Try searching for another dish or switching categories.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSearchParams({});
            }}
            className="mt-4 px-5 py-2 rounded-full bg-[#b9090b] text-white text-xs font-bold hover:bg-[#990707]"
          >
            Show All Meals
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {filteredProducts.map((product) => {
            const isFav = favorites.includes(product.id);
            const rating = DISH_RATINGS[product.id] ?? { score: '4.8', count: '500+' };
            const isAdded = justAddedId === product.id;

            return (
              <article
                key={product.id}
                className="group bg-white rounded-2xl border border-slate-100 shadow-[0_6px_22px_rgba(15,23,42,0.06)] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <Link to={`/menu/${product.id}`} className="block w-full h-full">
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.name}
                      fallbackLabel={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>
                  <button
                    type="button"
                    aria-label={isFav ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                    onClick={() => toggleFavorite(product.id)}
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow flex items-center justify-center transition-transform active:scale-90"
                  >
                    <Heart
                      className={`h-4 w-4 ${isFav ? 'fill-[#b9090b] text-[#b9090b]' : 'text-[#b9090b]'}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <Link
                      to={`/menu/${product.id}`}
                      className="font-display text-sm sm:text-base font-extrabold text-slate-900 hover:text-[#b9090b] line-clamp-1"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-0.5 text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#b9090b]">
                      {formatNaira(product.priceKobo)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-1.5">
                    <div className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-slate-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      <span className="text-slate-900 font-bold tabular-nums">{rating.score}</span>
                      <span className="text-slate-400 hidden sm:inline">({rating.count})</span>
                    </div>

                    <button
                      type="button"
                      disabled={!product.isAvailable}
                      onClick={() => handleQuickAdd(product)}
                      className={`inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-white transition-all active:scale-95 whitespace-nowrap ${
                        isAdded ? 'bg-emerald-600' : 'bg-[#b9090b] hover:bg-[#990707] disabled:bg-slate-300'
                      }`}
                    >
                      {!product.isAvailable ? 'Sold out' : isAdded ? 'Added' : 'Add'}
                      {product.isAvailable && !isAdded && <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Cart Button matching reference menu screen */}
      <button
        type="button"
        onClick={openDrawer}
        aria-label={`Open bag with ${itemCount} items`}
        className="fixed right-4 bottom-20 md:bottom-6 z-20 w-14 h-14 rounded-full bg-[#b9090b] hover:bg-[#990707] text-white shadow-xl shadow-red-900/35 flex items-center justify-center transition-transform active:scale-95"
      >
        <ShoppingCart className="h-6 w-6" aria-hidden="true" />
        <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1 rounded-full bg-white text-[#b9090b] border-2 border-[#b9090b] text-[11px] font-extrabold flex items-center justify-center tabular-nums">
          {itemCount}
        </span>
      </button>
    </div>
  );
}

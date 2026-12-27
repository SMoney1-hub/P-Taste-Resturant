import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Utensils,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { DEMO_IMAGES } from '../../config/constants';
import { useCart } from '../../contexts/CartContext';
import { usePlatform } from '../../contexts/PlatformContext';
import { formatNaira } from '../../utils/commerce';
import { SafeImage } from '../../components/common/SafeImage';

const CATEGORY_PHOTOS: Record<string, string> = {
  'cat-jollof': DEMO_IMAGES.jollofChicken,
  'cat-fried': DEMO_IMAGES.friedRice,
  'cat-coconut': DEMO_IMAGES.coconutRice,
  'cat-chicken': DEMO_IMAGES.heroFeast,
  'cat-beef': DEMO_IMAGES.pepperSoup,
  'cat-swallow': DEMO_IMAGES.swallowEgusi,
  'cat-peppersoup': DEMO_IMAGES.pepperSoup,
  'cat-salad': DEMO_IMAGES.friedRice,
  'cat-other': DEMO_IMAGES.jollofChicken,
};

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

const HERO_SLIDES = [
  {
    pill: 'Delicious Meals, Great Experience',
    titleLine1: 'Welcome to',
    titleLine2: 'P-Taste',
    titleLine3: 'Restaurant',
    subtitle: 'Enjoy mouth-watering meals made with love.',
    ctaLabel: 'Order Now',
    ctaTo: '/menu',
    image: DEMO_IMAGES.jollofChicken,
    alt: 'P-Taste smoky Jollof rice and grilled chicken',
  },
  {
    pill: 'Freshly Cooked Every Day',
    titleLine1: 'Signature',
    titleLine2: 'Smoky Jollof',
    titleLine3: '& Fried Rice',
    subtitle: 'Hot rice plates delivered fast across Ikole-Ekiti.',
    ctaLabel: 'Explore Rice',
    ctaTo: '/menu?category=cat-jollof',
    image: DEMO_IMAGES.friedRice,
    alt: 'P-Taste Nigerian fried rice plate',
  },
  {
    pill: 'Traditional Comfort Meals',
    titleLine1: 'Rich Soup &',
    titleLine2: 'Pepper Soup',
    titleLine3: 'Served Hot',
    subtitle: 'Authentic spices, swallow, and savory broths.',
    ctaLabel: 'Order Swallow',
    ctaTo: '/menu?category=cat-swallow',
    image: DEMO_IMAGES.swallowEgusi,
    alt: 'P-Taste pounded yam and egusi soup',
  },
  {
    pill: 'Special Demo Offer',
    titleLine1: 'Enjoy',
    titleLine2: '10% OFF',
    titleLine3: 'Your Order',
    subtitle: 'Apply promo code DEMO10 at checkout above ₦2,000.',
    ctaLabel: 'Claim Offer',
    ctaTo: '/menu',
    image: DEMO_IMAGES.coconutRice,
    alt: 'P-Taste coconut rice and spiced beef',
  },
];

export function HomePage() {
  const { activeRestaurant, state } = usePlatform();
  const { addItem, openDrawer } = useCart();
  const navigate = useNavigate();

  const [slideIdx, setSlideIdx] = useState(0);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [copiedPromo, setCopiedPromo] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  const categories = state.categories
    .filter((c) => c.restaurantId === activeRestaurant.id && c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const popularDishes = state.products
    .filter((p) => p.restaurantId === activeRestaurant.id && !p.isArchived && p.isPopular)
    .slice(0, 6);

  const publishedReviews = state.reviews.filter(
    (r) => r.restaurantId === activeRestaurant.id && r.isPublished
  );

  const activePromo = state.promotions.find(
    (p) => p.restaurantId === activeRestaurant.id && p.isActive
  );

  const slide = HERO_SLIDES[slideIdx];
  const currentReview =
    publishedReviews.length > 0 ? publishedReviews[reviewIdx % publishedReviews.length] : null;

  const handlePromoClick = () => {
    if (activePromo?.code && navigator.clipboard) {
      navigator.clipboard.writeText(activePromo.code).catch(() => {});
      setCopiedPromo(true);
      window.setTimeout(() => setCopiedPromo(false), 1800);
    }
    navigate('/menu');
  };

  return (
    <div className="bg-white">
      {/* Hero Banner with crimson sweeping curve & interactive slide dots */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-[#fff9f9] to-[#fee2e2]/40">
        {/* Bold right-side crimson sweeping backdrop */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute top-0 right-0 w-[48%] lg:w-[44%] h-full rounded-bl-[140px] bg-gradient-to-bl from-[#b9090b] via-[#990707] to-[#6b0303]"
        />
        <div
          aria-hidden="true"
          className="sm:hidden absolute right-0 top-11 bottom-12 w-[36%] rounded-l-[110px] bg-gradient-to-bl from-[#b9090b] via-[#990707] to-[#6b0303]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:pt-10 sm:pb-12">
          {/* Eyebrow pill above row on mobile for clean full width, inline inside left column on desktop */}
          <div className="sm:hidden mb-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100/90 text-[#b9090b] text-[11px] font-bold">
              <Utensils className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{slide.pill}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 sm:grid sm:grid-cols-12 sm:gap-6 lg:gap-10">
            {/* Left Copy */}
            <div className="min-w-0 flex-1 sm:col-span-6 lg:col-span-6 z-10 pr-1 sm:pr-0">
              <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100/90 text-[#b9090b] text-xs font-bold mb-4">
                <Utensils className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{slide.pill}</span>
              </div>

              <h1 className="font-display font-extrabold text-[27px] min-[400px]:text-[30px] sm:text-5xl lg:text-[54px] leading-[1.06] tracking-tight text-slate-900">
                <span className="block">{slide.titleLine1}</span>
                <span className="block text-[#b9090b]">{slide.titleLine2}</span>
                <span className="block text-[#b9090b]">{slide.titleLine3}</span>
              </h1>

              <p className="mt-3 sm:mt-4 text-[12.5px] sm:text-base text-slate-700 leading-relaxed max-w-[195px] sm:max-w-md font-medium">
                {slide.subtitle}
              </p>

              <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={slide.ctaTo}
                  className="inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3 rounded-full bg-[#b9090b] hover:bg-[#990707] text-white text-xs sm:text-sm font-bold shadow-lg shadow-red-900/20 transition-all whitespace-nowrap"
                >
                  {slide.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right Plate Image */}
            <div className="shrink-0 sm:col-span-6 lg:col-span-6 relative flex justify-end items-center z-10">
              {/* Accent burst lines */}
              <svg
                className="hidden sm:block absolute -top-2 left-6 lg:left-16 w-12 h-12 text-[#b9090b]"
                viewBox="0 0 60 60"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="6" y="18" width="18" height="5" rx="2.5" transform="rotate(-38 6 18)" />
                <rect x="16" y="30" width="18" height="5" rx="2.5" transform="rotate(-12 16 30)" />
                <rect x="12" y="4" width="18" height="5" rx="2.5" transform="rotate(-64 12 4)" />
              </svg>

              <div className="w-[140px] h-[140px] min-[390px]:w-[152px] min-[390px]:h-[152px] min-[420px]:w-[164px] min-[420px]:h-[164px] sm:w-[290px] sm:h-[290px] lg:w-[390px] lg:h-[390px] rounded-full border-[5px] sm:border-[10px] border-white/95 shadow-2xl overflow-hidden bg-slate-100 shrink-0">
                <SafeImage
                  src={slide.image}
                  alt={slide.alt}
                  fallbackLabel={activeRestaurant.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Interactive Slide Dot Indicators */}
          <div className="mt-6 flex items-center justify-center gap-2" role="tablist" aria-label="Featured slides">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.pill}
                type="button"
                role="tab"
                aria-selected={idx === slideIdx}
                aria-label={`Slide ${idx + 1}: ${s.pill}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === slideIdx ? 'w-6 bg-[#b9090b]' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4-Column Service Trust Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 sm:mt-6">
        <div className="rounded-2xl bg-slate-50 border border-slate-100 shadow-sm grid grid-cols-4 divide-x divide-slate-200/80 py-3.5 sm:py-5">
          {[
            { icon: UtensilsCrossed, label: 'Fresh & Tasty Food' },
            { icon: Zap, label: 'Fast Service' },
            { icon: Bike, label: 'Delivery Available' },
            { icon: ShieldCheck, label: 'Secure Ordering' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center justify-center px-1.5 sm:px-4 text-center">
              <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-[#b9090b]" aria-hidden="true" />
              <p className="mt-1.5 text-[10px] sm:text-xs font-bold text-slate-800 leading-tight">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Our Menu Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-9 sm:mt-12">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <div className="w-8 h-1 rounded-full bg-[#b9090b] mb-2" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              Our Menu Categories
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#b9090b] text-[#b9090b] text-xs font-bold hover:bg-red-50 transition-colors whitespace-nowrap shrink-0"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-2 sm:grid sm:grid-cols-5 lg:grid-cols-9">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/menu?category=${cat.id}`}
              className="group relative w-[92px] sm:w-auto aspect-square rounded-2xl overflow-hidden bg-slate-100 shrink-0 shadow-sm"
            >
              <SafeImage
                src={CATEGORY_PHOTOS[cat.id] ?? DEMO_IMAGES.jollofChicken}
                alt={cat.name}
                fallbackLabel={cat.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <span className="absolute inset-x-1.5 bottom-2 text-center text-[11px] sm:text-xs font-bold text-white leading-tight drop-shadow">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Dishes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-9 sm:mt-12">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <div className="w-8 h-1 rounded-full bg-[#b9090b] mb-2" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              Popular Dishes
            </h2>
          </div>
          <Link to="/menu" className="text-xs sm:text-sm font-bold text-[#b9090b] hover:underline whitespace-nowrap">
            See Menu
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {popularDishes.map((dish, idx) => {
            const rating = DISH_RATINGS[dish.id] ?? { score: '4.8', count: '500+' };
            return (
              <article
                key={dish.id}
                className="group bg-white rounded-2xl border border-slate-100 shadow-[0_6px_22px_rgba(15,23,42,0.06)] overflow-hidden flex flex-col"
              >
                <Link to={`/menu/${dish.id}`} className="relative block aspect-[4/3] bg-slate-100 overflow-hidden">
                  <SafeImage
                    src={dish.imageUrl}
                    alt={dish.name}
                    fallbackLabel={dish.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {idx === 0 && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#b9090b] text-white text-[10px] font-bold shadow">
                      Popular
                    </span>
                  )}
                </Link>

                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <Link
                      to={`/menu/${dish.id}`}
                      className="font-display text-sm sm:text-base font-extrabold text-slate-900 hover:text-[#b9090b] line-clamp-1"
                    >
                      {dish.name}
                    </Link>
                    <p className="mt-0.5 text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#b9090b]">
                      {formatNaira(dish.priceKobo)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-slate-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      <span className="text-slate-900 font-bold tabular-nums">{rating.score}</span>
                      <span className="text-slate-400">({rating.count})</span>
                    </div>

                    <button
                      type="button"
                      aria-label={`Add ${dish.name} to bag`}
                      disabled={!dish.isAvailable}
                      onClick={() => {
                        addItem({ product: dish, quantity: 1, variation: dish.variations[0] });
                        openDrawer();
                      }}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#b9090b] hover:bg-[#990707] disabled:bg-slate-300 text-white flex items-center justify-center shadow-md shadow-red-900/20 transition-transform active:scale-95 shrink-0"
                    >
                      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Special Offer Crimson Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 sm:mt-14">
        <div
          className="relative overflow-hidden rounded-2xl px-5 py-6 sm:px-10 sm:py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg shadow-red-950/15"
          style={{ background: 'linear-gradient(115deg, #b9090b 0%, #8b0202 60%, #660101 100%)' }}
        >
          <div className="flex items-center gap-4 z-10">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Tag className="h-6 w-6 sm:h-7 sm:w-7 text-white -rotate-12" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-amber-300">
                Special Offer!
              </h2>
              <p className="text-xs sm:text-sm font-medium text-white/95 mt-0.5">
                Get <span className="font-extrabold text-amber-300 underline underline-offset-2">10% OFF</span> on your next order
                {activePromo ? (
                  <>
                    {' '}with code <span className="font-mono font-bold text-white">{activePromo.code}</span>
                  </>
                ) : null}
                .
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePromoClick}
            className="z-10 self-start sm:self-center inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-900 text-xs sm:text-sm font-bold shadow-md transition-colors whitespace-nowrap"
          >
            {copiedPromo ? 'Code Copied!' : 'Order Now'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Subtle golden burst rays */}
          <svg
            className="hidden sm:block absolute right-48 top-1/2 -translate-y-1/2 w-12 h-12 text-amber-400/90 pointer-events-none"
            viewBox="0 0 60 60"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="10" y="14" width="22" height="5" rx="2.5" transform="rotate(-30 10 14)" />
            <rect x="16" y="28" width="24" height="5" rx="2.5" />
            <rect x="10" y="42" width="22" height="5" rx="2.5" transform="rotate(30 10 42)" />
          </svg>
        </div>
      </section>

      {/* What Our Customers Say (Interactive Slider) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 sm:mt-14">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
            What Our Customers Say
          </h2>
          <Link
            to="/account#reviews"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#b9090b] text-[#b9090b] text-xs font-bold hover:bg-red-50 transition-colors whitespace-nowrap"
          >
            View More
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {currentReview && (
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-[0_6px_22px_rgba(15,23,42,0.05)] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-900 font-display font-extrabold text-base flex items-center justify-center shrink-0">
                  {currentReview.customerName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-display font-bold text-sm sm:text-base text-slate-900">
                    {currentReview.customerName}
                  </p>
                  <div className="flex items-center gap-0.5 text-amber-400" aria-label={`${currentReview.rating} out of 5 stars`}>
                    {Array.from({ length: currentReview.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                “{currentReview.comment}”
              </p>
            </div>

            {publishedReviews.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Previous review"
                  onClick={() => setReviewIdx((i) => (i - 1 + publishedReviews.length) % publishedReviews.length)}
                  className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next review"
                  onClick={() => setReviewIdx((i) => (i + 1) % publishedReviews.length)}
                  className="w-10 h-10 rounded-full border border-[#b9090b] bg-white hover:bg-red-50 flex items-center justify-center text-[#b9090b] transition-colors"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

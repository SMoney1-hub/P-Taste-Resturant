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

const SOUP_HERO_ASSET = '/assets/aistudio/415824e3-3503-40d6-b78d-4b7dc79c0d37_2a6ff594.jpg';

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

interface HeroSlide {
  pill: string;
  titleLine1: string;
  titleLine2: string;
  titleLine3: string;
  subtitle: string;
  ctaLabel: string;
  ctaTo: string;
  image: string;
  alt: string;
  isSoupBanner?: boolean;
  plateCrop?: {
    viewBox: string;
    cx: number;
    cy: number;
    rx: number;
    ry: number;
  };
}

const HERO_SLIDES: HeroSlide[] = [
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
    plateCrop: { viewBox: '148 134 876 644', cx: 586, cy: 456, rx: 424, ry: 308 },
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
    plateCrop: { viewBox: '196 236 876 536', cx: 634, cy: 504, rx: 426, ry: 254 },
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
    alt: 'P-Taste steaming pepper soup and pounded yam swallow',
    isSoupBanner: true,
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
    plateCrop: { viewBox: '166 250 860 536', cx: 596, cy: 518, rx: 418, ry: 254 },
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
  }, [slideIdx]);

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
      {/* Unified Hero Banner: soft blush backdrop, sweeping crimson arc, frameless steaming dishes & interactive dots */}
      <section
        className="relative overflow-hidden"
        style={{ background: 'linear-gradient(125deg, #fffdfd 0%, #fdf5f3 52%, #fcecec 100%)' }}
      >
        {slide.isSoupBanner ? (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 flex items-stretch justify-end pointer-events-none overflow-hidden w-[52%] sm:w-auto sm:max-w-[48%] lg:max-w-[44%]"
          >
            <svg
              viewBox="366 0 372 454"
              preserveAspectRatio="xMaxYMax meet"
              className="h-full w-auto max-w-none block"
            >
              <defs>
                <clipPath id="soup-hero-crop">
                  <rect x="366" y="0" width="372" height="454" />
                </clipPath>
                <linearGradient id="soup-left-fade" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#fdf6f5" stopOpacity="1" />
                  <stop offset="35%" stopColor="#fdf6f5" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#fdf6f5" stopOpacity="0" />
                </linearGradient>
              </defs>
              <image
                href={SOUP_HERO_ASSET}
                x="0"
                y="0"
                width="738"
                height="502"
                clipPath="url(#soup-hero-crop)"
              />
              <rect x="366" y="0" width="76" height="454" fill="url(#soup-left-fade)" />
            </svg>
          </div>
        ) : (
          <>
            {/* Matching sweeping diagonal crimson curve — smooth curve at every viewport width */}
            <svg
              aria-hidden="true"
              viewBox="0 0 460 450"
              preserveAspectRatio="none"
              className="absolute inset-y-0 right-0 w-[47%] sm:w-[44%] lg:w-[42%] h-full pointer-events-none"
            >
              <defs>
                <linearGradient id="hero-crimson-arc" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#c40608" />
                  <stop offset="55%" stopColor="#a50304" />
                  <stop offset="100%" stopColor="#7a0101" />
                </linearGradient>
              </defs>
              <path
                d="M 380 0 C 175 100, 65 255, 235 450 L 460 450 L 460 0 Z"
                fill="url(#hero-crimson-arc)"
              />
            </svg>

            {/* Frameless hot ceramic plate cutout floating cleanly over the crimson arc with rising steam */}
            {slide.plateCrop && (
              <div
                aria-hidden="true"
                className="absolute right-[-7%] sm:right-[1%] lg:right-[3%] bottom-11 sm:bottom-5 w-[50%] sm:w-[43%] lg:w-[39%] max-w-[510px] pointer-events-none z-0"
              >
                {/* Delicate animated steam wisps rising into the crimson curve */}
                <div className="absolute -top-8 sm:-top-12 left-[28%] right-[16%] h-16 sm:h-24 flex justify-center gap-4 sm:gap-7 pointer-events-none">
                  <div className="w-6 sm:w-9 h-14 sm:h-20 rounded-full bg-white/40 blur-lg animate-steam-1" />
                  <div className="w-8 sm:w-11 h-16 sm:h-24 rounded-full bg-white/45 blur-xl animate-steam-2" />
                  <div className="w-6 sm:w-9 h-14 sm:h-20 rounded-full bg-white/35 blur-lg animate-steam-3" />
                </div>

                <svg
                  viewBox={slide.plateCrop.viewBox}
                  className="w-full h-auto block drop-shadow-[0_18px_28px_rgba(30,6,6,0.34)]"
                >
                  <defs>
                    <clipPath id={`hero-plate-clip-${slideIdx}`}>
                      <ellipse
                        cx={slide.plateCrop.cx}
                        cy={slide.plateCrop.cy}
                        rx={slide.plateCrop.rx}
                        ry={slide.plateCrop.ry}
                      />
                    </clipPath>
                  </defs>
                  <image
                    href={slide.image}
                    x="0"
                    y="0"
                    width="1200"
                    height="896"
                    clipPath={`url(#hero-plate-clip-${slideIdx})`}
                  />
                </svg>
              </div>
            )}
          </>
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-5 sm:pt-10 sm:pb-7">
          {/* Eyebrow pill above row on mobile for clean full width, inline inside left column on desktop */}
          <div className="sm:hidden mb-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffe7e8] text-[#b9090b] text-[11px] font-bold">
              <Utensils className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{slide.pill}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 sm:grid sm:grid-cols-12 sm:gap-6 lg:gap-10 min-h-[205px] sm:min-h-[340px] lg:min-h-[410px]">
            {/* Left Copy — identical layout, typography, colors & safe width across all 4 slides */}
            <div className="min-w-0 z-10 pr-1 sm:pr-0 w-[56%] sm:w-auto sm:col-span-6 lg:col-span-6">
              <div className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#ffe7e8] text-[#b9090b] text-xs font-bold mb-4">
                <Utensils className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{slide.pill}</span>
              </div>

              <h1 className="font-display font-extrabold text-[25px] min-[400px]:text-[28px] sm:text-5xl lg:text-[54px] leading-[1.06] tracking-tight text-[#0d182b]">
                <span className="block">{slide.titleLine1}</span>
                <span className="block text-[#b9090b]">{slide.titleLine2}</span>
                <span className="block text-[#b9090b]">{slide.titleLine3}</span>
              </h1>

              <p className="mt-3 sm:mt-4 text-[12.5px] sm:text-base text-slate-700 leading-relaxed font-semibold max-w-[162px] sm:max-w-md">
                {slide.subtitle}
              </p>

              <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={slide.ctaTo}
                  className="inline-flex items-center gap-2 px-5 sm:px-8 py-2.5 sm:py-3.5 rounded-full bg-[#b9090b] hover:bg-[#990707] text-white text-xs sm:text-[15px] font-bold shadow-[0_10px_24px_rgba(185,9,11,0.3)] transition-all whitespace-nowrap"
                >
                  {slide.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="hidden sm:block sm:col-span-6 lg:col-span-6" aria-hidden="true" />
          </div>

          {/* Interactive Slide Dot Indicators */}
          <div className="relative z-10 mt-5 sm:mt-6 flex items-center justify-center gap-2" role="tablist" aria-label="Featured slides">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.pill}
                type="button"
                role="tab"
                aria-selected={idx === slideIdx}
                aria-label={`Slide ${idx + 1}: ${s.pill}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === slideIdx ? 'w-7 bg-[#b9090b]' : 'w-2.5 bg-slate-300/90 hover:bg-slate-400'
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

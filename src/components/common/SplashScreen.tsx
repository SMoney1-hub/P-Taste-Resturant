import React, { useEffect, useState } from 'react';
import { PTasteBadge } from './PTasteLogo';

interface SplashScreenProps {
  onFinish: () => void;
}

const SPLASH_ASSET = '/assets/aistudio/P-Taste_Restaurant_Splash_Screen_ee786a42.png';

/**
 * Full-viewport splash loading screen faithfully matching the P-Taste reference art:
 * deep crimson doodle backdrop, chef-hat logo emblem, script wordmark with yellow swoosh,
 * live animated spinner, and the real steaming Jollof rice & grilled chicken plate.
 */
export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setExiting(true), 2200);
    const doneTimer = window.setTimeout(onFinish, 2650);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const dismiss = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onFinish, 320);
  };

  return (
    <div
      role="status"
      aria-label="Loading P-Taste Restaurant"
      onClick={dismiss}
      className={`fixed inset-0 z-50 overflow-hidden cursor-pointer select-none transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 85% 65% at 50% 34%, #b50707 0%, #890202 50%, #5c0000 100%)',
      }}
    >
      {/* Subtle full-screen crimson kitchen doodles matching reference backdrop */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-90"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Top cloche dome doodle */}
        <g transform="translate(650, 28) rotate(-8) scale(0.95)" stroke="#dc2626" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.38">
          <path d="M12 68C12 38 35 18 64 18C93 18 116 38 116 68" />
          <path d="M4 72H124" strokeWidth="5.5" />
          <path d="M58 18C58 12 61 9 64 9C67 9 70 12 70 18" />
          <path d="M28 54C32 42 40 34 52 30" strokeWidth="3" />
        </g>

        {/* Left chef hat doodle (visible on both mobile & desktop) */}
        <g transform="translate(500, 125) rotate(-18) scale(0.95)" stroke="#dc2626" strokeWidth="4.2" strokeLinejoin="round" opacity="0.42">
          <path d="M24 62C14 62 8 53 10 43C11 34 19 28 28 29C32 19 41 13 52 13C63 13 72 19 76 29C85 28 93 34 94 43C96 53 90 62 80 62V76H24V62Z" />
          <line x1="28" y1="64" x2="76" y2="64" />
          <line x1="40" y1="36" x2="43" y2="54" strokeWidth="3" />
          <line x1="64" y1="36" x2="61" y2="54" strokeWidth="3" />
        </g>

        {/* Center-left leaf (mobile & desktop) */}
        <g transform="translate(530, 310) rotate(22) scale(0.85)" stroke="#dc2626" strokeWidth="3.5" fill="#990808" fillOpacity="0.35" opacity="0.48">
          <path d="M6 26C18 4 46 2 62 20C44 38 18 38 6 26Z" />
          <path d="M10 25C24 22 40 21 56 20" fill="none" />
        </g>

        {/* Right fork silhouette (mobile & desktop) */}
        <g transform="translate(880, 118) rotate(20) scale(0.9)" fill="#b91c1c" opacity="0.48">
          <rect x="20" y="0" width="7" height="58" rx="3.5" />
          <rect x="33" y="0" width="7" height="58" rx="3.5" />
          <rect x="46" y="0" width="7" height="58" rx="3.5" />
          <rect x="59" y="0" width="7" height="58" rx="3.5" />
          <path d="M20 50C20 74 33 88 43 90V172C43 177 49 177 49 172V90C59 88 66 74 66 50H20Z" />
        </g>

        {/* Upper right burst rays (mobile & desktop) */}
        <g transform="translate(815, 72) rotate(10) scale(0.9)" fill="#dc2626" opacity="0.52">
          <path d="M0 44L14 0L24 5L0 44Z" />
          <path d="M12 46L38 12L46 20L12 46Z" />
          <path d="M20 50L54 34L58 43L20 50Z" />
        </g>

        {/* Desktop outer left chef hat doodle */}
        <g transform="translate(180, 120) rotate(-18) scale(1.1)" stroke="#dc2626" strokeWidth="4" strokeLinejoin="round" opacity="0.32">
          <path d="M24 62C14 62 8 53 10 43C11 34 19 28 28 29C32 19 41 13 52 13C63 13 72 19 76 29C85 28 93 34 94 43C96 53 90 62 80 62V76H24V62Z" />
          <line x1="28" y1="64" x2="76" y2="64" />
        </g>

        {/* Desktop outer right fork silhouette */}
        <g transform="translate(1160, 150) rotate(20) scale(1.1)" fill="#b91c1c" opacity="0.34">
          <rect x="20" y="0" width="7" height="58" rx="3.5" />
          <rect x="33" y="0" width="7" height="58" rx="3.5" />
          <rect x="46" y="0" width="7" height="58" rx="3.5" />
          <rect x="59" y="0" width="7" height="58" rx="3.5" />
          <path d="M20 50C20 74 33 88 43 90V172C43 177 49 177 49 172V90C59 88 66 74 66 50H20Z" />
        </g>

        {/* Lower-left decorative leaf */}
        <g transform="translate(150, 560) rotate(-18) scale(1.1)" stroke="#dc2626" strokeWidth="3.5" fill="#7f0a0a" fillOpacity="0.4" opacity="0.4">
          <path d="M6 26C18 4 46 2 62 20C44 38 18 38 6 26Z" />
          <path d="M10 25C24 22 40 21 56 20" fill="none" />
        </g>

        {/* Right secondary chef hat outline (desktop balance) */}
        <g transform="translate(1210, 460) rotate(14) scale(0.9)" stroke="#dc2626" strokeWidth="4" strokeLinejoin="round" opacity="0.28">
          <path d="M24 62C14 62 8 53 10 43C11 34 19 28 28 29C32 19 41 13 52 13C63 13 72 19 76 29C85 28 93 34 94 43C96 53 90 62 80 62V76H24V62Z" />
          <line x1="28" y1="64" x2="76" y2="64" />
        </g>

        {/* Far-right leaf */}
        <g transform="translate(1050, 320) rotate(-28) scale(0.9)" stroke="#dc2626" strokeWidth="3.5" fill="#990808" fillOpacity="0.3" opacity="0.35">
          <path d="M6 26C18 4 46 2 62 20C44 38 18 38 6 26Z" />
        </g>
      </svg>

      {/* Bold crimson sweeping accent behind the bottom food plate */}
      <svg
        className="absolute bottom-0 left-0 right-0 w-full h-[36vh] pointer-events-none"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 190 Q 420 120 820 200 T 1440 90 L 1440 360 L 0 360 Z"
          fill="#c40808"
          opacity="0.65"
        />
      </svg>

      {/* Animated steam wisps rising from the Jollof plate */}
      <div className="absolute bottom-[25vh] left-1/2 -translate-x-1/2 w-[380px] max-w-[90vw] h-32 pointer-events-none flex justify-center gap-12">
        <div className="w-10 h-24 rounded-full bg-white/15 blur-xl animate-steam-1" />
        <div className="w-14 h-28 rounded-full bg-white/20 blur-xl animate-steam-2" />
        <div className="w-10 h-24 rounded-full bg-white/15 blur-xl animate-steam-3" />
      </div>

      {/* Real attached food plate image cropped strictly below the text line (zero 9:41 bar, zero ghost text) */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[680px] h-[33vh] min-h-[215px] max-h-[340px] pointer-events-none overflow-hidden">
        <img
          src={SPLASH_ASSET}
          alt="Steaming P-Taste Jollof rice and grilled chicken plate"
          className="w-full h-full object-cover object-[50%_98%] scale-[1.04]"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0%, transparent 18%, rgba(0,0,0,0.8) 38%, black 52%, black 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, transparent 18%, rgba(0,0,0,0.8) 38%, black 52%, black 100%)',
          }}
        />
      </div>

      {/* Clean full-width bottom white wave edge */}
      <svg
        className="absolute bottom-0 left-0 right-0 w-full h-14 sm:h-16 pointer-events-none"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 54 Q 360 80 720 42 T 1440 16 L 1440 80 L 0 80 Z"
          fill="#FFFFFF"
        />
      </svg>

      {/* Center brand emblem, typography, slogan & animated loader */}
      <div className="relative z-10 h-full flex flex-col items-center pt-[8.5vh] sm:pt-[9.5vh] px-6 text-center">
        <PTasteBadge size={126} ringed className="scale-90 sm:scale-100" />

        <h1 className="mt-4 font-display italic font-extrabold text-[44px] sm:text-[56px] leading-none tracking-tight text-white drop-shadow-md">
          P-Taste
        </h1>
        <p className="font-script text-[42px] sm:text-[54px] leading-[1.04] text-white mt-0.5 drop-shadow-md">
          Restaurant
        </p>

        {/* Golden brush swoosh underline */}
        <svg
          className="w-56 sm:w-64 h-4 mt-0.5 drop-shadow-sm"
          viewBox="0 0 260 18"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 15 Q 110 2 252 6"
            stroke="#f59e0b"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </svg>

        <p className="mt-3 text-base sm:text-lg font-medium text-white/95 tracking-wide">
          Good Food. Good Mood.
        </p>

        {/* Animated crisp circular spinner */}
        <div className="mt-6 sm:mt-7 flex flex-col items-center">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-[4.5px] border-white/25" />
            <div className="absolute inset-0 rounded-full border-[4.5px] border-transparent border-t-white border-l-white animate-ptaste-spin" />
          </div>
          <p className="mt-3.5 text-sm sm:text-[15px] font-medium text-white/90">
            Loading delicious experience...
          </p>
        </div>
      </div>

      {/* Subtle tap-to-enter skip button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismiss();
        }}
        className="absolute top-5 right-5 z-20 px-3.5 py-1.5 rounded-full bg-black/25 hover:bg-black/40 text-white text-xs font-medium backdrop-blur-sm transition-colors"
      >
        Skip
      </button>
    </div>
  );
}

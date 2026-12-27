import React from 'react';

interface PTasteBadgeProps {
  size?: number;
  className?: string;
  ringed?: boolean;
}

/** Circular P-Taste Restaurant chef hat + crossed spoon & fork emblem */
export function PTasteBadge({ size = 44, className = '', ringed = false }: PTasteBadgeProps) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-full flex items-center justify-center shrink-0 relative overflow-hidden ${
        ringed ? 'border-[2.5px] border-white shadow-xl' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background: ringed
            ? 'radial-gradient(circle at 35% 28%, #dc2626 0%, #b9090b 60%, #7f0000 100%)'
            : '#b9090b',
        }}
      />
      <svg
        viewBox="0 0 100 100"
        className="relative w-[78%] h-[78%] text-white"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Chef hat */}
        <path
          d="M31 44C23 44 18 38 19 31C20 24 26 20 33 21C36 14 42 10 50 10C58 10 64 14 67 21C74 20 80 24 81 31C82 38 77 44 69 44V52C69 54 67 55 65 55H35C33 55 31 54 31 52V44Z"
          fill="#FFFFFF"
          stroke="#4a0404"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M34 45H66"
          stroke="#b9090b"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Crossed spoon & fork */}
        <g transform="translate(50 74)">
          {/* Spoon handle */}
          <path
            d="M-21 12L17 -14"
            stroke="#FFFFFF"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <ellipse
            cx="-19"
            cy="-11"
            rx="7"
            ry="10"
            transform="rotate(-48 -19 -11)"
            fill="#FFFFFF"
            stroke="#4a0404"
            strokeWidth="1.6"
          />
          {/* Fork handle */}
          <path
            d="M21 12L-17 -14"
            stroke="#FFFFFF"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          {/* Fork head */}
          <g transform="rotate(48 19 -11)">
            <rect x="13" y="-20" width="12" height="10" rx="4" fill="#FFFFFF" stroke="#4a0404" strokeWidth="1.4" />
            <line x1="16" y1="-20" x2="16" y2="-13" stroke="#b9090b" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="19" y1="-20" x2="19" y2="-13" stroke="#b9090b" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="22" y1="-20" x2="22" y2="-13" stroke="#b9090b" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}

/** Full P-Taste Restaurant horizontal brand lockup used in headers */
export function PTasteWordmark({ className = '' }: { className?: string }) {
  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <PTasteBadge size={40} />
      <div className="flex flex-col leading-none">
        <span className="font-display font-extrabold text-[19px] tracking-tight text-[#b9090b] whitespace-nowrap">
          P-Taste
        </span>
        <span className="font-script text-[16px] text-[#7f0000] -mt-1 whitespace-nowrap">
          Restaurant
        </span>
      </div>
    </div>
  );
}

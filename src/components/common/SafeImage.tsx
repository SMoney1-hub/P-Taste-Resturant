import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { isSafeHttpUrl } from '../../utils/commerce';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const valid = src && isSafeHttpUrl(src) && !failed;

  if (!valid) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 border border-slate-200/70 ${className}`}
      >
        <UtensilsCrossed className="h-7 w-7 stroke-[1.5]" aria-hidden="true" />
        {fallbackLabel && (
          <span className="mt-2 px-3 text-center text-xs font-medium text-slate-500 line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

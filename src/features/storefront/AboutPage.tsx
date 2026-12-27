import React from 'react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../../contexts/PlatformContext';
import { SafeImage } from '../../components/common/SafeImage';

export function AboutPage() {
  const { activeRestaurant } = usePlatform();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
        <div className="md:col-span-6">
          <p className="text-xs font-medium text-slate-500">About</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {activeRestaurant.name}
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">{activeRestaurant.description}</p>
          <dl className="mt-8 space-y-4 border-t border-slate-200 pt-6 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Address</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{activeRestaurant.address}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Phone</dt>
              <dd className="mt-0.5 font-mono tabular-nums font-medium text-slate-900">{activeRestaurant.phone}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Opening Hours</dt>
              <dd className="mt-0.5 text-slate-700">{activeRestaurant.openingHoursNote}</dd>
            </div>
          </dl>
          <Link
            to="/menu"
            className="mt-8 inline-block px-6 py-3 text-sm font-semibold text-white rounded-lg hover:opacity-90"
            style={{ backgroundColor: activeRestaurant.primaryColor }}
          >
            Order from Menu
          </Link>
        </div>
        <div className="md:col-span-6">
          <SafeImage
            src={activeRestaurant.coverImageUrl}
            alt={activeRestaurant.name}
            fallbackLabel={activeRestaurant.name}
            className="w-full aspect-[4/3] object-cover rounded-xl"
          />
        </div>
      </div>
    </div>
  );
}

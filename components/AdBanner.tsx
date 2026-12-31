'use client';
import { useEffect, useState } from 'react';
import { LOCAL_ADS, LocalAd } from '@/lib/ads';

export default function AdBanner() {
  const [ad, setAd] = useState<LocalAd | null>(null);

  useEffect(() => {
    setAd(LOCAL_ADS[Math.floor(Math.random() * LOCAL_ADS.length)]);
  }, []);

  if (!ad) return null;

  return (
    <a
      href={ad.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block glass rounded-2xl p-4 mb-6 hover:border-indigo-500/40 transition-all"
    >
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-orange-500 flex items-center justify-center text-white text-xl font-bold">
          📱
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-indigo-400 font-semibold">{ad.badge || 'Tangazo'}</span>
          </div>
          <h3 className="text-sm font-bold">{ad.title}</h3>
          <p className="text-xs text-gray-400">{ad.description}</p>
        </div>
        <span className="text-xs text-gray-500">→</span>
      </div>
    </a>
  );
}

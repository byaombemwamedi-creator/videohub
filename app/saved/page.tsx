'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getSaved, toggleSaved, SavedVideo } from '@/lib/storage';

const BADGES: Record<string, { label: string; color: string }> = {
  youtube:     { label: 'YouTube',     color: '#FF0000' },
  vimeo:       { label: 'Vimeo',       color: '#1AB7EA' },
  dailymotion: { label: 'Dailymotion', color: '#0066DC' },
};

export default function SavedPage() {
  const [videos, setVideos] = useState<SavedVideo[]>([]);

  useEffect(() => {
    setVideos(getSaved());
  }, []);

  const remove = (v: SavedVideo) => {
    toggleSaved(v);
    setVideos(getSaved());
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      <h1 className="text-2xl font-bold mb-6">❤️ Zilizohifadhiwa</h1>

      {videos.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-gray-400 mb-4">Hujahifadhi video yoyote bado.</p>
          <Link href="/" className="text-indigo-400 underline text-sm">Tafuta video</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((v) => {
            const badge = BADGES[v.source] || { label: v.source, color: '#666' };
            const watchUrl =
              '/watch?source=' + v.source +
              '&id=' + v.id +
              '&title=' + encodeURIComponent(v.title) +
              '&channel=' + encodeURIComponent(v.channel);
            return (
              <div key={v.source + v.id} className="glass rounded-2xl overflow-hidden relative">
                <button
                  onClick={() => remove(v)}
                  className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-lg"
                  title="Ondoa"
                >
                  ❤️
                </button>
                <Link href={watchUrl} className="block">
                  <div className="relative">
                    <img src={v.thumbnail} alt={v.title} className="w-full aspect-video object-cover" />
                    <span
                      className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold"
                      style={{ backgroundColor: badge.color, color: 'white' }}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-semibold line-clamp-2">{v.title}</h3>
                    <p className="text-xs text-gray-400 mt-1 truncate">{v.channel}</p>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

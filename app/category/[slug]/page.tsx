'use client';
import { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const CATEGORIES: Record<string, { name: string; query: string; emoji: string }> = {
  elimu:      { name: 'Elimu',      query: 'elimu kiswahili',        emoji: '📚' },
  muziki:     { name: 'Muziki',     query: 'muziki wa kiswahili',    emoji: '🎵' },
  habari:     { name: 'Habari',     query: 'habari za kiswahili',    emoji: '📰' },
  michezo:    { name: 'Michezo',    query: 'mpira wa miguu',         emoji: '⚽' },
  watoto:     { name: 'Watoto',     query: 'katuni za watoto',       emoji: '🧸' },
};

const BADGES: Record<string, { label: string; color: string }> = {
  youtube:     { label: 'YouTube',     color: '#FF0000' },
  vimeo:       { label: 'Vimeo',       color: '#1AB7EA' },
  dailymotion: { label: 'Dailymotion', color: '#0066DC' },
  peertube:    { label: 'PeerTube',    color: '#00A86B' },
};

function CategoryContent() {
  const params = useParams();
  const slug = params.slug as string;
  const category = CATEGORIES[slug];

  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!category) { setLoading(false); return; }
    setLoading(true);
    fetch('/api/search?q=' + encodeURIComponent(category.query))
      .then((r) => r.json())
      .then((d) => setVideos(d.videos || []))
      .finally(() => setLoading(false));
  }, [category]);

  if (!category) {
    return <div className="p-10 text-center text-gray-400">Kundi hili halipo.</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      <div className="mb-8">
        <div className="text-5xl mb-3">{category.emoji}</div>
        <h1 className="text-3xl font-bold">{category.name}</h1>
        <p className="text-gray-400 text-sm mt-1">Video za {category.name.toLowerCase()}</p>
      </div>

      {loading ? (
        <p className="text-center text-gray-400 py-10">Inapakia...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((v: any) => {
            const badge = BADGES[v.source] || { label: v.source, color: '#666' };
            const watchUrl =
              '/watch?source=' + v.source +
              '&id=' + v.id +
              '&embed=' + encodeURIComponent(v.embedUrl || '') +
              '&title=' + encodeURIComponent(v.title) +
              '&channel=' + encodeURIComponent(v.channel);
            return (
              <Link key={v.source + v.id} href={watchUrl} className="glass rounded-2xl overflow-hidden block">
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
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function CategoryPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-gray-400">Inapakia...</div>}>
      <CategoryContent />
    </Suspense>
  );
}

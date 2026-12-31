'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

const BADGES: Record<string, { label: string; color: string }> = {
  youtube:     { label: 'YouTube',     color: '#FF0000' },
  vimeo:       { label: 'Vimeo',       color: '#1AB7EA' },
  dailymotion: { label: 'Dailymotion', color: '#0066DC' },
};

function SearchContent() {
  const sp = useSearchParams();
  const initialQ = sp.get('q') || 'kiswahili';
  const [q, setQ] = useState(initialQ);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async (query: string) => {
    setLoading(true);
    const res = await fetch('/api/search?q=' + encodeURIComponent(query));
    const data = await res.json();
    setVideos(data.videos || []);
    setLoading(false);
  };

  useEffect(() => { load(initialQ); }, [initialQ]);

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      <h1 className="text-2xl font-bold mb-4">
        Matokeo ya: <span className="text-indigo-400">"{q}"</span>
      </h1>

      <form onSubmit={(e) => { e.preventDefault(); load(q); }} className="mb-6 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none"
        />
        <button className="px-6 py-3 rounded-2xl bg-indigo-500 font-semibold text-sm">Tafuta</button>
      </form>

      {loading ? (
        <p className="text-center text-gray-400 py-10">Inapakia...</p>
      ) : videos.length === 0 ? (
        <p className="text-center text-gray-400 py-10">Hakuna video</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((v: any) => {
            const badge = BADGES[v.source] || { label: v.source, color: '#666' };
            const watchUrl =
              '/watch?source=' + v.source +
              '&id=' + v.id +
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

export default function SearchPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center text-gray-400">Inapakia...</p>}>
      <SearchContent />
    </Suspense>
  );
}

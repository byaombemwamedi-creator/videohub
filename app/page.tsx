'use client';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import AdBanner from '@/components/AdBanner';
import { isSaved, toggleSaved } from '@/lib/storage';
import { saveHomeCache, loadHomeCache } from '@/lib/cache';
import { LANGUAGES, loadLang, saveLang } from '@/lib/languages';

type Video = {
  id: string;
  source: string;
  title: string;
  thumbnail: string;
  channel: string;
  embedUrl?: string;
};

const BADGES: Record<string, { label: string; color: string }> = {
  youtube:     { label: 'YouTube',     color: '#FF0000' },
  vimeo:       { label: 'Vimeo',       color: '#1AB7EA' },
  dailymotion: { label: 'Dailymotion', color: '#0066DC' },
  peertube:    { label: 'PeerTube',    color: '#00A86B' },
};

const CATEGORIES = [
  { slug: 'elimu',   label: 'Elimu' },
  { slug: 'muziki',  label: 'Muziki' },
  { slug: 'habari',  label: 'Habari' },
  { slug: 'michezo', label: 'Michezo' },
  { slug: 'watoto',  label: 'Watoto' },
];

export default function Home() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [q, setQ] = useState('kiswahili');
  const [source, setSource] = useState('all');
  const [page, setPage] = useState(1);
  const [lang, setLang] = useState('sw');
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const booted = useRef(false);

  const fetchVideos = async (query: string, src: string, p: number) => {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&max=15&page=${p}`);
    const data = await res.json();
    let list: Video[] = data.videos || [];
    if (src !== 'all') list = list.filter((v) => v.source === src);
    return list;
  };

  const load = async (query: string, src: string, resetPage = true) => {
    setLoading(true);
    if (resetPage) setPage(1);
    const list = await fetchVideos(query, src, 1);
    setVideos(list);
    saveHomeCache({ q: query, source: src, videos: list });
    setLoading(false);
  };

  const loadMore = async () => {
    setLoadingMore(true);
    const nextPage = page + 1;
    const more = await fetchVideos(q, source, nextPage);
    const existing = new Set(videos.map((v) => v.source + '-' + v.id));
    const fresh = more.filter((v) => !existing.has(v.source + '-' + v.id));
    setVideos([...videos, ...fresh]);
    setPage(nextPage);
    setLoadingMore(false);
  };

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    const savedLang = loadLang();
    setLang(savedLang);
    const langObj = LANGUAGES.find((l) => l.code === savedLang);
    const defaultQuery = langObj ? langObj.searchWord : 'kiswahili';
    const cached = loadHomeCache();
    if (cached && Array.isArray(cached.videos) && cached.videos.length > 0) {
      setQ(cached.q);
      setSource(cached.source);
      setVideos(cached.videos);
      setLoading(false);
      fetchVideos(cached.q, cached.source, 1).then((list) => {
        setVideos(list);
        saveHomeCache({ q: cached.q, source: cached.source, videos: list });
      });
    } else {
      setQ(defaultQuery);
      load(defaultQuery, source);
    }
  }, []);

  useEffect(() => {
    const s = new Set<string>();
    videos.forEach((v) => {
      if (isSaved(v.source, v.id)) s.add(v.source + '-' + v.id);
    });
    setSavedIds(s);
  }, [videos]);

  const handleToggle = (e: React.MouseEvent, v: Video) => {
    e.preventDefault();
    e.stopPropagation();
    const nowSaved = toggleSaved({
      id: v.id,
      source: v.source,
      title: v.title,
      thumbnail: v.thumbnail,
      channel: v.channel,
    });
    const key = v.source + '-' + v.id;
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (nowSaved) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const changeLang = (code: string) => {
    setLang(code);
    saveLang(code);
    const langObj = LANGUAGES.find((l) => l.code === code);
    if (langObj) {
      setQ(langObj.searchWord);
      load(langObj.searchWord, source);
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 max-w-6xl mx-auto">
      <section className="text-center mb-8">
        <h2 className="text-3xl sm:text-4xl font-black mb-2 leading-tight">
          Tafuta video{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
            kutoka kila kona
          </span>
        </h2>
        <p className="text-sm text-gray-400">YouTube · Vimeo · Dailymotion · PeerTube</p>
      </section>

      <form onSubmit={(e) => { e.preventDefault(); load(q, source); }} className="mb-4 flex flex-col sm:flex-row gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tafuta video..."
          className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 focus:border-indigo-500 outline-none text-sm"
        />
        <select
          value={lang}
          onChange={(e) => changeLang(e.target.value)}
          className="px-3 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} className="bg-[#0a0a0f]">
              {l.emoji} {l.name}
            </option>
          ))}
        </select>
        <button className="px-6 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-600 font-semibold text-sm transition-colors">
          Tafuta
        </button>
      </form>

      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={`/category/${c.slug}`}
            className="px-4 py-2 rounded-full glass text-xs font-medium hover:bg-indigo-500/20 transition-all"
          >
            {c.label}
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {['all', 'youtube', 'vimeo', 'dailymotion', 'peertube'].map((s) => (
          <button
            key={s}
            onClick={() => { setSource(s); load(q, s); }}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
              source === s ? 'bg-indigo-500 text-white' : 'glass hover:bg-white/10'
            }`}
          >
            {s === 'all' ? 'Zote' : BADGES[s]?.label || s}
          </button>
        ))}
      </div>

      <AdBanner />
      {loading ? (
        <p className="text-center text-gray-400 py-10">Inapakia...</p>
      ) : videos.length === 0 ? (
        <p className="text-center text-gray-400 py-10">Hakuna video</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map((v) => {
              const badge = BADGES[v.source] || { label: v.source, color: '#666' };
              const key = v.source + '-' + v.id;
              const saved = savedIds.has(key);
              const watchUrl =
                '/watch?source=' + v.source +
                '&id=' + v.id +
                '&embed=' + encodeURIComponent(v.embedUrl || '') +
                '&title=' + encodeURIComponent(v.title) +
                '&channel=' + encodeURIComponent(v.channel);
              return (
                <div
                  key={key}
                  className="glass rounded-2xl overflow-hidden relative hover:border-indigo-500/40 hover:-translate-y-1 transition-all duration-300"
                >
                  <button
                    onClick={(e) => handleToggle(e, v)}
                    className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-lg"
                  >
                    {saved ? '❤️' : '🤍'}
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

          <div className="text-center mt-8">
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="px-6 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-600 font-semibold text-sm disabled:opacity-50"
            >
              {loadingMore ? 'Inapakia...' : 'Pakia Zaidi'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

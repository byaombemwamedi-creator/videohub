'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, ChevronUp, ChevronDown, AlertCircle } from 'lucide-react';
import Link from 'next/link';

const EMBED: Record<string, (id: string) => string> = {
  youtube: (id) => `https://www.youtube-nocookie.com/embed/${id}`,
  vimeo: (id) => `https://player.vimeo.com/video/${id}`,
  dailymotion: (id) => `https://www.dailymotion.com/embed/video/${id}`,
  peertube: (id) => `https://framatube.org/videos/embed/${id}`,
};

const ORIGINAL: Record<string, (id: string) => string> = {
  youtube: (id) => `https://www.youtube.com/watch?v=${id}`,
  vimeo: (id) => `https://vimeo.com/${id}`,
  dailymotion: (id) => `https://www.dailymotion.com/video/${id}`,
  peertube: (id) => `https://framatube.org/w/${id}`,
};

const BADGES: Record<string, { label: string; color: string }> = {
  youtube:     { label: 'YouTube',     color: '#FF0000' },
  vimeo:       { label: 'Vimeo',       color: '#1AB7EA' },
  dailymotion: { label: 'Dailymotion', color: '#0066DC' },
  peertube:    { label: 'PeerTube',    color: '#00A86B' },
};

function WatchContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const source = sp.get('source') || 'youtube';
  const id = sp.get('id') || '';
  const embedParam = sp.get('embed') || '';
  const title = sp.get('title') || 'Video';
  const channel = sp.get('channel') || '';

  const [related, setRelated] = useState<any[]>([]);
  const [loadingRelated, setLoadingRelated] = useState(true);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerTimeout, setPlayerTimeout] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const touchStartY = useRef<number | null>(null);

  const embedUrl = embedParam || EMBED[source]?.(id) || '';
  const originalUrl = ORIGINAL[source]?.(id) || '#';

  useEffect(() => {
    setPlayerReady(false);
    setPlayerTimeout(false);
    const timer = setTimeout(() => {
      if (!playerReady) setPlayerTimeout(true);
    }, 8000);
    return () => clearTimeout(timer);
  }, [embedUrl]);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 120) setIsScrolled(true);
      else setIsScrolled(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!channel && !title) return;
    setLoadingRelated(true);
    const q = channel || title.split(' ').slice(0, 4).join(' ');
    fetch('/api/search?q=' + encodeURIComponent(q))
      .then((r) => r.json())
      .then((d) => {
        const list = (d.videos || []).filter(
          (v: any) => !(v.source === source && v.id === id)
        );
        setRelated(list.slice(0, 12));
      })
      .finally(() => setLoadingRelated(false));
  }, [source, id, channel, title]);

  const goToVideo = (v: any) => {
    if (!v) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    router.push(
      '/watch?source=' + v.source +
      '&id=' + v.id +
      '&embed=' + encodeURIComponent(v.embedUrl || '') +
      '&title=' + encodeURIComponent(v.title) +
      '&channel=' + encodeURIComponent(v.channel)
    );
  };

  const goNext = () => {
    if (related.length > 0) goToVideo(related[0]);
  };

  const goPrev = () => {
    if (typeof window !== 'undefined') {
      if (window.history.length > 1) router.back();
      else router.push('/');
    }
  };

  // Swipe hanya kwenye sehemu ya video zinazofanana (si ndani ya iframe)
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const endY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - endY;
    if (Math.abs(diff) > 120) {
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartY.current = null;
  };

  if (!id) {
    return (
      <div className="p-10 text-center text-gray-400">
        Video haikupatikana.{' '}
        <Link href="/" className="text-indigo-400 underline">Rudi nyumbani</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6">
      {/* Sticky player wakati wa scroll */}
      {isScrolled && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-black/95 backdrop-blur-xl border-b border-white/10 p-2">
          <div className="max-w-5xl mx-auto flex items-center gap-2">
            <div className="w-28 sm:w-40 aspect-video rounded-lg overflow-hidden glass shrink-0">
              <iframe
                src={embedUrl}
                title={title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold line-clamp-2">{title}</p>
              {channel && <p className="text-[10px] text-gray-400 truncate">{channel}</p>}
            </div>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-3 py-1.5 rounded-lg glass text-xs shrink-0"
            >
              Juu
            </button>
          </div>
        </div>
      )}

      <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-4">
        <ArrowLeft className="w-4 h-4" /> Nyuma
      </Link>

      <div className="relative">
        <div className="aspect-video rounded-2xl overflow-hidden glass mb-4 relative">
          <iframe
            src={embedUrl}
            title={title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            onLoad={() => setPlayerReady(true)}
          />

          {!playerReady && !playerTimeout && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 pointer-events-none">
              <p className="text-gray-300 text-sm">Inapakia video...</p>
            </div>
          )}

          {playerTimeout && !playerReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 p-4 text-center">
              <AlertCircle className="w-8 h-8 text-orange-400 mb-2" />
              <p className="text-sm text-gray-300 mb-3">
                Video hii inaweza isicheze kwenye app. Jaribu kwenye jukwaa la asili.
              </p>
              <a
                href={originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-indigo-500 text-sm font-medium"
              >
                Tazama kwenye {BADGES[source]?.label || source}
              </a>
            </div>
          )}
        </div>

        <div className="hidden sm:flex flex-col gap-2 absolute top-2 right-2">
          <button
            onClick={goPrev}
            className="w-10 h-10 rounded-full bg-black/70 hover:bg-indigo-500 flex items-center justify-center"
            title="Iliyopita"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            onClick={goNext}
            disabled={related.length === 0}
            className="w-10 h-10 rounded-full bg-black/70 hover:bg-indigo-500 disabled:opacity-40 flex items-center justify-center"
            title="Inayofuata"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex sm:hidden gap-2 mb-4">
        <button
          onClick={goPrev}
          className="flex-1 py-2.5 rounded-xl glass text-sm flex items-center justify-center gap-1"
        >
          <ChevronUp className="w-4 h-4" /> Iliyopita
        </button>
        <button
          onClick={goNext}
          disabled={related.length === 0}
          className="flex-1 py-2.5 rounded-xl bg-indigo-500 text-sm flex items-center justify-center gap-1 disabled:opacity-40"
        >
          Inayofuata <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      <h1 className="text-xl font-bold mb-2">{title}</h1>
      {channel && <p className="text-sm text-gray-400 mb-4">{channel}</p>}

      <a
        href={originalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-sm font-medium mb-10"
      >
        <ExternalLink className="w-4 h-4" />
        Tazama kwenye jukwaa la asili
      </a>

      {/* Sehemu ya video zinazofanana — swipe hapa tu */}
      <section
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="pt-4"
      >
        <h2 className="text-lg font-bold mb-4">Video zinazofanana</h2>
        {loadingRelated ? (
          <p className="text-gray-400 text-sm">Inapakia...</p>
        ) : related.length === 0 ? (
          <p className="text-gray-400 text-sm">Hakuna video zinazofanana.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {related.map((v) => {
              const badge = BADGES[v.source] || { label: v.source, color: '#666' };
              return (
                <button
                  key={v.source + '-' + v.id}
                  onClick={() => goToVideo(v)}
                  className="glass rounded-2xl overflow-hidden text-left hover:border-indigo-500/40 hover:-translate-y-1 transition-all duration-300"
                >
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
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function WatchPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-gray-400">Inapakia...</div>}>
      <WatchContent />
    </Suspense>
  );
}

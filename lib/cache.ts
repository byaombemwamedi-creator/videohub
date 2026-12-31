const KEY = 'videohub_cache_v1';

export type CachedHome = {
  q: string;
  source: string;
  videos: any[];
  savedAt: number;
};

export function saveHomeCache(data: { q: string; source: string; videos: any[] }) {
  if (typeof window === 'undefined') return;
  try {
    const payload: CachedHome = { ...data, savedAt: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(payload));
  } catch {}
}

export function loadHomeCache(): CachedHome | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export type SavedVideo = {
  id: string;
  source: string;
  title: string;
  thumbnail: string;
  channel: string;
};

const KEY = 'videohub_saved';

export function getSaved(): SavedVideo[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function isSaved(source: string, id: string): boolean {
  return getSaved().some((v) => v.source === source && v.id === id);
}

export function toggleSaved(video: SavedVideo): boolean {
  const list = getSaved();
  const idx = list.findIndex((v) => v.source === video.source && v.id === video.id);
  if (idx >= 0) {
    list.splice(idx, 1);
    localStorage.setItem(KEY, JSON.stringify(list));
    return false;
  } else {
    list.unshift(video);
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  }
}

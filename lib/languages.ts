export const LANGUAGES = [
  { code: 'sw', name: 'Kiswahili',  searchWord: 'kiswahili',  emoji: '🇹🇿' },
  { code: 'en', name: 'English',    searchWord: 'english',    emoji: '🇬🇧' },
  { code: 'fr', name: 'Français',   searchWord: 'français',   emoji: '🇫🇷' },
  { code: 'ar', name: 'Arabic',     searchWord: 'arabic',     emoji: '🇸🇦' },
  { code: 'hi', name: 'Hindi',      searchWord: 'hindi',      emoji: '🇮🇳' },
];

const LANG_KEY = 'videohub_lang';

export function saveLang(code: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LANG_KEY, code);
}

export function loadLang(): string {
  if (typeof window === 'undefined') return 'sw';
  return localStorage.getItem(LANG_KEY) || 'sw';
}

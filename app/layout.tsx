import type { Metadata, Viewport } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'VideoHub — Video kutoka kila kona',
  description: 'Tafuta video kutoka YouTube, Vimeo, Dailymotion na PeerTube.',
  manifest: '/manifest.json',
  icons: { icon: '/logo.svg', apple: '/logo.svg' },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'VideoHub' },
};

export const viewport: Viewport = {
  themeColor: '#6366f1',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sw">
      <body className="min-h-screen flex flex-col">
        <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-xl">
          <nav className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-orange-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <span className="text-white text-lg">▶</span>
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                Video<span className="text-indigo-400">Hub</span>
              </span>
            </Link>
            <div className="flex items-center gap-4 text-sm">
              <Link href="/" className="text-gray-300 hover:text-white">Nyumbani</Link>
              <Link href="/search?q=kiswahili" className="text-gray-300 hover:text-white">Tafuta</Link>
              <Link href="/studio" className="text-gray-300 hover:text-white font-semibold text-indigo-400">🎬 Studio</Link>
              <Link href="/saved" className="text-gray-300 hover:text-white">❤️</Link>
            </div>
          </nav>
        </header>

        <main className="flex-1 relative z-10">{children}</main>

        <footer className="border-t border-white/5 py-6 mt-10 relative z-10">
          <div className="max-w-6xl mx-auto px-4 text-center text-xs text-gray-500">
            <p>VideoHub © 2026 — Video kutoka majukwaa rasmi</p>
            <p className="mt-1">Video zote zinamilikiwa na wamiliki wao. Tunatumia API rasmi tu.</p>
          </div>
        </footer>

        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function(){});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}

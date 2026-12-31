import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || 'kiswahili';
  const max = req.nextUrl.searchParams.get('max') || '15';
  const page = req.nextUrl.searchParams.get('page') || '1';
  const debug = req.nextUrl.searchParams.get('debug') === '1';
  const base = req.nextUrl.origin;

  const sources = ['dailymotion', 'youtube', 'vimeo', 'peertube'];
  const results = await Promise.allSettled(
    sources.map((s) =>
      fetch(`${base}/api/${s}?q=${encodeURIComponent(q)}&max=${max}&page=${page}`)
        .then((r) => r.json())
        .then((data) => ({ source: s, data }))
    )
  );

  const videos: any[] = [];
  const debugInfo: any = {};

  results.forEach((r, i) => {
    const src = sources[i];
    if (r.status === 'fulfilled') {
      const d = r.value.data;
      const list = Array.isArray(d.videos) ? d.videos : [];
      videos.push(...list);
      debugInfo[src] = { count: list.length, error: d.error || null };
    } else {
      debugInfo[src] = { count: 0, error: String(r.reason) };
    }
  });

  videos.sort(() => Math.random() - 0.5);

  if (debug) {
    return NextResponse.json({ videos, debug: debugInfo });
  }
  return NextResponse.json({ videos });
}

import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || 'kiswahili';
  const max = req.nextUrl.searchParams.get('max') || '15';
  const page = req.nextUrl.searchParams.get('page') || '1';
  const base = req.nextUrl.origin;

  const results = await Promise.allSettled([
    fetch(`${base}/api/dailymotion?q=${encodeURIComponent(q)}&max=${max}&page=${page}`).then(r => r.json()),
    fetch(`${base}/api/youtube?q=${encodeURIComponent(q)}&max=15`).then(r => r.json()),
    fetch(`${base}/api/vimeo?q=${encodeURIComponent(q)}`).then(r => r.json()),
    fetch(`${base}/api/peertube?q=${encodeURIComponent(q)}&max=${max}`).then(r => r.json()),
  ]);

  const videos = results.flatMap((r) =>
    r.status === 'fulfilled' && Array.isArray(r.value.videos) ? r.value.videos : []
  );
  videos.sort(() => Math.random() - 0.5);

  return NextResponse.json({ videos });
}

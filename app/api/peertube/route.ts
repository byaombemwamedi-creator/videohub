import { NextRequest, NextResponse } from 'next/server';

// PeerTube instances za umma (open-source)
const INSTANCES = [
  'https://framatube.org',
  'https://tilvids.com',
  'https://diode.zone',
];

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || 'kiswahili';
  const max = Number(req.nextUrl.searchParams.get('max') || '10');

  const results = await Promise.allSettled(
    INSTANCES.map(async (instance) => {
      const url = new URL('/api/v1/search/videos', instance);
      url.searchParams.set('search', q);
      url.searchParams.set('count', String(Math.ceil(max / INSTANCES.length)));
      const res = await fetch(url.toString());
      const data = await res.json();
      return (data.data || []).map((v: any) => ({
        id: v.uuid,
        source: 'peertube',
        title: v.name,
        description: v.description || '',
        thumbnail: v.thumbnailPath ? instance + v.thumbnailPath : '',
        channel: v.channel?.displayName || v.account?.displayName || '',
        duration: String(v.duration),
        views: v.views,
        publishedAt: v.publishedAt,
        url: v.url,
        embedUrl: instance + '/videos/embed/' + v.uuid,
      }));
    })
  );

  const videos = results.flatMap((r) =>
    r.status === 'fulfilled' && Array.isArray(r.value) ? r.value : []
  );

  return NextResponse.json({ videos });
}

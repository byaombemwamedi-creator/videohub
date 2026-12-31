import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || 'education';
  const token = process.env.VIMEO_ACCESS_TOKEN;
  if (!token) return NextResponse.json({ videos: [] });

  const url = new URL('https://api.vimeo.com/videos');
  url.searchParams.set('query', q);
  url.searchParams.set('per_page', '15');

  try {
    const res = await fetch(url.toString(), {
      headers: { Authorization: 'Bearer ' + token },
    });
    const data = await res.json();
    const videos = (data.data || []).map((v: any) => {
      const id = v.uri.split('/').pop();
      return {
        id,
        source: 'vimeo',
        title: v.name,
        thumbnail: v.pictures?.sizes?.find((s: any) => s.width > 500)?.link || v.pictures?.base_link,
        channel: v.user?.name,
        url: v.link,
        embedUrl: 'https://player.vimeo.com/video/' + id,
      };
    });
    return NextResponse.json({ videos });
  } catch (e: any) {
    return NextResponse.json({ videos: [], error: e.message });
  }
}

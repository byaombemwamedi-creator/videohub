import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || 'kiswahili';
  const max = req.nextUrl.searchParams.get('max') || '20';
  const page = req.nextUrl.searchParams.get('page') || '1';

  const url = new URL('https://api.dailymotion.com/videos');
  url.searchParams.set('search', q);
  url.searchParams.set('limit', max);
  url.searchParams.set('page', page);
  url.searchParams.set('fields', 'id,title,description,thumbnail_480_url,owner.screenname,duration,views_total,created_time,url');

  try {
    const res = await fetch(url.toString());
    const data = await res.json();
    const videos = (data.list || []).map((v: any) => ({
      id: v.id,
      source: 'dailymotion',
      title: v.title,
      description: v.description || '',
      thumbnail: v.thumbnail_480_url,
      channel: v['owner.screenname'],
      duration: String(v.duration),
      views: v.views_total,
      publishedAt: v.created_time ? new Date(v.created_time * 1000).toISOString() : undefined,
      url: `https://www.dailymotion.com/video/${v.id}`,
      embedUrl: `https://www.dailymotion.com/embed/video/${v.id}`,
    }));
    return NextResponse.json({ videos });
  } catch (e: any) {
    return NextResponse.json({ videos: [], error: e.message });
  }
}

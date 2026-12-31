import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || 'kiswahili';
  const max = req.nextUrl.searchParams.get('max') || '15';
  const key = process.env.YOUTUBE_API_KEY;

  if (!key) {
    return NextResponse.json({ videos: [], error: 'YOUTUBE_API_KEY haipo kwenye environment' });
  }

  const url = new URL('https://www.googleapis.com/youtube/v3/search');
  url.searchParams.set('part', 'snippet');
  url.searchParams.set('q', q);
  url.searchParams.set('type', 'video');
  url.searchParams.set('maxResults', max);
  url.searchParams.set('key', key);

  try {
    const res = await fetch(url.toString());
    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json({
        videos: [],
        error: data.error?.message || 'YouTube API error',
        code: data.error?.code,
      }, { status: res.status });
    }

    const videos = (data.items || []).map((it: any) => ({
      id: it.id.videoId,
      source: 'youtube',
      title: it.snippet.title,
      thumbnail: it.snippet.thumbnails.high?.url || it.snippet.thumbnails.medium?.url,
      channel: it.snippet.channelTitle,
      url: 'https://www.youtube.com/watch?v=' + it.id.videoId,
      embedUrl: 'https://www.youtube-nocookie.com/embed/' + it.id.videoId,
    }));

    return NextResponse.json({ videos });
  } catch (e: any) {
    return NextResponse.json({ videos: [], error: e.message }, { status: 500 });
  }
}

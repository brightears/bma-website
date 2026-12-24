import { musicMenuDocument } from '@/components/music-menu/document';

export async function GET(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  if ((await params).locale !== 'en') {
    const url = new URL(request.url);
    url.pathname = '/en/music-menu/';
    return Response.redirect(url, 307);
  }
  // A standalone document, like The First Song: no site audio, chat or analytics.
  return new Response(musicMenuDocument, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}

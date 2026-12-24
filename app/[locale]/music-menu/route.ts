import { musicMenuDocument } from '@/components/music-menu/document';

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  if ((await params).locale !== 'en') {
    // Keep this relative: behind Render's proxy, request.url is the internal localhost address.
    return new Response(null, { status: 307, headers: { Location: '/en/music-menu/' } });
  }
  // A standalone document, like The First Song: no site audio, chat or analytics.
  return new Response(musicMenuDocument, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}

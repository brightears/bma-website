import { selectOccasion } from '@/lib/music-lab';
import { renderFirstSong } from '@/components/music-lab/first-song';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const url = new URL(request.url);
  if ((await params).locale !== 'en') {
    url.pathname = '/en/first-song/';
    return Response.redirect(url, 307);
  }
  const occasion = selectOccasion(Date.now(), url.searchParams.get('event'));
  // A standalone document keeps the rehearsal isolated from the site audio,
  // chat, analytics and locale layout. Links here use a full navigation.
  return new Response(renderFirstSong(occasion), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' },
  });
}

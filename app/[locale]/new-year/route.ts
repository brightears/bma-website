import { newYearDocument } from '@/components/new-year/document';

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  if ((await params).locale !== 'en') {
    // Keep this relative: behind Render's proxy, request.url is the internal localhost address.
    return new Response(null, { status: 307, headers: { Location: '/en/new-year/' } });
  }
  // A standalone document, like The Music Menu: no site audio, chat or analytics.
  return new Response(newYearDocument, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}

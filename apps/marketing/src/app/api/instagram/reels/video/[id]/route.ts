// Streams a reel through this site: Instagram's media_url is a signed link that expires and its CDN refuses cross-site playback (CORP same-origin), so each request resolves a fresh link server-side and passes the bytes, ranges included, back from our own origin.

import { resolveReelVideoUrl } from '@/lib/instagram';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^\d{5,25}$/.test(id)) return new Response('Bad reel id', { status: 400 });

  const mediaUrl = await resolveReelVideoUrl(id);
  if (!mediaUrl) return new Response('Not found', { status: 404 });

  const range = request.headers.get('range');
  let upstream: Response;
  try {
    upstream = await fetch(mediaUrl, { headers: range ? { Range: range } : undefined, cache: 'no-store' });
  } catch (error) {
    console.error(`[reels] CDN fetch failed for ${id}:`, (error as Error).message);
    return new Response('Upstream failed', { status: 502 });
  }
  if (!upstream.ok || !upstream.body) return new Response('Upstream failed', { status: 502 });

  const headers = new Headers({
    'Content-Type': upstream.headers.get('content-type') ?? 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=3600, s-maxage=86400',
  });
  for (const header of ['content-length', 'content-range']) {
    const value = upstream.headers.get(header);
    if (value) headers.set(header, value);
  }

  return new Response(upstream.body, { status: upstream.status, headers });
}

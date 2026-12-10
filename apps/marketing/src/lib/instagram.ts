// Server-only Instagram feed: an Instagram-login token (IG…) reads graph.instagram.com/me, a Facebook or system-user token (EAA…) reads graph.facebook.com/{INSTAGRAM_ACCOUNT_ID}; any failure returns an empty feed and the section hides itself.

import 'server-only';

export interface InstagramPost {
  id: string;
  imageUrl: string;
  videoUrl?: string;
  permalink: string;
  caption: string;
  kind: 'image' | 'video' | 'carousel';
  postedAt: string;
}

export interface InstagramFeed {
  username: string;
  profileUrl: string;
  posts: InstagramPost[];
  problem?: string;
}

interface MediaItem {
  id: string;
  caption?: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
}

const GRAPH_VERSION = 'v21.0';
const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
const REFRESH_SECONDS = 1800;

function mediaEndpoint(token: string): string | null {
  if (token.startsWith('IG')) return `https://graph.instagram.com/${GRAPH_VERSION}/me/media`;
  const accountId = process.env.INSTAGRAM_ACCOUNT_ID?.trim();
  return accountId ? `https://graph.facebook.com/${GRAPH_VERSION}/${accountId}/media` : null;
}

export async function getInstagramFeed(limit = 9): Promise<InstagramFeed> {
  const username = (process.env.INSTAGRAM_USERNAME ?? '').replace(/^@/, '').trim();
  const profileUrl = username ? `https://www.instagram.com/${username}/` : 'https://www.instagram.com/';
  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  const empty = (problem: string): InstagramFeed => ({ username, profileUrl, posts: [], problem });

  if (!token) return empty('INSTAGRAM_ACCESS_TOKEN is empty in apps/marketing/.env.local.');

  const endpoint = mediaEndpoint(token);
  if (!endpoint) {
    return empty('This is a Facebook/system-user token (EAA…). Add INSTAGRAM_ACCOUNT_ID (the Instagram account ID from Meta’s API setup) to apps/marketing/.env.local.');
  }

  try {
    const url = `${endpoint}?fields=${FIELDS}&limit=${limit}&access_token=${encodeURIComponent(token)}`;
    const res = await fetch(url, { next: { revalidate: REFRESH_SECONDS, tags: ['instagram'] } });
    if (!res.ok) {
      const body = await res.text();
      console.error('[instagram] feed request failed:', res.status, body.slice(0, 300));
      return empty(`Instagram replied ${res.status}. The token may be expired, revoked or missing the instagram_basic permission.`);
    }

    const json = (await res.json()) as { data?: MediaItem[] };
    const posts = (json.data ?? [])
      .map((m): InstagramPost | null => {
        const imageUrl = m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url;
        if (!imageUrl) return null;
        return {
          id: m.id,
          imageUrl,
          videoUrl: m.media_type === 'VIDEO' ? m.media_url : undefined,
          permalink: m.permalink,
          caption: (m.caption ?? '').trim(),
          kind: m.media_type === 'VIDEO' ? 'video' : m.media_type === 'CAROUSEL_ALBUM' ? 'carousel' : 'image',
          postedAt: m.timestamp,
        };
      })
      .filter((p): p is InstagramPost => p !== null);

    return { username, profileUrl, posts };
  } catch (error) {
    console.error('[instagram] feed request threw:', error);
    return empty('Could not reach Instagram.');
  }
}

export async function resolveReelVideoUrl(id: string): Promise<string | null> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  if (!token) return null;
  const host = token.startsWith('IG') ? 'graph.instagram.com' : 'graph.facebook.com';
  try {
    const res = await fetch(`https://${host}/${GRAPH_VERSION}/${id}?fields=media_url&access_token=${encodeURIComponent(token)}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = (await res.json()) as { media_url?: string };
    return json.media_url ?? null;
  } catch {
    return null;
  }
}

export async function getInstagramReels(count = 3): Promise<InstagramFeed> {
  const feed = await getInstagramFeed(25);
  const reels = feed.posts.filter((p) => p.kind === 'video' && p.videoUrl).slice(0, count);
  if (reels.length === 0 && !feed.problem) return { ...feed, posts: [], problem: 'No reels found on the Instagram account yet.' };
  return { ...feed, posts: reels };
}

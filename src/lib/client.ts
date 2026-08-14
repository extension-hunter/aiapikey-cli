import { getApiKey, getBaseUrl } from './config.js';

/**
 * HTTP client for the AI API Key /v1/* endpoints.
 * Covers all 18 endpoints (14 X + 4 Reddit). All GET.
 * Types synced with apps/unified-api/src/lib/upstreams/types.ts.
 */

export class ApiError extends Error {
  constructor(message: string, readonly statusCode: number, readonly code: string) {
    super(message);
  }
}

function getHeaders(): Record<string, string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Not authenticated. Run `aiapikey login` first, or set AIAPIKEY_API_KEY env var.');
  }
  return { Authorization: `Bearer ${apiKey}` };
}

async function request<T>(path: string, params?: Record<string, string | number | undefined>): Promise<T> {
  const url = new URL(getBaseUrl() + path);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
    }
  }
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) {
    let code = 'error';
    let message = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      code = body?.error?.code ?? code;
      message = body?.error?.message ?? message;
    } catch {}
    throw new ApiError(message, res.status, code);
  }
  return res.json() as Promise<T>;
}

// ============ Types (synced with unified-api upstreams/types.ts) ============

export interface Tweet {
  id: string;
  url: string;
  text: string;
  createdAt: string;
  language: string;
  author: {
    name: string;
    screenName: string;
    avatar: string;
    followers: number;
    verified: boolean;
  };
  metrics: {
    bookmarks: number;
    favorites: number;
    quotes: number;
    replies: number;
    retweets: number;
    views: number;
  };
  hashtags: string[];
  mentions: string[];
}

export interface XUser {
  id: string;
  name: string;
  screenName: string;
  avatar: string;
  followers: number;
  verified: boolean;
  bio: string;
  createdAt: string;
}

export interface XFollowUser {
  id: string;
  screenName: string;
  name: string;
  avatar: string;
  bio: string;
  followers: number;
  following: number;
  tweets: number;
  verified: boolean;
  createdAt: string;
}

export interface XTrend {
  name: string;
  context: string;
}

/** Flat thread item — no tweet wrapper, no id. */
export interface XThreadItem {
  text: string;
  createdAt: string;
  metrics: {
    bookmarks: number;
    favorites: number;
    quotes: number;
    replies: number;
    retweets: number;
    views: number;
  };
}

// ============ X / Twitter (14 endpoints) ============

export async function searchX(
  query: string,
  searchType: 'Top' | 'Latest' | 'Media' | 'People' | 'Lists' = 'Latest',
  cursor?: string,
): Promise<{ query: string; searchType: string; tweets: Tweet[]; nextCursor?: string; previousCursor?: string }> {
  return request('/v1/x/search', { query, searchType, cursor });
}

export async function getXTimeline(username: string, cursor?: string): Promise<{ screenname: string; tweets: Tweet[]; nextCursor?: string; previousCursor?: string }> {
  return request('/v1/x/timeline', { username, cursor });
}

export async function getXTweet(id: string): Promise<Tweet> {
  return request('/v1/x/tweets', { id });
}

export async function getXTweetReplies(id: string, cursor?: string): Promise<{ tweetId: string; tweets: Tweet[]; nextCursor?: string; previousCursor?: string }> {
  return request('/v1/x/tweets/replies', { id, cursor });
}

export async function getXTweetRetweets(id: string, cursor?: string): Promise<{ tweetId: string; retweeters: XFollowUser[]; nextCursor?: string }> {
  return request('/v1/x/tweets/retweets', { id, cursor });
}

export async function getXTweetThread(id: string, cursor?: string): Promise<{ id: string; tweet: Tweet; thread: XThreadItem[]; nextCursor?: string }> {
  return request('/v1/x/tweets/thread', { id, cursor });
}

export async function getXUser(opts: { id?: string; username?: string }): Promise<XUser> {
  return request('/v1/x/users', opts);
}

export async function getXFollowers(username: string, cursor?: string): Promise<{ screenname: string; followersCount: number; followers: XFollowUser[]; nextCursor?: string }> {
  return request('/v1/x/followers', { username, cursor });
}

export async function getXFollowing(username: string, cursor?: string): Promise<{ screenname: string; following: XFollowUser[]; nextCursor?: string }> {
  return request('/v1/x/following', { username, cursor });
}

/** Returns a timeline-shaped result with `screenname` (not listId). */
export async function getXMedia(username: string, cursor?: string): Promise<{ screenname: string; tweets: Tweet[]; nextCursor?: string }> {
  return request('/v1/x/media', { username, cursor });
}

export async function getXReplies(username: string, cursor?: string): Promise<{ screenname: string; tweets: Tweet[]; nextCursor?: string; previousCursor?: string }> {
  return request('/v1/x/replies', { username, cursor });
}

export async function getXListMembers(listId: string, cursor?: string): Promise<{ listId: string; members: XFollowUser[]; moreAvailable?: boolean }> {
  return request('/v1/x/lists/members', { list_id: listId, cursor });
}

export async function getXListTimeline(listId: string, cursor?: string): Promise<{ listId: string; tweets: Tweet[]; nextCursor?: string }> {
  return request('/v1/x/lists/timeline', { list_id: listId, cursor });
}

export async function getXTrends(country = 'UnitedStates'): Promise<{ woeid: string; trends: XTrend[] }> {
  return request('/v1/x/trends', { country });
}

// ============ Reddit (4 endpoints) ============

export interface RedditPost {
  id: string;
  title: string;
  text: string;
  score: number;
  comments: number;
  url: string;
  createdAt: string;
  isSelf: boolean;
}

export interface RedditComment {
  id: string;
  author: string;
  score: number;
  body: string;
  createdAt: string;
}

export interface RedditSubreddit {
  name: string;
  title: string;
  description: string;
  subscribers: number;
  activeUsers: number | null;
  createdAt: string;
  isOver18: boolean;
  icon: string;
}

export async function searchReddit(q: string, subreddit?: string, limit = 25): Promise<{ subreddit: string; posts: RedditPost[] }> {
  return request('/v1/reddit/search', { q, subreddit, limit });
}

export async function getRedditSubreddit(name: string): Promise<RedditSubreddit> {
  return request('/v1/reddit/subreddits', { name });
}

export async function listRedditPosts(name: string, sort?: string, time?: string, limit = 25): Promise<{ subreddit: string; posts: RedditPost[] }> {
  return request('/v1/reddit/subreddits/posts', { name, sort, time, limit });
}

export async function getRedditComments(id: string, limit = 25): Promise<{ postId: string; comments: RedditComment[] }> {
  return request('/v1/reddit/posts/comments', { id, limit });
}

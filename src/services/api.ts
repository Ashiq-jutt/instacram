import {supabase} from '../lib/supabase';
import type {Post, StoryGroup, Comment} from '../store/AppStore';

// ---- Feed ---------------------------------------------------------------

const POST_SELECT = `
  id, image_url, kind, caption, likes_count, comments_count, created_at,
  author:profiles!posts_user_id_fkey ( id, username, full_name, avatar_url )
`;

function timeAgo(iso: string): string {
  const diff = (nowMs() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}
// new Date() is fine at runtime (only workflow scripts forbid it).
function nowMs() {
  return new Date().getTime();
}

export async function fetchFeed(currentUserId: string | null): Promise<Post[]> {
  const {data, error} = await supabase
    .from('posts')
    .select(POST_SELECT)
    .order('created_at', {ascending: false})
    .limit(50);
  if (error) throw error;

  // Which of these has the current user liked / saved?
  let likedIds = new Set<string>();
  let savedIds = new Set<string>();
  if (currentUserId && data?.length) {
    const ids = data.map((p: any) => p.id);
    const [{data: likes}, {data: saves}] = await Promise.all([
      supabase.from('likes').select('post_id').eq('user_id', currentUserId).in('post_id', ids),
      supabase.from('saves').select('post_id').eq('user_id', currentUserId).in('post_id', ids),
    ]);
    likedIds = new Set((likes ?? []).map((l: any) => l.post_id));
    savedIds = new Set((saves ?? []).map((s: any) => s.post_id));
  }

  return (data ?? []).map((p: any) => ({
    id: p.id,
    name: p.author?.full_name || p.author?.username || 'User',
    handle: '@' + (p.author?.username ?? 'user'),
    avatar: p.author?.avatar_url || '',
    image: p.image_url,
    kind: p.kind,
    caption: p.caption ?? undefined,
    comments: [],
    likes: p.likes_count,
    liked: likedIds.has(p.id),
    saved: savedIds.has(p.id),
    time: timeAgo(p.created_at),
  }));
}

export async function createPost(input: {
  userId: string;
  imageUrl: string;
  kind: 'photo' | 'video' | 'reel';
  caption?: string;
}) {
  const {data, error} = await supabase
    .from('posts')
    .insert({
      user_id: input.userId,
      image_url: input.imageUrl,
      kind: input.kind,
      caption: input.caption ?? null,
    })
    .select(POST_SELECT)
    .single();
  if (error) throw error;
  return data;
}

// ---- Likes / saves ------------------------------------------------------

export async function setLike(postId: string, userId: string, liked: boolean) {
  if (liked) {
    const {error} = await supabase.from('likes').insert({post_id: postId, user_id: userId});
    if (error && error.code !== '23505') throw error; // ignore duplicate
  } else {
    const {error} = await supabase.from('likes').delete().eq('post_id', postId).eq('user_id', userId);
    if (error) throw error;
  }
}

export async function setSave(postId: string, userId: string, saved: boolean) {
  if (saved) {
    const {error} = await supabase.from('saves').insert({post_id: postId, user_id: userId});
    if (error && error.code !== '23505') throw error;
  } else {
    const {error} = await supabase.from('saves').delete().eq('post_id', postId).eq('user_id', userId);
    if (error) throw error;
  }
}

// ---- Comments -----------------------------------------------------------

const COMMENT_SELECT = `
  id, text, likes_count, created_at,
  author:profiles!comments_user_id_fkey ( username, full_name, avatar_url )
`;

export async function fetchComments(postId: string): Promise<Comment[]> {
  const {data, error} = await supabase
    .from('comments')
    .select(COMMENT_SELECT)
    .eq('post_id', postId)
    .order('created_at', {ascending: true});
  if (error) throw error;
  return (data ?? []).map((c: any) => ({
    id: c.id,
    name: c.author?.full_name || c.author?.username || 'User',
    avatar: c.author?.avatar_url || '',
    text: c.text,
    time: timeAgo(c.created_at),
    likes: c.likes_count,
    liked: false,
  }));
}

export async function addComment(postId: string, userId: string, text: string) {
  const {data, error} = await supabase
    .from('comments')
    .insert({post_id: postId, user_id: userId, text})
    .select(COMMENT_SELECT)
    .single();
  if (error) throw error;
  return data;
}

// ---- Stories ------------------------------------------------------------

const STORY_SELECT = `
  id, media_url, media_type, created_at, user_id,
  author:profiles!stories_user_id_fkey ( id, username, full_name, avatar_url )
`;

export async function fetchStories(currentUserId: string | null): Promise<StoryGroup[]> {
  const {data, error} = await supabase
    .from('stories')
    .select(STORY_SELECT)
    .order('created_at', {ascending: true});
  if (error) throw error;

  // Group by author.
  const groups = new Map<string, StoryGroup>();
  for (const s of (data ?? []) as any[]) {
    const uid = s.user_id;
    if (!groups.has(uid)) {
      groups.set(uid, {
        id: uid,
        name: s.author?.full_name || s.author?.username || 'User',
        avatar: s.author?.avatar_url || '',
        isYou: uid === currentUserId,
        seen: false,
        items: [],
      });
    }
    groups.get(uid)!.items.push({
      id: s.id,
      image: s.media_url,
      type: s.media_type,
      createdAt: new Date(s.created_at).getTime(),
    });
  }
  return Array.from(groups.values());
}

export async function createStory(input: {
  userId: string;
  mediaUrl: string;
  mediaType: 'photo' | 'video';
}) {
  const {error} = await supabase.from('stories').insert({
    user_id: input.userId,
    media_url: input.mediaUrl,
    media_type: input.mediaType,
  });
  if (error) throw error;
}

// ---- Profile grid -------------------------------------------------------

export async function fetchUserPosts(userId: string): Promise<string[]> {
  const {data, error} = await supabase
    .from('posts')
    .select('image_url')
    .eq('user_id', userId)
    .order('created_at', {ascending: false});
  if (error) throw error;
  return (data ?? []).map((p: any) => p.image_url);
}

// ---- Messages -----------------------------------------------------------

export function conversationId(a: string, b: string) {
  return [a, b].sort().join('__');
}

export async function fetchMessages(convoId: string) {
  const {data, error} = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', convoId)
    .order('created_at', {ascending: true});
  if (error) throw error;
  return data ?? [];
}

export async function sendMessage(convoId: string, senderId: string, text: string) {
  const {error} = await supabase
    .from('messages')
    .insert({conversation_id: convoId, sender_id: senderId, text});
  if (error) throw error;
}

export type Conversation = {
  id: string;
  name: string;
  avatar: string;
  otherId: string;
  last: string;
  time: string;
};

export async function fetchConversations(): Promise<Conversation[]> {
  const {data, error} = await supabase.rpc('get_conversations');
  if (error) throw error;
  return (data ?? []).map((c: any) => ({
    id: c.conversation_id,
    name: c.other_name || c.other_username || 'User',
    avatar: c.other_avatar || '',
    otherId: c.other_id,
    last: c.last_text,
    time: timeAgo(c.last_at),
  }));
}

// ---- Notifications ------------------------------------------------------

const NOTIF_SELECT = `
  id, type, post_id, read, created_at,
  actor:profiles!notifications_actor_id_fkey ( username, full_name, avatar_url ),
  post:posts ( image_url )
`;

export type NotificationRow = {
  id: string;
  type: 'like' | 'follow' | 'comment' | 'mention';
  name: string;
  avatar: string;
  text: string;
  time: string;
  thumb?: string;
  read: boolean;
};

export async function fetchNotifications(userId: string): Promise<NotificationRow[]> {
  const {data, error} = await supabase
    .from('notifications')
    .select(NOTIF_SELECT)
    .eq('user_id', userId)
    .order('created_at', {ascending: false})
    .limit(50);
  if (error) throw error;
  const label: Record<string, string> = {
    like: 'liked your photo.',
    follow: 'started following you.',
    comment: 'commented on your post.',
    mention: 'mentioned you in a comment.',
  };
  return (data ?? []).map((n: any) => ({
    id: n.id,
    type: n.type,
    name: n.actor?.full_name || n.actor?.username || 'User',
    avatar: n.actor?.avatar_url || '',
    text: label[n.type] ?? '',
    time: timeAgo(n.created_at),
    thumb: n.post?.image_url ?? undefined,
    read: n.read,
  }));
}

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {supabase} from '../lib/supabase';
import {useAuth} from './AuthContext';
import * as api from '../services/api';

export type Comment = {
  id: string;
  name: string;
  avatar: string;
  text: string;
  time: string;
  likes: number;
  liked?: boolean;
};

export type Post = {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  image: string;
  kind: 'photo' | 'video' | 'reel';
  caption?: string;
  comments: Comment[];
  likes: number;
  liked: boolean;
  saved: boolean;
  time: string;
};

export type StoryItem = {
  id: string;
  image: string;
  type: 'photo' | 'video';
  createdAt: number;
};

export type StoryGroup = {
  id: string;
  name: string;
  avatar: string;
  isYou?: boolean;
  items: StoryItem[];
  seen: boolean;
};

type AppState = {
  loading: boolean;
  posts: Post[];
  stories: StoryGroup[];
  refresh: () => Promise<void>;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  loadComments: (postId: string) => Promise<void>;
  addComment: (postId: string, text: string) => Promise<void>;
  toggleCommentLike: (postId: string, commentId: string) => void;
  addPost: (input: {image: string; caption?: string; kind: Post['kind']}) => Promise<void>;
  addStory: (image: string, type?: 'photo' | 'video') => Promise<void>;
  markStorySeen: (groupId: string) => void;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({children}: {children: React.ReactNode}) {
  const {session, profile} = useAuth();
  const userId = session?.user?.id ?? null;

  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<StoryGroup[]>([]);

  const refresh = useCallback(async () => {
    if (!userId) {
      setPosts([]);
      setStories([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [feed, story] = await Promise.all([
        api.fetchFeed(userId),
        api.fetchStories(userId),
      ]);
      // Always show a "You" ring so the user can add a story.
      if (!story.some(g => g.isYou) && profile) {
        story.unshift({
          id: profile.id,
          name: 'You',
          avatar: profile.avatar_url || '',
          isYou: true,
          seen: false,
          items: [],
        });
      }
      setPosts(feed);
      setStories(story);
    } finally {
      setLoading(false);
    }
  }, [userId, profile]);

  useEffect(() => {
    if (userId) refresh();
  }, [userId, refresh]);

  // Realtime: new posts refresh the feed.
  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel('feed-changes')
      .on('postgres_changes', {event: 'INSERT', schema: 'public', table: 'posts'}, () => {
        refresh();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, refresh]);

  const value = useMemo<AppState>(() => ({
    loading,
    posts,
    stories,
    refresh,

    toggleLike: postId => {
      if (!userId) return;
      let nextLiked = false;
      setPosts(prev =>
        prev.map(p => {
          if (p.id !== postId) return p;
          nextLiked = !p.liked;
          return {...p, liked: nextLiked, likes: p.likes + (p.liked ? -1 : 1)};
        }),
      );
      api.setLike(postId, userId, nextLiked).catch(() => refresh());
    },

    toggleSave: postId => {
      if (!userId) return;
      let nextSaved = false;
      setPosts(prev =>
        prev.map(p => {
          if (p.id !== postId) return p;
          nextSaved = !p.saved;
          return {...p, saved: nextSaved};
        }),
      );
      api.setSave(postId, userId, nextSaved).catch(() => refresh());
    },

    loadComments: async postId => {
      const comments = await api.fetchComments(postId);
      setPosts(prev => prev.map(p => (p.id === postId ? {...p, comments} : p)));
    },

    addComment: async (postId, text) => {
      if (!userId) return;
      const row: any = await api.addComment(postId, userId, text);
      const c: Comment = {
        id: row.id,
        name: row.author?.full_name || row.author?.username || 'You',
        avatar: row.author?.avatar_url || '',
        text: row.text,
        time: 'now',
        likes: 0,
        liked: false,
      };
      setPosts(prev =>
        prev.map(p =>
          p.id === postId ? {...p, comments: [...p.comments, c]} : p,
        ),
      );
    },

    toggleCommentLike: (postId, commentId) =>
      setPosts(prev =>
        prev.map(p =>
          p.id === postId
            ? {
                ...p,
                comments: p.comments.map(c =>
                  c.id === commentId
                    ? {...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1)}
                    : c,
                ),
              }
            : p,
        ),
      ),

    addPost: async ({image, caption, kind}) => {
      if (!userId) return;
      await api.createPost({userId, imageUrl: image, kind, caption});
      await refresh();
    },

    addStory: async (image, type = 'photo') => {
      if (!userId) return;
      await api.createStory({userId, mediaUrl: image, mediaType: type});
      await refresh();
    },

    markStorySeen: groupId =>
      setStories(prev => prev.map(g => (g.id === groupId ? {...g, seen: true} : g))),
  }), [loading, posts, stories, refresh, userId]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

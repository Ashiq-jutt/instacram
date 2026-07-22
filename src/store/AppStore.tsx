import React, {createContext, useContext, useMemo, useState} from 'react';
import {
  posts as seedPosts,
  stories as seedStories,
  currentUser,
} from '../data/mock';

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
  posts: Post[];
  stories: StoryGroup[];
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  toggleCommentLike: (postId: string, commentId: string) => void;
  addPost: (input: {image: string; caption?: string; kind: Post['kind']}) => void;
  addStory: (image: string, type?: 'photo' | 'video') => void;
  markStorySeen: (groupId: string) => void;
};

const AppContext = createContext<AppState | null>(null);

let idCounter = 1000;
const nextId = (prefix: string) => `${prefix}-${idCounter++}`;

function initialPosts(): Post[] {
  const sampleComments: Record<string, Comment[]> = {
    p1: [
      {id: 'c-1', name: 'Benjamin Moore', avatar: seedStories[1].avatar, text: 'Stunning shot! 🔥', time: '2h', likes: 4, liked: false},
      {id: 'c-2', name: 'Marie Laurent', avatar: seedStories[3].avatar, text: 'Where is this?? 😍', time: '1h', likes: 1, liked: false},
    ],
  };
  return seedPosts.map(p => ({
    id: p.id,
    name: p.name,
    handle: p.handle,
    avatar: p.avatar,
    image: p.image,
    kind: 'photo',
    caption: undefined,
    comments: sampleComments[p.id] ?? [],
    likes: p.likes,
    liked: false,
    saved: false,
    time: '3h',
  }));
}

function initialStories(): StoryGroup[] {
  return seedStories.map(s => ({
    id: s.id,
    name: s.name,
    avatar: s.avatar,
    isYou: s.isYou,
    seen: false,
    items: s.isYou
      ? []
      : [
          {id: nextId('st'), image: s.avatar.replace('/300', '/900'), type: 'photo' as const, createdAt: 0},
          {id: nextId('st'), image: `https://picsum.photos/seed/${s.id}-a/900/1600`, type: 'photo' as const, createdAt: 0},
        ],
  }));
}

export function AppProvider({children}: {children: React.ReactNode}) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [stories, setStories] = useState<StoryGroup[]>(initialStories);

  const value = useMemo<AppState>(
    () => ({
      posts,
      stories,
      toggleLike: postId =>
        setPosts(prev =>
          prev.map(p =>
            p.id === postId
              ? {...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1)}
              : p,
          ),
        ),
      toggleSave: postId =>
        setPosts(prev =>
          prev.map(p => (p.id === postId ? {...p, saved: !p.saved} : p)),
        ),
      addComment: (postId, text) =>
        setPosts(prev =>
          prev.map(p =>
            p.id === postId
              ? {
                  ...p,
                  comments: [
                    ...p.comments,
                    {
                      id: nextId('c'),
                      name: currentUser.handle.replace('@', ''),
                      avatar: currentUser.avatar,
                      text,
                      time: 'now',
                      likes: 0,
                      liked: false,
                    },
                  ],
                }
              : p,
          ),
        ),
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
      addPost: ({image, caption, kind}) =>
        setPosts(prev => [
          {
            id: nextId('post'),
            name: 'Catherine',
            handle: currentUser.handle,
            avatar: currentUser.avatar,
            image,
            kind,
            caption,
            comments: [],
            likes: 0,
            liked: false,
            saved: false,
            time: 'now',
          },
          ...prev,
        ]),
      addStory: (image, type = 'photo') =>
        setStories(prev => {
          const idx = prev.findIndex(g => g.isYou);
          if (idx === -1) return prev;
          const copy = [...prev];
          copy[idx] = {
            ...copy[idx],
            seen: false,
            items: [...copy[idx].items, {id: nextId('st'), image, type, createdAt: 0}],
          };
          return copy;
        }),
      markStorySeen: groupId =>
        setStories(prev =>
          prev.map(g => (g.id === groupId ? {...g, seen: true} : g)),
        ),
    }),
    [posts, stories],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

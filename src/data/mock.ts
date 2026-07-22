// Remote placeholder imagery so the app renders realistically without
// bundling large binary assets. Deterministic seeds keep faces/photos stable.

export const avatar = (seed: string | number) =>
  `https://i.pravatar.cc/300?img=${typeof seed === 'number' ? seed : seedNum(seed)}`;

export const photo = (seed: string, w = 800, h = 600) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

function seedNum(s: string) {
  let n = 0;
  for (let i = 0; i < s.length; i++) n = (n + s.charCodeAt(i)) % 70;
  return n + 1;
}

export const currentUser = {
  name: 'Catherine',
  handle: '@Catherine13',
  avatar: avatar(45),
  bio: 'My name is Catherine. I like dancing in the rain and travelling all around the world.',
  followers: '1k',
  following: '342',
};

export const stories = [
  {id: 'you', name: 'You', avatar: avatar(45), isYou: true},
  {id: 's1', name: 'Benjamin', avatar: avatar(12)},
  {id: 's2', name: 'Farita', avatar: avatar(28)},
  {id: 's3', name: 'Marie', avatar: avatar(31)},
  {id: 's4', name: 'David', avatar: avatar(52)},
  {id: 's5', name: 'Sofia', avatar: avatar(24)},
  {id: 's6', name: 'Leo', avatar: avatar(15)},
];

export const posts = [
  {
    id: 'p1',
    name: 'Claire Dangais',
    handle: '@ClaireD15',
    avatar: avatar(20),
    image: photo('sunset-ocean', 900, 640),
    comments: 10,
    likes: 122,
  },
  {
    id: 'p2',
    name: 'Farita Smith',
    handle: '@SmithFa',
    avatar: avatar(28),
    image: photo('street-art', 900, 640),
    comments: 24,
    likes: 341,
  },
  {
    id: 'p3',
    name: 'Benjamin Moore',
    handle: '@BenMoore',
    avatar: avatar(12),
    image: photo('mountains-hike', 900, 640),
    comments: 8,
    likes: 98,
  },
];

export const profilePhotos = [
  photo('diver-underwater', 500, 700),
  photo('curved-building', 500, 500),
  photo('mountain-trail', 500, 500),
  photo('silhouette-woman', 500, 700),
  photo('color-powder', 500, 700),
  photo('palm-sunset', 500, 700),
  photo('city-lights', 500, 500),
  photo('desert-dunes', 500, 500),
  photo('forest-fog', 500, 700),
];

export type Message = {id: string; text: string; fromMe: boolean; time?: string};

export const chatUser = {
  name: 'Benjamin Moore',
  avatar: avatar(12),
  lastSeen: 'Last seen 11:44 AM',
};

export const messages: Message[] = [
  {id: 'm1', text: 'Hi Catherine ! How are you?', fromMe: false},
  {id: 'm2', text: 'I’m good and you?', fromMe: true},
  {id: 'm3', text: 'I’m doing good. What are you doing ?', fromMe: false},
  {id: 'm4', text: 'I’m working on my app design.', fromMe: true},
  {id: 'm5', text: 'Let’s get lunch! How about sushi ?', fromMe: false},
  {id: 'm6', text: 'That sounds great!', fromMe: true},
];

export const conversations = [
  {id: 'c1', name: 'Benjamin Moore', avatar: avatar(12), last: 'That sounds great!', time: '11:46', unread: 0, online: true},
  {id: 'c2', name: 'Farita Smith', avatar: avatar(28), last: 'See you tomorrow 😊', time: '10:12', unread: 2, online: true},
  {id: 'c3', name: 'Claire Dangais', avatar: avatar(20), last: 'Loved the photos!', time: 'Yesterday', unread: 0, online: false},
  {id: 'c4', name: 'Marie Laurent', avatar: avatar(31), last: 'Typing...', time: 'Yesterday', unread: 0, online: true},
  {id: 'c5', name: 'David Chen', avatar: avatar(52), last: 'Thanks 🙏', time: 'Mon', unread: 0, online: false},
];

export type Notif = {
  id: string;
  type: 'like' | 'follow' | 'comment' | 'mention';
  name: string;
  avatar: string;
  text: string;
  time: string;
  thumb?: string;
  followsBack?: boolean;
};

export const notifications: Notif[] = [
  {id: 'n1', type: 'like', name: 'Farita Smith', avatar: avatar(28), text: 'liked your photo.', time: '2m', thumb: photo('color-powder', 200, 200)},
  {id: 'n2', type: 'follow', name: 'Benjamin Moore', avatar: avatar(12), text: 'started following you.', time: '18m', followsBack: false},
  {id: 'n3', type: 'comment', name: 'Claire Dangais', avatar: avatar(20), text: 'commented: “Stunning shot! 🔥”', time: '1h', thumb: photo('sunset-ocean', 200, 200)},
  {id: 'n4', type: 'mention', name: 'Marie Laurent', avatar: avatar(31), text: 'mentioned you in a comment.', time: '3h', thumb: photo('palm-sunset', 200, 200)},
  {id: 'n5', type: 'follow', name: 'David Chen', avatar: avatar(52), text: 'started following you.', time: '5h', followsBack: true},
  {id: 'n6', type: 'like', name: 'Sofia Rossi', avatar: avatar(24), text: 'and 48 others liked your photo.', time: '1d', thumb: photo('diver-underwater', 200, 200)},
];

/**
 * Instacram color palette — sampled directly from the reference design.
 * Soft lavender/periwinkle UI with a periwinkle-blue primary and a
 * purple gradient tab bar.
 */
export const colors = {
  // Brand / primary (Follow button, sent chat bubbles, send button)
  primary: '#6C8FD9',
  primaryDark: '#5A7EC9',
  primaryLight: '#7198DC',

  // App backgrounds (soft light-lavender)
  background: '#E7EEF9',
  backgroundAlt: '#EEF2FB',
  surface: '#FFFFFF',
  surfaceMuted: '#F4F7FC',

  // Cards / bubbles
  cardShadow: 'rgba(108, 143, 217, 0.18)',
  bubbleReceived: '#FFFFFF',
  bubbleSent: '#6C8FD9',

  // Text
  textDark: '#1B1D2A',
  textBody: '#3A3E52',
  textMuted: '#8A93B0',
  textSubtle: '#A6ADC7',
  textOnPrimary: '#FFFFFF',

  // Tab bar gradient (purple, left -> right)
  tabGradientStart: '#7C80B4',
  tabGradientEnd: '#8E8CC6',
  tabInactive: 'rgba(255,255,255,0.55)',
  tabActive: '#FFFFFF',

  // Story ring / accents
  storyRing: '#6C8FD9',
  divider: '#DCE3F0',
  inputBg: '#FFFFFF',

  // Misc
  heart: '#FF5A79',
  online: '#4CD964',
  overlay: 'rgba(27, 29, 42, 0.35)',
} as const;

// Header gradient washes used behind profile/chat headers (marble-like)
export const gradients = {
  tabBar: ['#7C80B4', '#8E8CC6'] as const,
  primaryButton: ['#7C9AE0', '#6C8FD9'] as const,
  headerWash: ['#C9C3F0', '#E8B7D4', '#F2D9C7'] as const,
  profileWash: ['#A9B6F0', '#C6A9E8', '#E3B6D2'] as const,
};

export type Colors = typeof colors;

import {Platform, TextStyle} from 'react-native';
import {colors, gradients} from './colors';

export {colors, gradients};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

// The design uses a rounded geometric sans (Poppins-like). We fall back to
// the platform system font but keep bold weights for headings.
const family = Platform.select({ios: 'System', android: 'sans-serif'});

export const typography: Record<string, TextStyle> = {
  h1: {fontFamily: family, fontSize: 26, fontWeight: '800', color: colors.textDark},
  h2: {fontFamily: family, fontSize: 22, fontWeight: '800', color: colors.textDark},
  title: {fontFamily: family, fontSize: 18, fontWeight: '700', color: colors.textDark},
  username: {fontFamily: family, fontSize: 20, fontWeight: '800', color: colors.textDark},
  body: {fontFamily: family, fontSize: 15, fontWeight: '500', color: colors.textBody},
  bodyMuted: {fontFamily: family, fontSize: 14, fontWeight: '500', color: colors.textMuted},
  handle: {fontFamily: family, fontSize: 14, fontWeight: '600', color: colors.textMuted},
  stat: {fontFamily: family, fontSize: 22, fontWeight: '800', color: colors.textDark},
  statLabel: {fontFamily: family, fontSize: 13, fontWeight: '500', color: colors.textMuted},
  button: {fontFamily: family, fontSize: 16, fontWeight: '700'},
  caption: {fontFamily: family, fontSize: 12, fontWeight: '500', color: colors.textMuted},
};

export const shadow = {
  card: {
    shadowColor: '#6C8FD9',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  soft: {
    shadowColor: '#6C8FD9',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  button: {
    shadowColor: '#6C8FD9',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
};

import React from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {colors, typography} from '../theme';
import Icon from './Icon';

type Props = {
  avatar: string;
  name: string;
  isYou?: boolean;
  seen?: boolean;
  hasStory?: boolean;
  onPress?: () => void;
};

export default function StoryRing({avatar, name, isYou, seen, hasStory = true, onPress}: Props) {
  const showRing = hasStory && !seen;
  return (
    <TouchableOpacity activeOpacity={0.85} style={styles.wrap} onPress={onPress}>
      {showRing ? (
        <LinearGradient
          colors={['#7C9AE0', '#6C8FD9', '#8E8CC6'] as unknown as string[]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.ring}>
          <View style={styles.avatarHolder}>
            <Image source={{uri: avatar}} style={styles.avatar} />
          </View>
        </LinearGradient>
      ) : (
        <View style={[styles.ring, styles.ringSeen]}>
          <View style={styles.avatarHolder}>
            <Image source={{uri: avatar}} style={styles.avatar} />
          </View>
        </View>
      )}
      {isYou && (
        <View style={styles.plus}>
          <Icon name="add" size={16} color={colors.textOnPrimary} />
        </View>
      )}
      <Text numberOfLines={1} style={styles.name}>
        {name}
      </Text>
    </TouchableOpacity>
  );
}

const SIZE = 66;
const styles = StyleSheet.create({
  wrap: {alignItems: 'center', width: SIZE + 12, marginRight: 6},
  ring: {
    width: SIZE + 8,
    height: SIZE + 8,
    borderRadius: (SIZE + 8) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringSeen: {borderWidth: 2.5, borderColor: colors.divider},
  avatarHolder: {
    width: SIZE + 2,
    height: SIZE + 2,
    borderRadius: (SIZE + 2) / 2,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: SIZE - 4,
    height: SIZE - 4,
    borderRadius: (SIZE - 4) / 2,
  },
  plus: {
    position: 'absolute',
    top: SIZE - 14,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: colors.background,
  },
  name: {...typography.caption, marginTop: 6, color: colors.textDark, fontWeight: '700'},
});

import React, {useRef} from 'react';
import {
  Animated,
  Image,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {colors, radius, shadow, spacing, typography} from '../theme';
import {useApp, Post} from '../store/AppStore';
import Icon from './Icon';

export default function PostCard({post, onOpenComments}: {post: Post; onOpenComments: () => void}) {
  const {toggleLike, toggleSave} = useApp();
  const heartScale = useRef(new Animated.Value(0)).current;
  const lastTap = useRef(0);

  const burst = () => {
    heartScale.setValue(0);
    Animated.sequence([
      Animated.spring(heartScale, {toValue: 1, useNativeDriver: true, friction: 4}),
      Animated.timing(heartScale, {toValue: 0, duration: 250, delay: 400, useNativeDriver: true}),
    ]).start();
  };

  const onImagePress = () => {
    const now = Date.now();
    if (now - lastTap.current < 280) {
      if (!post.liked) toggleLike(post.id);
      burst();
    }
    lastTap.current = now;
  };

  const onShare = () => {
    Share.share({
      message: `Check out ${post.name}'s post on Instacram 📸`,
    }).catch(() => {});
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Image source={{uri: post.avatar}} style={styles.avatar} />
        <View style={{flex: 1}}>
          <Text style={styles.name}>{post.name}</Text>
          <Text style={styles.handle}>{post.handle}</Text>
        </View>
        <TouchableOpacity>
          <Icon name="ellipsis-horizontal" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <View style={styles.imageWrap}>
        <TouchableWithoutFeedback onPress={onImagePress}>
          <View>
            <Image source={{uri: post.image}} style={styles.image} />
            {(post.kind === 'video' || post.kind === 'reel') && (
              <View style={styles.kindBadge}>
                <Icon name={post.kind === 'reel' ? 'sparkles' : 'play'} size={16} color="#fff" />
              </View>
            )}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.burst,
                {transform: [{scale: heartScale}], opacity: heartScale},
              ]}>
              <Icon name="heart" size={92} color="#fff" />
            </Animated.View>
          </View>
        </TouchableWithoutFeedback>

        <View style={styles.actionsRow}>
          <View style={styles.actionsLeft}>
            <TouchableOpacity style={styles.pill} onPress={onOpenComments}>
              <Icon name="chatbubble-outline" size={18} color={colors.textDark} />
              <Text style={styles.pillText}>{post.comments.length}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.pill} onPress={() => toggleLike(post.id)}>
              <Icon
                name={post.liked ? 'heart' : 'heart-outline'}
                size={19}
                color={post.liked ? colors.heart : colors.textDark}
              />
              <Text style={styles.pillText}>{post.likes}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.actionsRight}>
            <TouchableOpacity style={styles.iconBtn} onPress={onShare}>
              <Icon name="paper-plane-outline" size={18} color={colors.textDark} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => toggleSave(post.id)}>
              <Icon
                name={post.saved ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={post.saved ? colors.primary : colors.textDark}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {post.caption ? (
        <Text style={styles.caption}>
          <Text style={styles.captionName}>{post.name} </Text>
          {post.caption}
        </Text>
      ) : null}

      {post.comments.length > 0 && (
        <TouchableOpacity onPress={onOpenComments}>
          <Text style={styles.viewComments}>
            View all {post.comments.length} comments
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  header: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xs},
  avatar: {width: 44, height: 44, borderRadius: 22, marginRight: spacing.md},
  name: {...typography.title, fontSize: 17},
  handle: {...typography.handle},
  imageWrap: {marginTop: spacing.md, borderRadius: radius.lg, overflow: 'hidden'},
  image: {width: '100%', height: 300, backgroundColor: colors.surfaceMuted},
  kindBadge: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  burst: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionsLeft: {flexDirection: 'row'},
  actionsRight: {flexDirection: 'row'},
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 12,
    height: 36,
    borderRadius: radius.pill,
    marginRight: 10,
  },
  pillText: {marginLeft: 6, fontWeight: '700', color: colors.textDark, fontSize: 14},
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  caption: {...typography.body, color: colors.textDark, marginTop: spacing.md, marginHorizontal: spacing.xs, lineHeight: 20},
  captionName: {fontWeight: '800'},
  viewComments: {...typography.bodyMuted, marginTop: spacing.sm, marginHorizontal: spacing.xs},
});

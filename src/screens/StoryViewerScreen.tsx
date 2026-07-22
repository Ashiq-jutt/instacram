import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {
  PanGestureHandler,
  PanGestureHandlerStateChangeEvent,
  State,
} from 'react-native-gesture-handler';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import {useApp} from '../store/AppStore';
import {colors, spacing, typography} from '../theme';

const {height: SCREEN_H} = Dimensions.get('window');
const STORY_MS = 4000;
const CLOSE_THRESHOLD = 130;

export default function StoryViewerScreen({navigation, route}: any) {
  const {stories, markStorySeen} = useApp();
  // Only groups that actually have items (skip the empty "You" placeholder).
  const groups = stories.filter(g => g.items.length > 0);
  const startId = route?.params?.groupId;
  const startIndex = Math.max(
    0,
    groups.findIndex(g => g.id === startId),
  );

  const [groupIdx, setGroupIdx] = useState(startIndex === -1 ? 0 : startIndex);
  const [itemIdx, setItemIdx] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const anim = useRef<Animated.CompositeAnimation | null>(null);

  // Swipe-down-to-close: translateY follows the drag; release past the
  // threshold dismisses, otherwise it springs back.
  const dragY = useRef(new Animated.Value(0)).current;

  const group = groups[groupIdx];
  const item = group?.items[itemIdx];

  const close = () => navigation.goBack();

  const onPanEvent = Animated.event([{nativeEvent: {translationY: dragY}}], {
    useNativeDriver: true,
    listener: (e: any) => {
      // Only track downward drags.
      if (e.nativeEvent.translationY < 0) dragY.setValue(0);
    },
  });

  const onPanStateChange = (e: PanGestureHandlerStateChangeEvent) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const {translationY, velocityY} = e.nativeEvent;
      if (translationY > CLOSE_THRESHOLD || velocityY > 900) {
        Animated.timing(dragY, {
          toValue: SCREEN_H,
          duration: 180,
          useNativeDriver: true,
        }).start(close);
      } else {
        Animated.spring(dragY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 6,
        }).start();
      }
    }
  };

  const goNext = () => {
    if (!group) return close();
    if (itemIdx < group.items.length - 1) {
      setItemIdx(i => i + 1);
    } else if (groupIdx < groups.length - 1) {
      markStorySeen(group.id);
      setGroupIdx(i => i + 1);
      setItemIdx(0);
    } else {
      markStorySeen(group.id);
      close();
    }
  };

  const goPrev = () => {
    if (itemIdx > 0) {
      setItemIdx(i => i - 1);
    } else if (groupIdx > 0) {
      setGroupIdx(i => i - 1);
      setItemIdx(0);
    }
  };

  useEffect(() => {
    if (!item) return;
    progress.setValue(0);
    const a = Animated.timing(progress, {
      toValue: 1,
      duration: STORY_MS,
      useNativeDriver: false,
    });
    anim.current = a;
    a.start(({finished}) => finished && goNext());
    return () => a.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupIdx, itemIdx]);

  if (!group || !item) {
    return (
      <View style={[styles.root, {alignItems: 'center', justifyContent: 'center'}]}>
        <Text style={{color: '#fff'}}>No stories yet</Text>
      </View>
    );
  }

  const dragScale = dragY.interpolate({
    inputRange: [0, SCREEN_H],
    outputRange: [1, 0.85],
    extrapolate: 'clamp',
  });
  const dragRadius = dragY.interpolate({
    inputRange: [0, 120],
    outputRange: [0, 24],
    extrapolate: 'clamp',
  });

  return (
    <PanGestureHandler
      onGestureEvent={onPanEvent}
      onHandlerStateChange={onPanStateChange}
      activeOffsetY={12}
      failOffsetY={-12}>
      <Animated.View
        style={[
          styles.root,
          {
            transform: [{translateY: dragY}, {scale: dragScale}],
            borderRadius: dragRadius,
            overflow: 'hidden',
          },
        ]}>
      <Image source={{uri: item.image}} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <View style={styles.scrim} />
      {item.type === 'video' && (
        <View style={styles.videoBadge}>
          <Icon name="videocam" size={16} color="#fff" />
          <Text style={styles.videoBadgeText}>Video</Text>
        </View>
      )}

      <SafeAreaView style={{flex: 1}} edges={['top', 'bottom']}>
        {/* progress bars */}
        <View style={styles.progressRow}>
          {group.items.map((it, i) => (
            <View key={it.id} style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width:
                      i < itemIdx
                        ? '100%'
                        : i === itemIdx
                        ? progress.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0%', '100%'],
                          })
                        : '0%',
                  },
                ]}
              />
            </View>
          ))}
        </View>

        {/* header */}
        <View style={styles.header}>
          <Image source={{uri: group.avatar}} style={styles.avatar} />
          <Text style={styles.name}>{group.isYou ? 'Your story' : group.name}</Text>
          <Text style={styles.time}>· 2h</Text>
          <View style={{flex: 1}} />
          <TouchableWithoutFeedback onPress={close}>
            <View style={styles.closeBtn}>
              <Icon name="close" size={26} color="#fff" />
            </View>
          </TouchableWithoutFeedback>
        </View>

        {/* tap zones */}
        <View style={styles.tapZones}>
          <TouchableWithoutFeedback onPress={goPrev}>
            <View style={styles.tapLeft} />
          </TouchableWithoutFeedback>
          <TouchableWithoutFeedback onPress={goNext}>
            <View style={styles.tapRight} />
          </TouchableWithoutFeedback>
        </View>

        {/* reply bar */}
        <View style={styles.replyBar}>
          <View style={styles.replyInput}>
            <Text style={styles.replyPlaceholder}>Send message</Text>
          </View>
          <Icon name="heart-outline" size={28} color="#fff" style={{marginHorizontal: 12}} />
          <Icon name="paper-plane-outline" size={26} color="#fff" />
        </View>
      </SafeAreaView>
      </Animated.View>
    </PanGestureHandler>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#000'},
  scrim: {position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.25)'},
  videoBadge: {
    position: 'absolute',
    top: 70,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 15,
  },
  videoBadgeText: {color: '#fff', fontWeight: '700', marginLeft: 6, fontSize: 13},
  progressRow: {flexDirection: 'row', paddingHorizontal: spacing.md, paddingTop: spacing.sm},
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.35)',
    marginHorizontal: 2,
    overflow: 'hidden',
  },
  progressFill: {height: 3, borderRadius: 2, backgroundColor: '#fff'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  avatar: {width: 38, height: 38, borderRadius: 19, marginRight: spacing.sm},
  name: {...typography.title, color: '#fff', fontSize: 15},
  time: {color: 'rgba(255,255,255,0.8)', marginLeft: 6, fontSize: 13},
  closeBtn: {padding: 4},
  tapZones: {flex: 1, flexDirection: 'row'},
  tapLeft: {flex: 1},
  tapRight: {flex: 2},
  replyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  replyInput: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  replyPlaceholder: {color: 'rgba(255,255,255,0.85)', fontSize: 15},
});

import React, {useState} from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import RoundButton from '../components/RoundButton';
import {photo} from '../data/mock';
import {useApp} from '../store/AppStore';
import {colors, radius, shadow, spacing, typography} from '../theme';

// A simulated gallery. In production, swap for react-native-image-picker results.
const GALLERY = [
  'compose-1', 'compose-2', 'compose-3', 'compose-4', 'compose-5', 'compose-6',
  'compose-7', 'compose-8', 'compose-9', 'compose-10', 'compose-11', 'compose-12',
].map(s => photo(s, 600, 600));

const TITLES: Record<string, string> = {
  photo: 'New Photo',
  video: 'New Video',
  story: 'New Story',
  reel: 'New Reel',
};

export default function ComposerScreen({navigation, route}: any) {
  const kind: 'photo' | 'video' | 'story' | 'reel' = route?.params?.kind ?? 'photo';
  const {addPost, addStory} = useApp();
  const [selected, setSelected] = useState<string>(GALLERY[0]);
  const [caption, setCaption] = useState('');
  // For stories the user chooses whether it's a photo or a video.
  const [storyMedia, setStoryMedia] = useState<'photo' | 'video'>('photo');

  const share = () => {
    if (kind === 'story') {
      addStory(selected.replace('/600/600', '/900/1600'), storyMedia);
    } else {
      addPost({
        image: selected.replace('/600/600', '/900/700'),
        caption: caption.trim() || undefined,
        kind: kind === 'video' ? 'video' : kind === 'reel' ? 'reel' : 'photo',
      });
    }
    // Return to the feed (pop the whole create stack).
    navigation.getParent()?.goBack?.();
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <RoundButton icon="chevron-back" bg={colors.surface} onPress={() => navigation.goBack()} />
        <Text style={styles.title}>{TITLES[kind]}</Text>
        <TouchableOpacity onPress={share} style={styles.shareBtn}>
          <Text style={styles.shareText}>{kind === 'story' ? 'Add' : 'Share'}</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.previewWrap}>
            <Image source={{uri: selected}} style={styles.preview} />
            {(kind === 'video' ||
              kind === 'reel' ||
              (kind === 'story' && storyMedia === 'video')) && (
              <View style={styles.playBadge}>
                <Icon name="play" size={26} color="#fff" />
              </View>
            )}
          </View>

          {kind === 'story' && (
            <View style={styles.segment}>
              {(['photo', 'video'] as const).map(m => (
                <TouchableOpacity
                  key={m}
                  activeOpacity={0.85}
                  onPress={() => setStoryMedia(m)}
                  style={[styles.segmentBtn, storyMedia === m && styles.segmentBtnActive]}>
                  <Icon
                    name={m === 'photo' ? 'image' : 'videocam'}
                    size={18}
                    color={storyMedia === m ? colors.textOnPrimary : colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.segmentText,
                      storyMedia === m && {color: colors.textOnPrimary},
                    ]}>
                    {m === 'photo' ? 'Photo' : 'Video'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {kind !== 'story' && (
            <View style={styles.captionRow}>
              <Image source={{uri: selected}} style={styles.captionThumb} />
              <TextInput
                value={caption}
                onChangeText={setCaption}
                placeholder="Write a caption..."
                placeholderTextColor={colors.textSubtle}
                style={styles.captionInput}
                multiline
              />
            </View>
          )}

          <Text style={styles.galleryLabel}>
            {kind === 'story' && storyMedia === 'video' ? 'Videos' : 'Recents'}
          </Text>
          <View style={styles.gallery}>
            {GALLERY.map(uri => {
              const isVideo = kind === 'story' && storyMedia === 'video';
              return (
                <TouchableOpacity
                  key={uri}
                  activeOpacity={0.85}
                  onPress={() => setSelected(uri)}
                  style={styles.cell}>
                  <Image source={{uri}} style={styles.cellImg} />
                  {isVideo && (
                    <View style={styles.cellVideoBadge}>
                      <Icon name="videocam" size={13} color="#fff" />
                    </View>
                  )}
                  {selected === uri && (
                    <View style={styles.cellSelected}>
                      <Icon name="checkmark-circle" size={24} color={colors.primary} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const GAP = 3;
const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.background},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  title: {...typography.h2, fontSize: 20},
  shareBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  shareText: {color: colors.textOnPrimary, fontWeight: '800', fontSize: 15},
  previewWrap: {marginHorizontal: spacing.xl, borderRadius: radius.lg, overflow: 'hidden'},
  preview: {width: '100%', height: 320, backgroundColor: colors.surfaceMuted},
  playBadge: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -28,
    marginLeft: -28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captionRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow.soft,
  },
  captionThumb: {width: 44, height: 44, borderRadius: 10, marginRight: spacing.md},
  captionInput: {flex: 1, fontSize: 15, color: colors.textDark, minHeight: 44, padding: 0},
  galleryLabel: {...typography.title, fontSize: 15, marginHorizontal: spacing.xl, marginTop: spacing.xl, marginBottom: spacing.sm},
  gallery: {flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.xl - GAP},
  cell: {width: '33.33%', padding: GAP},
  cellImg: {width: '100%', aspectRatio: 1, borderRadius: 8, backgroundColor: colors.surfaceMuted},
  cellSelected: {
    position: 'absolute',
    top: GAP + 6,
    right: GAP + 6,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  cellVideoBadge: {
    position: 'absolute',
    top: GAP + 6,
    left: GAP + 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segment: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: radius.pill,
  },
  segmentBtnActive: {backgroundColor: colors.primary, ...shadow.soft},
  segmentText: {marginLeft: 6, fontWeight: '700', color: colors.textMuted, fontSize: 14},
});

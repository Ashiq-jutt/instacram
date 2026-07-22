import React, {useState} from 'react';
import {
  ActivityIndicator,
  Alert,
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
import {launchImageLibrary} from 'react-native-image-picker';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import RoundButton from '../components/RoundButton';
import {useApp} from '../store/AppStore';
import {useAuth} from '../store/AuthContext';
import {uploadMedia} from '../services/storage';
import {colors, radius, shadow, spacing, typography} from '../theme';

const TITLES: Record<string, string> = {
  photo: 'New Photo',
  video: 'New Video',
  story: 'New Story',
  reel: 'New Reel',
};

export default function ComposerScreen({navigation, route}: any) {
  const kind: 'photo' | 'video' | 'story' | 'reel' = route?.params?.kind ?? 'photo';
  const {addPost, addStory} = useApp();
  const {session} = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  // For stories the user chooses whether it's a photo or a video.
  const [storyMedia, setStoryMedia] = useState<'photo' | 'video'>('photo');
  // A locally-picked asset waiting to be uploaded on Share.
  const [pickedAsset, setPickedAsset] = useState<{
    uri: string;
    base64: string;
    fileName: string;
    type: string;
    isVideo: boolean;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const wantsVideo = kind === 'video' || kind === 'reel' || (kind === 'story' && storyMedia === 'video');

  const pickFromDevice = async () => {
    const result = await launchImageLibrary({
      mediaType: wantsVideo ? 'video' : 'photo',
      includeBase64: !wantsVideo, // videos are uploaded by uri, not base64
      quality: 0.9,
      selectionLimit: 1,
    });
    if (result.didCancel) return;
    if (result.errorCode) {
      Alert.alert('Picker error', result.errorMessage ?? result.errorCode);
      return;
    }
    const asset = result.assets?.[0];
    if (!asset?.uri) return;
    setSelected(asset.uri);
    setPickedAsset({
      uri: asset.uri,
      base64: asset.base64 ?? '',
      fileName: asset.fileName ?? `media-${wantsVideo ? 'mp4' : 'jpg'}`,
      type: asset.type ?? (wantsVideo ? 'video/mp4' : 'image/jpeg'),
      isVideo: !!wantsVideo,
    });
  };

  const share = async () => {
    if (busy) return;
    if (!session?.user) {
      Alert.alert('Not signed in', 'Please log in again.');
      return;
    }
    if (!pickedAsset) {
      Alert.alert('Choose media', 'Tap the preview to pick a photo or video first.');
      return;
    }
    if (!pickedAsset.base64 && pickedAsset.isVideo) {
      Alert.alert(
        'Video upload',
        'Video bytes need react-native-fs wired in. Pick a photo for now.',
      );
      return;
    }
    setBusy(true);
    try {
      const mediaUrl = await uploadMedia({
        bucket: kind === 'story' ? 'stories' : 'posts',
        userId: session.user.id,
        base64: pickedAsset.base64,
        fileName: pickedAsset.fileName,
        contentType: pickedAsset.type,
      });

      if (kind === 'story') {
        await addStory(mediaUrl, storyMedia);
      } else {
        await addPost({
          image: mediaUrl,
          caption: caption.trim() || undefined,
          kind: kind === 'video' ? 'video' : kind === 'reel' ? 'reel' : 'photo',
        });
      }

      navigation.getParent()?.goBack?.();
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Upload failed', e?.message ?? 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <RoundButton icon="chevron-back" bg={colors.surface} onPress={() => navigation.goBack()} />
        <Text style={styles.title}>{TITLES[kind]}</Text>
        <TouchableOpacity onPress={share} style={styles.shareBtn} disabled={busy}>
          {busy ? (
            <ActivityIndicator color={colors.textOnPrimary} size="small" />
          ) : (
            <Text style={styles.shareText}>{kind === 'story' ? 'Add' : 'Share'}</Text>
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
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

          <TouchableOpacity activeOpacity={0.9} onPress={pickFromDevice} style={styles.previewWrap}>
            {selected ? (
              <>
                <Image source={{uri: selected}} style={styles.preview} />
                {(kind === 'video' ||
                  kind === 'reel' ||
                  (kind === 'story' && storyMedia === 'video')) && (
                  <View style={styles.playBadge}>
                    <Icon name="play" size={26} color="#fff" />
                  </View>
                )}
                <View style={styles.pickHint}>
                  <Icon name="images" size={16} color="#fff" />
                  <Text style={styles.pickHintText}>Change</Text>
                </View>
              </>
            ) : (
              <View style={styles.placeholder}>
                <Icon name={wantsVideo ? 'videocam' : 'images'} size={44} color={colors.primary} />
                <Text style={styles.placeholderTitle}>
                  {wantsVideo ? 'Choose a video' : 'Choose a photo'}
                </Text>
                <Text style={styles.placeholderSub}>Tap to pick from your device</Text>
              </View>
            )}
          </TouchableOpacity>

          {kind !== 'story' && selected && (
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
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
  pickHint: {
    position: 'absolute',
    bottom: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 17,
  },
  pickHintText: {color: '#fff', fontWeight: '700', marginLeft: 6, fontSize: 13},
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
  placeholder: {
    height: 320,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.divider,
    borderStyle: 'dashed',
    borderRadius: radius.lg,
  },
  placeholderTitle: {...typography.title, fontSize: 17, marginTop: spacing.md},
  placeholderSub: {...typography.bodyMuted, marginTop: 4},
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

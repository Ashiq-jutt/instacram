import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import {useApp, Comment} from '../store/AppStore';
import {useAuth} from '../store/AuthContext';
import {colors, radius, shadow, spacing, typography} from '../theme';

export default function CommentsScreen({navigation, route}: any) {
  const postId: string = route?.params?.postId;
  const {posts, addComment, toggleCommentLike, loadComments} = useApp();
  const {profile} = useAuth();
  const post = posts.find(p => p.id === postId);
  const [text, setText] = useState('');
  const [loadingComments, setLoadingComments] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setLoadingComments(true);
    loadComments(postId).finally(() => setLoadingComments(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const submit = async () => {
    const t = text.trim();
    if (!t || sending) return;
    setText('');
    setSending(true);
    try {
      await addComment(postId, t);
    } finally {
      setSending(false);
    }
  };

  const myAvatar = profile?.avatar_url || '';

  return (
    <View style={styles.overlay}>
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={() => navigation.goBack()}
      />
      <SafeAreaView style={styles.root} edges={['bottom']}>
      <View style={styles.grabber} />
      <View style={styles.header}>
        <Text style={styles.title}>Comments</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Icon name="close" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={8}>
        <FlatList
          data={post?.comments ?? []}
          keyExtractor={c => c.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            loadingComments ? (
              <View style={styles.empty}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : (
              <View style={styles.empty}>
                <Icon name="chatbubbles-outline" size={44} color={colors.textSubtle} />
                <Text style={styles.emptyTitle}>No comments yet</Text>
                <Text style={styles.emptySub}>Be the first to comment.</Text>
              </View>
            )
          }
          renderItem={({item}) => (
            <Row
              comment={item}
              onLike={() => toggleCommentLike(postId, item.id)}
            />
          )}
        />

        <View style={styles.inputBar}>
          <Image source={{uri: myAvatar}} style={styles.meAvatar} />
          <View style={styles.inputWrap}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Add a comment..."
              placeholderTextColor={colors.textSubtle}
              style={styles.input}
              onSubmitEditing={submit}
              returnKeyType="send"
            />
          </View>
          <TouchableOpacity onPress={submit} disabled={!text.trim()}>
            <Text style={[styles.post, !text.trim() && {opacity: 0.4}]}>Post</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

function Row({comment, onLike}: {comment: Comment; onLike: () => void}) {
  return (
    <View style={styles.row}>
      <Image source={{uri: comment.avatar}} style={styles.avatar} />
      <View style={{flex: 1}}>
        <Text style={styles.commentText}>
          <Text style={styles.name}>{comment.name} </Text>
          {comment.text}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.time}>{comment.time}</Text>
          {comment.likes > 0 && <Text style={styles.time}>{comment.likes} likes</Text>}
          <Text style={styles.reply}>Reply</Text>
        </View>
      </View>
      <TouchableOpacity onPress={onLike} style={styles.likeBtn}>
        <Icon
          name={comment.liked ? 'heart' : 'heart-outline'}
          size={16}
          color={comment.liked ? colors.heart : colors.textMuted}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {flex: 1, justifyContent: 'flex-end'},
  backdrop: {position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)'},
  root: {
    height: '82%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  grabber: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.divider,
    marginTop: spacing.sm,
  },
  header: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  title: {...typography.title, fontSize: 16},
  closeBtn: {position: 'absolute', right: spacing.lg, top: spacing.md},
  list: {padding: spacing.lg, flexGrow: 1},
  row: {flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.lg},
  avatar: {width: 38, height: 38, borderRadius: 19, marginRight: spacing.md},
  commentText: {...typography.body, color: colors.textDark, lineHeight: 20},
  name: {fontWeight: '800'},
  metaRow: {flexDirection: 'row', marginTop: 4},
  time: {...typography.caption, marginRight: spacing.lg},
  reply: {...typography.caption, fontWeight: '700', color: colors.textBody},
  likeBtn: {padding: 6},
  empty: {alignItems: 'center', justifyContent: 'center', flex: 1, paddingVertical: 60},
  emptyTitle: {...typography.title, fontSize: 16, marginTop: spacing.md},
  emptySub: {...typography.caption, marginTop: 4},
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  meAvatar: {width: 36, height: 36, borderRadius: 18, marginRight: spacing.md},
  inputWrap: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  input: {fontSize: 15, color: colors.textDark, padding: 0},
  post: {color: colors.primary, fontWeight: '800', fontSize: 15, marginLeft: spacing.md},
});

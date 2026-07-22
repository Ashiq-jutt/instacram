import React, {useEffect, useRef, useState} from 'react';
import {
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
import HeaderWash from '../components/HeaderWash';
import Icon from '../components/Icon';
import RoundButton from '../components/RoundButton';
import {useAuth} from '../store/AuthContext';
import {supabase} from '../lib/supabase';
import {conversationId, fetchMessages, sendMessage} from '../services/api';
import {colors, radius, shadow, spacing, typography} from '../theme';

type Message = {id: string; text: string; fromMe: boolean};

export default function ChatScreen({navigation, route}: any) {
  const user = route?.params?.user ?? {name: 'Chat', avatar: '', lastSeen: ''};
  const peerId: string | undefined = route?.params?.user?.id;
  const {session} = useAuth();
  const myId = session?.user?.id;

  // Realtime chat is available only when we have both my id and a peer id.
  const realtime = !!(myId && peerId);
  const convoId = realtime ? conversationId(myId!, peerId!) : null;

  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (!realtime || !convoId) return;
    let active = true;
    fetchMessages(convoId).then(rows => {
      if (!active) return;
      setMessages(
        rows.map((r: any) => ({id: r.id, text: r.text, fromMe: r.sender_id === myId})),
      );
      setTimeout(() => listRef.current?.scrollToEnd({animated: false}), 60);
    });

    const channel = supabase
      .channel(`chat-${convoId}`)
      .on(
        'postgres_changes',
        {event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${convoId}`},
        payload => {
          const r: any = payload.new;
          setMessages(prev =>
            prev.some(m => m.id === r.id)
              ? prev
              : [...prev, {id: r.id, text: r.text, fromMe: r.sender_id === myId}],
          );
          setTimeout(() => listRef.current?.scrollToEnd({animated: true}), 60);
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [convoId]);

  const send = async () => {
    const t = text.trim();
    if (!t) return;
    setText('');
    if (realtime && convoId && myId) {
      // Optimistic add; realtime will de-dupe by id when the row echoes back.
      const tempId = `tmp-${Date.now()}`;
      setMessages(m => [...m, {id: tempId, text: t, fromMe: true}]);
      setTimeout(() => listRef.current?.scrollToEnd({animated: true}), 60);
      try {
        await sendMessage(convoId, myId, t);
      } catch {
        setMessages(m => m.filter(x => x.id !== tempId));
      }
    } else {
      setMessages(m => [...m, {id: `me-${m.length}-${t.length}`, text: t, fromMe: true}]);
      setTimeout(() => listRef.current?.scrollToEnd({animated: true}), 60);
    }
  };

  return (
    <View style={styles.root}>
      <HeaderWash height={180} colorsOverride={['#E6B8D6', '#D9B8E8', '#F0D0C4']} />
      <SafeAreaView style={{flex: 1}} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image source={{uri: user.avatar}} style={styles.headerAvatar} />
            <View>
              <Text style={styles.headerName}>{user.name}</Text>
              <Text style={styles.headerStatus}>{user.lastSeen ?? 'Online'}</Text>
            </View>
          </View>
          <RoundButton
            icon="close"
            bg={colors.primary}
            color={colors.textOnPrimary}
            size={40}
            iconSize={20}
            onPress={() => navigation.goBack()}
          />
        </View>

        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={m => m.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => listRef.current?.scrollToEnd({animated: false})}
            renderItem={({item}) => <Bubble message={item} />}
          />

          <View style={styles.inputBar}>
            <TouchableOpacity style={styles.cameraBtn}>
              <Icon name="camera" size={20} color={colors.textOnPrimary} />
            </TouchableOpacity>
            <View style={styles.inputWrap}>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder="Type a message"
                placeholderTextColor={colors.textSubtle}
                style={styles.input}
                onSubmitEditing={send}
                returnKeyType="send"
              />
            </View>
            <TouchableOpacity style={styles.sendBtn} onPress={send}>
              <Icon name="paper-plane" size={20} color={colors.textOnPrimary} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

function Bubble({message}: {message: Message}) {
  const me = message.fromMe;
  return (
    <View style={[styles.row, me ? styles.rowRight : styles.rowLeft]}>
      <View style={[styles.bubble, me ? styles.bubbleMe : styles.bubbleThem]}>
        <Text style={[styles.bubbleText, me && {color: colors.textOnPrimary}]}>
          {message.text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.background},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  headerLeft: {flexDirection: 'row', alignItems: 'center'},
  headerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: spacing.md,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  headerName: {...typography.title, fontSize: 19},
  headerStatus: {...typography.caption, color: colors.textMuted, marginTop: 2},
  list: {padding: spacing.xl, paddingBottom: spacing.lg},
  row: {marginBottom: spacing.md, maxWidth: '100%'},
  rowLeft: {alignItems: 'flex-start'},
  rowRight: {alignItems: 'flex-end'},
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...shadow.soft,
  },
  bubbleThem: {
    backgroundColor: colors.bubbleReceived,
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    borderBottomLeftRadius: radius.lg,
  },
  bubbleMe: {
    backgroundColor: colors.bubbleSent,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.sm,
    borderBottomRightRadius: radius.lg,
    borderBottomLeftRadius: radius.lg,
  },
  bubbleText: {...typography.body, color: colors.textDark, lineHeight: 21},
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  cameraBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  inputWrap: {
    flex: 1,
    marginHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    height: 50,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    ...shadow.soft,
  },
  input: {fontSize: 15, color: colors.textDark, fontWeight: '500', padding: 0},
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.button,
  },
});

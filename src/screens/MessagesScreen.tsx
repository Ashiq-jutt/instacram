import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import RoundButton from '../components/RoundButton';
import {Conversation, fetchConversations} from '../services/api';
import {colors, radius, shadow, spacing, typography} from '../theme';

export default function MessagesScreen({navigation}: any) {
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setItems(await fetchConversations());
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const data = items.filter(c => c.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <RoundButton icon="create-outline" bg={colors.surface} />
      </View>

      <View style={styles.searchBar}>
        <Icon name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search"
          placeholderTextColor={colors.textSubtle}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={data}
        keyExtractor={c => c.id}
        contentContainerStyle={{paddingTop: spacing.sm, paddingBottom: 120, flexGrow: 1}}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.empty}>
              <ActivityIndicator color={colors.primary} size="large" />
            </View>
          ) : (
            <View style={styles.empty}>
              <Icon name="chatbubbles-outline" size={44} color={colors.textSubtle} />
              <Text style={styles.emptyTitle}>No messages yet</Text>
              <Text style={styles.emptySub}>Your conversations will appear here.</Text>
            </View>
          )
        }
        renderItem={({item}) => (
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.row}
            onPress={() =>
              navigation.navigate('Chat', {
                user: {
                  id: item.otherId,
                  name: item.name,
                  avatar: item.avatar,
                  lastSeen: 'Online',
                },
              })
            }>
            <View>
              <Image source={{uri: item.avatar}} style={styles.avatar} />
            </View>
            <View style={styles.rowMid}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.preview} numberOfLines={1}>
                {item.last}
              </Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={styles.time}>{item.time}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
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
  title: {...typography.h2, fontSize: 24},
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 48,
    ...shadow.soft,
  },
  searchInput: {flex: 1, marginLeft: spacing.sm, fontSize: 15, color: colors.textDark, padding: 0},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    ...shadow.soft,
  },
  avatar: {width: 56, height: 56, borderRadius: 28},
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: colors.online,
    borderWidth: 2.5,
    borderColor: colors.surface,
  },
  rowMid: {flex: 1, marginLeft: spacing.md},
  name: {...typography.title, fontSize: 16},
  preview: {...typography.bodyMuted, marginTop: 2},
  previewUnread: {color: colors.textDark, fontWeight: '700'},
  rowRight: {alignItems: 'flex-end'},
  time: {...typography.caption},
  badge: {
    marginTop: 6,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {color: colors.textOnPrimary, fontSize: 12, fontWeight: '800'},
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80},
  emptyTitle: {...typography.title, fontSize: 17, marginTop: spacing.md},
  emptySub: {...typography.bodyMuted, marginTop: 4},
});

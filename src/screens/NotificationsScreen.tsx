import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import RoundButton from '../components/RoundButton';
import {fetchNotifications, NotificationRow} from '../services/api';
import {useAuth} from '../store/AuthContext';
import {colors, radius, shadow, spacing, typography} from '../theme';

const iconFor: Record<NotificationRow['type'], {name: string; bg: string}> = {
  like: {name: 'heart', bg: colors.heart},
  follow: {name: 'person-add', bg: colors.primary},
  comment: {name: 'chatbubble', bg: '#8E8CC6'},
  mention: {name: 'at', bg: '#4CD0B0'},
};

export default function NotificationsScreen({navigation}: any) {
  const {session} = useAuth();
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!session?.user) {
      setLoading(false);
      return;
    }
    try {
      setItems(await fetchNotifications(session.user.id));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const unread = items.filter(n => !n.read);
  const read = items.filter(n => n.read);
  const sections = [
    {title: 'New', data: unread},
    {title: 'Earlier', data: read},
  ].filter(s => s.data.length > 0);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <RoundButton
          icon="chevron-back"
          bg={colors.surface}
          onPress={() => (navigation.canGoBack() ? navigation.goBack() : null)}
        />
        <Text style={styles.title}>Notifications</Text>
        <View style={{width: 46}} />
      </View>

      {loading ? (
        <View style={styles.empty}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={n => n.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: 120, flexGrow: 1}}
          stickySectionHeadersEnabled={false}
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
            <View style={styles.empty}>
              <Icon name="notifications-outline" size={44} color={colors.textSubtle} />
              <Text style={styles.emptyTitle}>Nothing yet</Text>
              <Text style={styles.emptySub}>
                Likes, comments and new followers show up here.
              </Text>
            </View>
          }
          renderSectionHeader={({section}) => (
            <Text style={styles.section}>{section.title}</Text>
          )}
          renderItem={({item}) => <Row item={item} />}
        />
      )}
    </SafeAreaView>
  );
}

function Row({item}: {item: NotificationRow}) {
  const badge = iconFor[item.type];
  return (
    <View style={styles.row}>
      <View>
        <Image source={{uri: item.avatar}} style={styles.avatar} />
        <View style={[styles.badge, {backgroundColor: badge.bg}]}>
          <Icon name={badge.name} size={12} color={colors.textOnPrimary} />
        </View>
      </View>

      <View style={styles.mid}>
        <Text style={styles.text}>
          <Text style={styles.name}>{item.name} </Text>
          <Text style={styles.body}>{item.text}</Text>
        </Text>
        <Text style={styles.time}>{item.time}</Text>
      </View>

      {item.type === 'follow' ? (
        <View style={styles.followBtn}>
          <Text style={styles.followText}>Follow</Text>
        </View>
      ) : item.thumb ? (
        <Image source={{uri: item.thumb}} style={styles.thumb} />
      ) : null}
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
    paddingVertical: spacing.md,
  },
  title: {...typography.h2, fontSize: 22},
  section: {
    ...typography.title,
    fontSize: 16,
    color: colors.textDark,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    marginHorizontal: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    ...shadow.soft,
  },
  avatar: {width: 52, height: 52, borderRadius: 26},
  badge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  mid: {flex: 1, marginLeft: spacing.md},
  text: {lineHeight: 20},
  name: {...typography.body, color: colors.textDark, fontWeight: '800'},
  body: {...typography.body, color: colors.textBody, fontWeight: '500'},
  time: {...typography.caption, marginTop: 3},
  thumb: {width: 46, height: 46, borderRadius: 10, marginLeft: spacing.md},
  followBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.md,
  },
  followingBtn: {backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.divider},
  followText: {color: colors.textOnPrimary, fontWeight: '800', fontSize: 13},
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80, paddingHorizontal: spacing.xxl},
  emptyTitle: {...typography.title, fontSize: 17, marginTop: spacing.md},
  emptySub: {...typography.bodyMuted, marginTop: 4, textAlign: 'center'},
});

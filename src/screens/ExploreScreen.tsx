import React, {useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import PostCard from '../components/PostCard';
import RoundButton from '../components/RoundButton';
import StoryRing from '../components/StoryRing';
import {useApp} from '../store/AppStore';
import {colors, spacing, typography} from '../theme';

export default function ExploreScreen({navigation}: any) {
  const {posts, stories, loading, refresh} = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const onStoryPress = (groupId: string, isYou?: boolean, hasItems?: boolean) => {
    if (isYou && !hasItems) {
      // "You" ring with no story yet -> go add one.
      navigation.navigate('CreateModal', {
        screen: 'Composer',
        params: {kind: 'story'},
      });
      return;
    }
    navigation.navigate('StoryViewer', {groupId});
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <RoundButton
          icon="camera-outline"
          bg={colors.surface}
          onPress={() =>
            navigation.navigate('CreateModal', {screen: 'Composer', params: {kind: 'story'}})
          }
        />
        <Text style={styles.title}>Explore</Text>
        <RoundButton
          icon="notifications-outline"
          bg={colors.surface}
          onPress={() => navigation.navigate('Notifications')}
        />
      </View>

      <FlatList
        data={posts}
        keyExtractor={p => p.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 130, flexGrow: 1}}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stories}>
            {stories.map(s => (
              <StoryRing
                key={s.id}
                avatar={s.avatar}
                name={s.name}
                isYou={s.isYou}
                seen={s.seen}
                hasStory={s.items.length > 0 || s.isYou}
                onPress={() => onStoryPress(s.id, s.isYou, s.items.length > 0)}
              />
            ))}
          </ScrollView>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.empty}>
              <ActivityIndicator color={colors.primary} size="large" />
            </View>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No posts yet</Text>
              <Text style={styles.emptySub}>Tap + to share your first post.</Text>
            </View>
          )
        }
        renderItem={({item}) => (
          <PostCard
            post={item}
            onOpenComments={() => navigation.navigate('Comments', {postId: item.id})}
          />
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
  stories: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  empty: {alignItems: 'center', justifyContent: 'center', paddingVertical: 80},
  emptyTitle: {...typography.title, fontSize: 17},
  emptySub: {...typography.bodyMuted, marginTop: 4},
});

import React, {useState} from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import GradientButton from '../components/GradientButton';
import HeaderWash from '../components/HeaderWash';
import RoundButton from '../components/RoundButton';
import {currentUser, profilePhotos} from '../data/mock';
import {colors, radius, shadow, spacing, typography} from '../theme';

const TABS = ['All', 'Photos', 'Videos'] as const;

export default function ProfileScreen({navigation}: any) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');

  // Split photos into two columns for a masonry-style grid like the design.
  const left = profilePhotos.filter((_, i) => i % 2 === 0);
  const right = profilePhotos.filter((_, i) => i % 2 === 1);
  const heights = [190, 150, 150, 190, 190, 190, 150, 150, 190];

  return (
    <View style={styles.root}>
      <HeaderWash height={300} />
      <SafeAreaView style={{flex: 1}} edges={['top']}>
        <View style={styles.topBar}>
          <RoundButton icon="chevron-back" onPress={() => navigation.goBack?.()} />
          <RoundButton
            icon="mail-outline"
            onPress={() => navigation.navigate('Chat', {user: null})}
          />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: 120}}>
          <View style={styles.avatarWrap}>
            <Image source={{uri: currentUser.avatar}} style={styles.avatar} />
          </View>

          <View style={styles.card}>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statNum}>{currentUser.followers}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
              <View style={styles.avatarSpacer} />
              <View style={styles.stat}>
                <Text style={styles.statNum}>{currentUser.following}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
            </View>

            <Text style={styles.handle}>{currentUser.handle}</Text>
            <Text style={styles.bio}>{currentUser.bio}</Text>

            <View style={styles.actionRow}>
              <GradientButton label="Follow" style={{flex: 1, marginRight: spacing.md}} />
              <GradientButton
                label="Message"
                variant="outline"
                style={{flex: 1}}
                onPress={() => navigation.navigate('Chat', {user: null})}
              />
            </View>

            <View style={styles.tabs}>
              {TABS.map(t => (
                <TouchableOpacity key={t} onPress={() => setTab(t)} style={styles.tabBtn}>
                  <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
                  {tab === t && <View style={styles.tabUnderline} />}
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.grid}>
              <View style={styles.col}>
                {left.map((uri, i) => (
                  <Image
                    key={uri}
                    source={{uri}}
                    style={[styles.gridImg, {height: heights[i * 2]}]}
                  />
                ))}
              </View>
              <View style={styles.col}>
                {right.map((uri, i) => (
                  <Image
                    key={uri}
                    source={{uri}}
                    style={[styles.gridImg, {height: heights[i * 2 + 1]}]}
                  />
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const AV = 120;
const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.background},
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  avatarWrap: {alignItems: 'center', marginTop: spacing.xl, zIndex: 2},
  avatar: {
    width: AV,
    height: AV,
    borderRadius: AV / 2,
    borderWidth: 5,
    borderColor: colors.surface,
    ...shadow.card,
  },
  card: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    marginTop: -AV / 2 - 6,
    paddingTop: AV / 2 + spacing.xl,
    paddingHorizontal: spacing.xl,
    minHeight: 600,
    ...shadow.card,
  },
  statsRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  avatarSpacer: {width: AV},
  stat: {alignItems: 'center', flex: 1},
  statNum: {...typography.stat},
  statLabel: {...typography.statLabel, marginTop: 2},
  handle: {...typography.username, textAlign: 'center', marginTop: spacing.md},
  bio: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
    paddingHorizontal: spacing.sm,
  },
  actionRow: {flexDirection: 'row', marginTop: spacing.xl},
  tabs: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  tabBtn: {alignItems: 'center', marginHorizontal: spacing.lg, paddingBottom: 6},
  tabText: {...typography.body, color: colors.textMuted, fontWeight: '600'},
  tabTextActive: {color: colors.textDark, fontWeight: '800'},
  tabUnderline: {
    height: 3,
    width: 26,
    borderRadius: 2,
    backgroundColor: colors.primary,
    marginTop: 6,
  },
  grid: {flexDirection: 'row', justifyContent: 'space-between'},
  col: {width: '48.5%'},
  gridImg: {
    width: '100%',
    borderRadius: radius.md,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceMuted,
  },
});

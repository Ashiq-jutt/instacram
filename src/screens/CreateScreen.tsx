import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import RoundButton from '../components/RoundButton';
import {colors, radius, shadow, spacing, typography} from '../theme';

const OPTIONS: {
  icon: string;
  label: string;
  color: string;
  kind: 'photo' | 'video' | 'story' | 'reel';
  desc: string;
}[] = [
  {icon: 'image', label: 'Photo', color: colors.primary, kind: 'photo', desc: 'Share a photo to your feed'},
  {icon: 'videocam', label: 'Video', color: '#8E8CC6', kind: 'video', desc: 'Post a video'},
  {icon: 'aperture', label: 'Story', color: colors.heart, kind: 'story', desc: 'Add to your story'},
  {icon: 'sparkles', label: 'Reel', color: '#4CD0B0', kind: 'reel', desc: 'Create a short reel'},
];

export default function CreateScreen({navigation}: any) {
  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.handle} />
      <View style={styles.header}>
        <RoundButton icon="close" bg={colors.surface} onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Create</Text>
        <View style={{width: 46}} />
      </View>

      <Text style={styles.subtitle}>What would you like to share?</Text>

      <View style={styles.grid}>
        {OPTIONS.map(o => (
          <TouchableOpacity
            key={o.label}
            activeOpacity={0.85}
            style={styles.tile}
            onPress={() => navigation.navigate('Composer', {kind: o.kind})}>
            <View style={[styles.iconWrap, {backgroundColor: o.color}]}>
              <Icon name={o.icon} size={30} color={colors.textOnPrimary} />
            </View>
            <Text style={styles.tileLabel}>{o.label}</Text>
            <Text style={styles.tileDesc}>{o.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.liveRow}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Composer', {kind: 'story'})}>
        <View style={[styles.iconWrap, styles.liveIcon]}>
          <Icon name="radio" size={26} color={colors.textOnPrimary} />
        </View>
        <View style={{flex: 1}}>
          <Text style={styles.tileLabel}>Go Live</Text>
          <Text style={styles.tileDesc}>Start a live video right now</Text>
        </View>
        <Icon name="chevron-forward" size={22} color={colors.textMuted} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.background},
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.divider,
    marginTop: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  title: {...typography.h2, fontSize: 22},
  subtitle: {...typography.body, color: colors.textMuted, marginHorizontal: spacing.xl, marginBottom: spacing.lg},
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
  },
  tile: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
    ...shadow.soft,
  },
  iconWrap: {
    width: 62,
    height: 62,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.button,
  },
  tileLabel: {...typography.title, fontSize: 16, marginTop: spacing.md},
  tileDesc: {...typography.caption, textAlign: 'center', marginTop: 2},
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.xl,
    ...shadow.soft,
  },
  liveIcon: {backgroundColor: '#FF5A79', width: 52, height: 52, borderRadius: 18, marginRight: spacing.md},
});

import React from 'react';
import {StyleSheet, View, ViewStyle} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {gradients} from '../theme';

/**
 * The marble-like pastel wash used behind the profile & chat headers in the
 * design. Approximated with layered diagonal gradients + soft blobs.
 */
export default function HeaderWash({
  height = 260,
  colorsOverride,
  style,
}: {
  height?: number;
  colorsOverride?: string[];
  style?: ViewStyle;
}) {
  const base = (colorsOverride ?? (gradients.profileWash as unknown as string[])) as string[];
  return (
    <View style={[styles.wrap, {height}, style]}>
      <LinearGradient
        colors={base}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(255,255,255,0.35)', 'rgba(255,255,255,0)']}
        start={{x: 0.2, y: 0}}
        end={{x: 0.8, y: 1}}
        style={[styles.blob, {top: -40, left: -30}]}
      />
      <LinearGradient
        colors={['rgba(200,163,232,0.5)', 'rgba(200,163,232,0)']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={[styles.blob, {bottom: -60, right: -40}]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden'},
  blob: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
  },
});

import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {colors, gradients, radius, shadow, typography} from '../theme';

type Props = {
  label: string;
  onPress?: () => void;
  style?: ViewStyle;
  loading?: boolean;
  variant?: 'primary' | 'outline';
};

export default function GradientButton({
  label,
  onPress,
  style,
  loading,
  variant = 'primary',
}: Props) {
  if (variant === 'outline') {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        style={[styles.outline, style]}>
        <Text style={[typography.button, styles.label, {color: colors.primary}]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[styles.touchable, shadow.button, style]}>
      <LinearGradient
        colors={gradients.primaryButton as unknown as string[]}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={styles.grad}>
        {loading ? (
          <ActivityIndicator color={colors.textOnPrimary} />
        ) : (
          <Text style={[typography.button, styles.label, {color: colors.textOnPrimary}]}>
            {label}
          </Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    borderRadius: radius.lg,
  },
  grad: {
    width: '100%',
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  outline: {
    width: '100%',
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.divider,
    ...shadow.soft,
  },
  label: {
    textAlign: 'center',
    includeFontPadding: false,
  },
});

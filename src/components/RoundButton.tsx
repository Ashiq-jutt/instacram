import React from 'react';
import {StyleSheet, TouchableOpacity, ViewStyle} from 'react-native';
import {colors, shadow} from '../theme';
import Icon from './Icon';

type Props = {
  icon: string;
  onPress?: () => void;
  size?: number;
  iconSize?: number;
  bg?: string;
  color?: string;
  style?: ViewStyle;
  elevated?: boolean;
};

export default function RoundButton({
  icon,
  onPress,
  size = 46,
  iconSize = 22,
  bg = colors.surface,
  color = colors.textDark,
  style,
  elevated = true,
}: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.btn,
        {width: size, height: size, borderRadius: size / 2, backgroundColor: bg},
        elevated && shadow.soft,
        style,
      ]}>
      <Icon name={icon} size={iconSize} color={color} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {alignItems: 'center', justifyContent: 'center'},
});

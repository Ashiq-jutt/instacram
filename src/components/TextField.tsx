import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import {colors, radius, shadow, spacing, typography} from '../theme';
import Icon from './Icon';

type Props = TextInputProps & {
  label?: string;
  icon?: string;
  password?: boolean;
};

export default function TextField({label, icon, password, style, ...rest}: Props) {
  const [hidden, setHidden] = useState(!!password);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.field, focused && styles.focused]}>
        {icon ? (
          <Icon name={icon} size={20} color={focused ? colors.primary : colors.textMuted} />
        ) : null}
        <TextInput
          placeholderTextColor={colors.textSubtle}
          secureTextEntry={hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, style]}
          {...rest}
        />
        {password ? (
          <TouchableOpacity onPress={() => setHidden(h => !h)}>
            <Icon
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {marginBottom: spacing.lg},
  label: {...typography.handle, color: colors.textBody, marginBottom: spacing.sm, marginLeft: 4},
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    height: 56,
    borderWidth: 1.5,
    borderColor: 'transparent',
    ...shadow.soft,
  },
  focused: {borderColor: colors.primary},
  input: {
    flex: 1,
    marginLeft: spacing.md,
    fontSize: 15,
    color: colors.textDark,
    fontWeight: '500',
    padding: 0,
  },
});

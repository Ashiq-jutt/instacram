import React from 'react';
import {Platform, StyleSheet, TouchableOpacity, View} from 'react-native';
import {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from '../components/Icon';
import {colors, gradients, shadow} from '../theme';

const ICONS: Record<string, string> = {
  Explore: 'home',
  Messages: 'chatbubble',
  Create: 'add',
  ProfileTab: 'person',
  NotificationsTab: 'notifications',
};

const BAR_HEIGHT = 62; // constant content height on every device

/**
 * Purple gradient tab bar with a floating center "+" button. The visible bar is
 * a fixed height on every device; only the safe-area inset below it changes, so
 * the bar itself looks identical on notch phones, no-notch phones and Android.
 */
export default function TabBar({state, descriptors, navigation}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomInset = insets.bottom > 0 ? insets.bottom : Platform.OS === 'android' ? 8 : 6;

  return (
    <View
      style={[
        styles.container,
        {height: BAR_HEIGHT + bottomInset, paddingBottom: bottomInset},
      ]}>
      <LinearGradient
        colors={gradients.tabBar as unknown as string[]}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 0}}
        style={[StyleSheet.absoluteFill, styles.gradient]}
      />
      <View style={[styles.row, {height: BAR_HEIGHT}]}>
        {state.routes.map((route, index) => {
          const isCenter = route.name === 'Create';
          const focused = state.index === index;
          const {options} = descriptors[route.key];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (isCenter) {
              navigation.navigate('CreateModal');
              return;
            }
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          if (isCenter) {
            return (
              <View key={route.key} style={styles.centerSlot}>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={onPress}
                  style={styles.centerBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Create">
                  <LinearGradient
                    colors={['#FFFFFF', '#EEF2FB'] as unknown as string[]}
                    style={styles.centerInner}>
                    <Icon name="add" size={30} color={colors.primary} />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            );
          }

          return (
            <TouchableOpacity
              key={route.key}
              activeOpacity={0.7}
              onPress={onPress}
              style={styles.tab}
              accessibilityRole="button"
              accessibilityState={focused ? {selected: true} : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}>
              <Icon
                name={focused ? ICONS[route.name] : `${ICONS[route.name]}-outline`}
                size={25}
                color={focused ? colors.tabActive : colors.tabInactive}
              />
              <View style={[styles.dot, focused && styles.dotActive]} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    ...shadow.card,
  },
  gradient: {borderTopLeftRadius: 28, borderTopRightRadius: 28},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tab: {flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%'},
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 5,
    backgroundColor: 'transparent',
  },
  dotActive: {backgroundColor: colors.tabActive},
  centerSlot: {flex: 1, alignItems: 'center'},
  centerBtn: {
    position: 'absolute',
    top: -32,
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 5,
    borderColor: colors.background,
    ...shadow.button,
  },
  centerInner: {
    flex: 1,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React from 'react';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import ChatScreen from '../screens/ChatScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import StoryViewerScreen from '../screens/StoryViewerScreen';
import CommentsScreen from '../screens/CommentsScreen';
import CreateStack from './CreateStack';
import MainTabs from './MainTabs';
import {colors} from '../theme';

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {...DefaultTheme.colors, background: colors.background},
};

export default function RootNavigator() {
  return (
    // No persistence key: always start at the initial route on a cold launch.
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{headerShown: false, contentStyle: {backgroundColor: colors.background}}}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="Chat"
          component={ChatScreen}
          options={{animation: 'slide_from_right'}}
        />
        <Stack.Screen
          name="Notifications"
          component={NotificationsScreen}
          options={{animation: 'slide_from_right'}}
        />
        <Stack.Screen
          name="CreateModal"
          component={CreateStack}
          options={{presentation: 'modal', animation: 'slide_from_bottom'}}
        />
        <Stack.Screen
          name="StoryViewer"
          component={StoryViewerScreen}
          options={{presentation: 'fullScreenModal', animation: 'fade'}}
        />
        <Stack.Screen
          name="Comments"
          component={CommentsScreen}
          options={{
            presentation: 'transparentModal',
            animation: 'slide_from_bottom',
            contentStyle: {backgroundColor: 'transparent'},
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

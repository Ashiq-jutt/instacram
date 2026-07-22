import React from 'react';
import {ActivityIndicator, View} from 'react-native';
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
import {useAuth} from '../store/AuthContext';
import {colors} from '../theme';

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {...DefaultTheme.colors, background: colors.background},
};

export default function RootNavigator() {
  const {initializing, session, configured} = useAuth();

  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Configured + signed in -> start inside the app; otherwise show Login.
  const initialRoute = configured && session ? 'Main' : 'Login';

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName={initialRoute}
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

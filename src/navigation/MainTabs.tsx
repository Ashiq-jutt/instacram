import React from 'react';
import {View} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import ExploreScreen from '../screens/ExploreScreen';
import MessagesScreen from '../screens/MessagesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import TabBar from './TabBar';

const Tab = createBottomTabNavigator();

// Placeholder for the center "+" slot. The TabBar intercepts its press and
// opens the CreateModal instead, so this component never actually renders.
const CreatePlaceholder = () => <View />;

export default function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Explore"
      screenOptions={{headerShown: false}}
      tabBar={props => <TabBar {...props} />}>
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="Create" component={CreatePlaceholder} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} />
      <Tab.Screen name="NotificationsTab" component={NotificationsScreen} />
    </Tab.Navigator>
  );
}

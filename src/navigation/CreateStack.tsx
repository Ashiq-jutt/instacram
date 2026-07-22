import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import CreateScreen from '../screens/CreateScreen';
import ComposerScreen from '../screens/ComposerScreen';
import {colors} from '../theme';

const Stack = createNativeStackNavigator();

export default function CreateStack() {
  return (
    <Stack.Navigator
      screenOptions={{headerShown: false, contentStyle: {backgroundColor: colors.background}}}>
      <Stack.Screen name="Create" component={CreateScreen} />
      <Stack.Screen name="Composer" component={ComposerScreen} />
    </Stack.Navigator>
  );
}

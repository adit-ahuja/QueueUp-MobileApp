import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import RoleSelectScreen from '../screens/auth/RoleSelectScreen';
import PhoneScreen      from '../screens/auth/PhoneScreen';
import OTPScreen        from '../screens/auth/OTPScreen';

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
      <Stack.Screen name="Phone"      component={PhoneScreen} />
      <Stack.Screen name="OTP"        component={OTPScreen} />
    </Stack.Navigator>
  );
}

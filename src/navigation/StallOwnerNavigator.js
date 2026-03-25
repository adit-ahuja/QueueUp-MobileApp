import React from 'react';
import {View, Text} from 'react-native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator}   from '@react-navigation/bottom-tabs';

import {COLORS, FONT_SIZES} from '../constants/theme';

import StallDashboardScreen  from '../screens/stallowner/StallDashboardScreen';
import StallOrderDetailScreen from '../screens/stallowner/StallOrderDetailScreen';
import SalesSummaryScreen    from '../screens/stallowner/SalesSummaryScreen';
import StallMenuMgmtScreen   from '../screens/stallowner/StallMenuMgmtScreen';
import StallProfileScreen    from '../screens/stallowner/StallProfileScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

function TabIcon({label, icon, focused}) {
  return (
    <View style={{alignItems: 'center', gap: 2}}>
      <Text style={{fontSize: 22}}>{icon}</Text>
      <Text style={{fontSize: FONT_SIZES.xs, color: focused ? COLORS.lav600 : COLORS.gray400, fontWeight: focused ? '600' : '500'}}>{label}</Text>
    </View>
  );
}

function StallOwnerTabs() {
  return (
    <Tab.Navigator screenOptions={{headerShown: false, tabBarShowLabel: false, tabBarStyle: {height: 64, borderTopColor: COLORS.gray200}}}>
      <Tab.Screen name="Dashboard" component={StallDashboardScreen}
        options={{tabBarIcon: ({focused}) => <TabIcon label="Orders"  icon="📋" focused={focused} />}} />
      <Tab.Screen name="Sales"     component={SalesSummaryScreen}
        options={{tabBarIcon: ({focused}) => <TabIcon label="Sales"   icon="📊" focused={focused} />}} />
      <Tab.Screen name="Menu"      component={StallMenuMgmtScreen}
        options={{tabBarIcon: ({focused}) => <TabIcon label="Menu"    icon="🍽️" focused={focused} />}} />
      <Tab.Screen name="Profile"   component={StallProfileScreen}
        options={{tabBarIcon: ({focused}) => <TabIcon label="Profile" icon="👤" focused={focused} />}} />
    </Tab.Navigator>
  );
}

export default function StallOwnerNavigator() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="StallOwnerTabs"  component={StallOwnerTabs} />
      <Stack.Screen name="StallOrderDetail" component={StallOrderDetailScreen} />
    </Stack.Navigator>
  );
}

import React from 'react';
import {View, Text, TouchableOpacity} from 'react-native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator}   from '@react-navigation/bottom-tabs';
import {useSelector} from 'react-redux';

import {COLORS, FONT_SIZES} from '../constants/theme';
import {selectCartCount} from '../store/slices/cartSlice';

import EventHomeScreen        from '../screens/customer/EventHomeScreen';
import SearchScreen           from '../screens/customer/SearchScreen';
import StallListScreen        from '../screens/customer/StallListScreen';
import StallMenuScreen        from '../screens/customer/StallMenuScreen';
import ItemDetailScreen       from '../screens/customer/ItemDetailScreen';
import CartScreen             from '../screens/customer/CartScreen';
import CheckoutScreen         from '../screens/customer/CheckoutScreen';
import OrderTrackerScreen     from '../screens/customer/OrderTrackerScreen';
import OrdersListScreen       from '../screens/customer/OrdersListScreen';
import ProfileScreen          from '../screens/customer/ProfileScreen';
import NotificationsScreen    from '../screens/customer/NotificationsScreen';
import SavedAddressesScreen   from '../screens/customer/SavedAddressesScreen';
import PaymentMethodsScreen   from '../screens/customer/PaymentMethodsScreen';
import PrivacySecurityScreen  from '../screens/customer/PrivacySecurityScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

// Tab icon helper
function TabIcon({label, icon, focused, badge}) {
  return (
    <View style={{alignItems: 'center', gap: 2}}>
      <View style={{position: 'relative'}}>
        <Text style={{fontSize: 22}}>{icon}</Text>
        {badge > 0 && (
          <View style={{
            position: 'absolute', top: -4, right: -6,
            backgroundColor: COLORS.lav600,
            borderRadius: 99, minWidth: 16, height: 16,
            alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
          }}>
            <Text style={{color: 'white', fontSize: 9, fontWeight: '700'}}>{badge}</Text>
          </View>
        )}
      </View>
      <Text style={{
        fontSize: FONT_SIZES.xs,
        color: focused ? COLORS.lav600 : COLORS.gray400,
        fontWeight: focused ? '600' : '500',
      }}>{label}</Text>
    </View>
  );
}

function CustomerTabs() {
  const cartCount = useSelector(selectCartCount);
  return (
    <Tab.Navigator screenOptions={{headerShown: false, tabBarShowLabel: false, tabBarStyle: {height: 64, borderTopColor: COLORS.gray200}}}>
      <Tab.Screen name="Home"    component={EventHomeScreen}
        options={{tabBarIcon: ({focused}) => <TabIcon label="Home"   icon="🏠" focused={focused} />}} />
      <Tab.Screen name="Search"  component={SearchScreen}
        options={{tabBarIcon: ({focused}) => <TabIcon label="Search" icon="🔍" focused={focused} />}} />
      <Tab.Screen name="Cart"    component={CartScreen}
        options={{tabBarIcon: ({focused}) => <TabIcon label="Cart"   icon="🛒" focused={focused} badge={cartCount} />}} />
      <Tab.Screen name="Orders"  component={OrdersListScreen}
        options={{tabBarIcon: ({focused}) => <TabIcon label="Orders" icon="📋" focused={focused} />}} />
      <Tab.Screen name="Profile" component={ProfileScreen}
        options={{tabBarIcon: ({focused}) => <TabIcon label="Profile" icon="👤" focused={focused} />}} />
    </Tab.Navigator>
  );
}

export default function CustomerNavigator() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="CustomerTabs"   component={CustomerTabs} />
      <Stack.Screen name="StallList"      component={StallListScreen} />
      <Stack.Screen name="StallMenu"      component={StallMenuScreen} />
      <Stack.Screen name="ItemDetail"     component={ItemDetailScreen} />
      <Stack.Screen name="Checkout"       component={CheckoutScreen} />
      <Stack.Screen name="OrderTracker"   component={OrderTrackerScreen} />
      {/* Profile settings sub-screens */}
      <Stack.Screen name="Notifications"   component={NotificationsScreen} />
      <Stack.Screen name="SavedAddresses"  component={SavedAddressesScreen} />
      <Stack.Screen name="PaymentMethods"  component={PaymentMethodsScreen} />
      <Stack.Screen name="PrivacySecurity" component={PrivacySecurityScreen} />
    </Stack.Navigator>
  );
}

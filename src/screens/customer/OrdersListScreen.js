// OrdersListScreen.js
import React, {useEffect} from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator} from 'react-native';
import {useSelector, useDispatch} from 'react-redux';
import {selectActiveOrders, selectPastOrders, setActiveOrders, setPastOrders} from '../../store/slices/ordersSlice';
import {ScreenHeader, Tag} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {ordersAPI} from '../../utils/api';

export default function OrdersListScreen({navigation}) {
  const dispatch = useDispatch();
  const active   = useSelector(selectActiveOrders);
  const past     = useSelector(selectPastOrders);

  // Seed the store on mount so the list is populated even before a socket
  // event fires (e.g. on a fresh app open or after an app restart).
  useEffect(() => {
    // Only fetch if the store is currently empty — avoids clobbering socket-fed data.
    if (active.length > 0 || past.length > 0) return;

    ordersAPI.getByCustomer?.()
      .then(res => {
        const orders = res.data?.orders ?? res.data ?? [];
        const DONE = ['collected', 'cancelled'];
        dispatch(setActiveOrders(orders.filter(o => !DONE.includes(o.status))));
        dispatch(setPastOrders(orders.filter(o =>  DONE.includes(o.status))));
      })
      .catch(() => {/* non-blocking */});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="My Orders" />
      <ScrollView contentContainerStyle={{padding: SPACING.lg, gap: 12, paddingBottom: 80}} showsVerticalScrollIndicator={false}>
        {active.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>Active Orders</Text>
            {active.map(o => (
              <TouchableOpacity key={o.id} style={styles.orderCard} activeOpacity={0.88}
                onPress={() => navigation.navigate('OrderTracker', {orderId: o.id, order: o})}>
                <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                  <Text style={styles.orderId}>#{o.id}</Text>
                  <Tag label={o.status.toUpperCase()} variant="green" />
                </View>
                <Text style={styles.orderStall}>{o.stallName}</Text>
                <Text style={styles.orderItems}>{o.items?.map(i => i.name).join(', ')}</Text>
                <Text style={styles.orderTotal}>₹{o.total}</Text>
              </TouchableOpacity>
            ))}
          </>
        )}
        {past.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>Past Orders</Text>
            {past.map(o => (
              <View key={o.id} style={[styles.orderCard, {borderLeftColor: COLORS.gray300}]}>
                <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                  <Text style={styles.orderId}>#{o.id}</Text>
                  <Tag label={o.status.toUpperCase()} />
                </View>
                <Text style={styles.orderStall}>{o.stallName}</Text>
                <Text style={styles.orderItems}>{o.items?.map(i => i.name).join(', ')}</Text>
                <Text style={styles.orderTotal}>₹{o.total}</Text>
              </View>
            ))}
          </>
        )}
        {active.length === 0 && past.length === 0 && (
          <View style={styles.empty}>
            <Text style={{fontSize: 48}}>📋</Text>
            <Text style={styles.emptyText}>No orders yet</Text>
            <Text style={styles.emptySub}>Your orders will appear here</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ProfileScreen.js (stub — expanded in future sprint)
export function ProfileScreen() {
  const {logout} = require('../../store/slices/authSlice');
  const dispatch = require('react-redux').useDispatch();
  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Profile" />
      <View style={styles.empty}>
        <Text style={{fontSize: 48}}>👤</Text>
        <Text style={styles.emptyText}>Profile</Text>
        <Text style={styles.emptySub}>Coming in v2</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={() => dispatch(logout())}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:        {flex: 1, backgroundColor: COLORS.background},
  sectionLabel:{fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.textMuted, marginTop: 4},
  orderCard:   {backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.lg, borderLeftWidth: 4, borderLeftColor: COLORS.lav500, ...SHADOWS.sm, gap: 4},
  orderId:     {fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text},
  orderStall:  {fontSize: FONT_SIZES.sm, color: COLORS.textMuted},
  orderItems:  {fontSize: FONT_SIZES.sm, color: COLORS.textMuted},
  orderTotal:  {fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.lav700, marginTop: 4},
  empty:       {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12},
  emptyText:   {fontSize: FONT_SIZES.xl, fontWeight: '700', color: COLORS.text},
  emptySub:    {fontSize: FONT_SIZES.base, color: COLORS.textMuted},
  logoutBtn:   {marginTop: 16, backgroundColor: COLORS.redLight, borderRadius: RADIUS.md, paddingVertical: 12, paddingHorizontal: 32},
  logoutText:  {color: COLORS.red, fontWeight: '700', fontSize: FONT_SIZES.base},
});

// src/screens/auth/RoleSelectScreen.js
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, SafeAreaView} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useDispatch} from 'react-redux';
import {setRole} from '../../store/slices/authSlice';
import {COLORS, FONT_SIZES, SPACING, RADIUS} from '../../constants/theme';

export default function RoleSelectScreen({navigation}) {
  const dispatch = useDispatch();

  function handleSelect(role) {
    dispatch(setRole(role));
    navigation.navigate('Phone');
  }

  return (
    <LinearGradient
      colors={[COLORS.lav800, COLORS.lav600, COLORS.lav500]}
      start={{x: 0.1, y: 0}} end={{x: 0.9, y: 1}}
      style={styles.container}>
      <SafeAreaView style={styles.safe}>

        <View style={styles.logoSection}>
          <View style={styles.logoBox}>
            <Text style={styles.logoEmoji}>🛒</Text>
          </View>
          <Text style={styles.appName}>QueueUp</Text>
          <Text style={styles.tagline}>Skip the queue. Own the stall.</Text>
        </View>

        <View style={styles.cardsSection}>
          {/* role value matches Krishna's DB: 'customer' */}
          <TouchableOpacity
            onPress={() => handleSelect('customer')}
            activeOpacity={0.88}
            style={styles.customerCard}>
            <Text style={styles.cardEmoji}>🛍️</Text>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>I'm a Customer</Text>
              <Text style={styles.cardSub}>Browse events, order food</Text>
            </View>
            <Text style={styles.cardArrow}>›</Text>
          </TouchableOpacity>

          {/* role value matches Krishna's DB: 'stall_owner' (underscore) */}
          <TouchableOpacity
            onPress={() => handleSelect('stall_owner')}
            activeOpacity={0.88}
            style={styles.ownerCard}>
            <Text style={styles.cardEmoji}>🏪</Text>
            <View style={styles.cardInfo}>
              <Text style={[styles.cardTitle, {color: COLORS.white}]}>I'm a Stall Owner</Text>
              <Text style={[styles.cardSub, {color: 'rgba(255,255,255,0.65)'}]}>Manage orders, view sales</Text>
            </View>
            <Text style={[styles.cardArrow, {color: 'rgba(255,255,255,0.5)'}]}>›</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.terms}>
          By continuing, you agree to our Terms &amp; Privacy Policy
        </Text>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container:    {flex: 1},
  safe:         {flex: 1, paddingHorizontal: SPACING.xxl, justifyContent: 'center'},
  logoSection:  {alignItems: 'center', marginBottom: 48},
  logoBox:      {width: 80, height: 80, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 20},
  logoEmoji:    {fontSize: 36},
  appName:      {fontSize: FONT_SIZES.h1 + 6, fontWeight: '800', color: COLORS.white, letterSpacing: -0.5},
  tagline:      {fontSize: FONT_SIZES.md, color: 'rgba(255,255,255,0.75)', marginTop: 8},
  cardsSection: {gap: 14, marginBottom: 40},
  customerCard: {backgroundColor: COLORS.white, borderRadius: RADIUS.xxl, padding: SPACING.xl, flexDirection: 'row', alignItems: 'center', gap: 14, shadowColor: '#000', shadowOffset: {width: 0, height: 8}, shadowOpacity: 0.2, shadowRadius: 24, elevation: 8},
  ownerCard:    {backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.xxl, padding: SPACING.xl, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)'},
  cardEmoji:    {fontSize: 28},
  cardInfo:     {flex: 1},
  cardTitle:    {fontSize: FONT_SIZES.lg + 1, fontWeight: '700', color: COLORS.lav700},
  cardSub:      {fontSize: FONT_SIZES.sm, color: COLORS.lav400, marginTop: 2},
  cardArrow:    {fontSize: 20, color: COLORS.lav300},
  terms:        {textAlign: 'center', color: 'rgba(255,255,255,0.45)', fontSize: FONT_SIZES.sm},
});

// src/screens/auth/PhoneScreen.js
// Uses Krishna's backend OTP — Firebase removed entirely.

import React, {useState} from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {setPhone, selectRole} from '../../store/slices/authSlice';
import {authAPI} from '../../utils/api';
import {PrimaryButton, BackButton} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS} from '../../constants/theme';

export default function PhoneScreen({navigation}) {
  const dispatch = useDispatch();
  const role     = useSelector(selectRole);
  const [phone, setPhoneLocal] = useState('');
  const [name, setName]        = useState('');
  const [loading, setLoading]  = useState(false);

  const isValid = phone.length === 10;
  const roleLabel = role === 'stallowner' ? 'stall owner' : 'customer';

  async function handleSendOTP() {
    if (!isValid) return;
    setLoading(true);
    try {
      // Krishna's backend: POST /api/auth/send-otp
      // In dev mode it prints the OTP in the server terminal
      await authAPI.sendOTP(phone, name || 'QueueUp User', role);
      dispatch(setPhone(phone));
      navigation.navigate('OTP', {phone, name: name || 'QueueUp User', role});
    } catch (err) {
      Alert.alert('Error', err.message ?? 'Failed to send OTP. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}>

        <BackButton onPress={() => navigation.goBack()} />

        <View style={styles.header}>
          <Text style={styles.title}>Enter your{'\n'}phone number</Text>
          <Text style={styles.sub}>
            Signing in as a{' '}
            <Text style={styles.roleText}>{roleLabel}</Text>
            {' · '}We'll send you a verification code
          </Text>
        </View>

        {/* Name field — needed so Krishna can create the user on first login */}
        <View style={styles.nameRow}>
          <TextInput
            style={styles.nameInput}
            placeholder="Your name (first time only)"
            placeholderTextColor={COLORS.gray400}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        </View>

        <View style={styles.inputRow}>
          <View style={styles.countryCode}>
            <Text style={styles.flag}>🇮🇳</Text>
            <Text style={styles.dialCode}>+91</Text>
          </View>
          <TextInput
            style={styles.phoneInput}
            keyboardType="phone-pad"
            maxLength={10}
            placeholder="98765 43210"
            placeholderTextColor={COLORS.gray400}
            value={phone}
            onChangeText={setPhoneLocal}
            autoFocus
          />
        </View>

        <PrimaryButton
          title={loading ? '' : 'Send OTP →'}
          loading={loading}
          onPress={handleSendOTP}
          style={{opacity: isValid ? 1 : 0.5}}
        />

        <Text style={styles.note}>
          💡 In dev mode, OTP prints in the server terminal
        </Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:        {flex: 1, backgroundColor: COLORS.background},
  container:   {flex: 1, padding: SPACING.xxl, gap: 0},
  header:      {marginTop: SPACING.xxxl, marginBottom: SPACING.xl},
  title:       {fontSize: FONT_SIZES.h1, fontWeight: '800', color: COLORS.text, lineHeight: 38},
  sub:         {fontSize: FONT_SIZES.md, color: COLORS.textMuted, marginTop: 10},
  roleText:    {color: COLORS.lav600, fontWeight: '700'},
  nameRow:     {marginBottom: SPACING.md},
  nameInput:   {borderWidth: 1.5, borderColor: COLORS.gray200, borderRadius: RADIUS.md, padding: 14, fontSize: FONT_SIZES.md, color: COLORS.text, backgroundColor: COLORS.white},
  inputRow:    {flexDirection: 'row', borderWidth: 2, borderColor: COLORS.lav300, borderRadius: RADIUS.lg, overflow: 'hidden', marginBottom: SPACING.lg, backgroundColor: COLORS.white},
  countryCode: {flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 16, borderRightWidth: 2, borderRightColor: COLORS.lav100, backgroundColor: COLORS.lav50},
  flag:        {fontSize: 18},
  dialCode:    {fontSize: FONT_SIZES.lg, fontWeight: '700', color: COLORS.lav700},
  phoneInput:  {flex: 1, padding: 16, fontSize: FONT_SIZES.lg + 1, color: COLORS.text, letterSpacing: 1},
  note:        {textAlign: 'center', color: COLORS.textMuted, fontSize: FONT_SIZES.sm, marginTop: SPACING.lg},
});

// src/screens/auth/OTPScreen.js
// Verifies OTP via Krishna's backend, gets JWT, dispatches loginSuccess.
// Firebase removed entirely.

import React, {useState, useRef} from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, Alert,
} from 'react-native';
import {useDispatch} from 'react-redux';
import {loginSuccess} from '../../store/slices/authSlice';
import {authAPI} from '../../utils/api';
import {PrimaryButton, BackButton} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS} from '../../constants/theme';

const OTP_LENGTH = 6;

export default function OTPScreen({navigation, route}) {
  const dispatch = useDispatch();

  // Params passed from PhoneScreen
  const {phone, name, role} = route.params;

  const [otp, setOtp]         = useState(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading]  = useState(false);
  const [resending, setResend] = useState(false);
  const inputs = useRef([]);

  function handleChange(val, idx) {
    const next = [...otp];
    next[idx] = val.replace(/[^0-9]/g, '').slice(-1);
    setOtp(next);
    if (val && idx < OTP_LENGTH - 1) inputs.current[idx + 1]?.focus();
  }

  function handleKeyPress(e, idx) {
    if (e.nativeEvent.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  }

  async function handleResend() {
    setResend(true);
    try {
      await authAPI.sendOTP(phone, name, role);
      Alert.alert('OTP Sent', 'A new OTP has been sent. Check the server terminal in dev mode.');
    } catch (err) {
      Alert.alert('Error', err.message ?? 'Failed to resend OTP.');
    } finally {
      setResend(false);
    }
  }

  const isComplete = otp.every(d => d !== '');

  async function handleVerify() {
    if (!isComplete) return;
    setLoading(true);

    // ─── DEV BYPASS ───────────────────────────────────────────────
    // When backend is unreachable, any 6-digit code logs you in with
    // the role you selected on RoleSelectScreen.
    // Remove this block (or set __DEV__ = false) before production.
    if (__DEV__) {
      dispatch(loginSuccess({
        token: 'dev-token',
        role,                          // preserves 'stall_owner' / 'customer'
        user: { id: '0', name: name ?? 'Dev User', phone, role },
      }));
      return;                          // RootNavigator will redirect automatically
    }
    // ─────────────────────────────────────────────────────────────

    try {
      // POST /api/auth/verify-otp → { token, user }
      const response = await authAPI.verifyOTP(phone, otp.join(''), name, role);
      const {token, user} = response.data.data;

      // Krishna's user object: { id, name, phone, role, ... }
      dispatch(loginSuccess({
        token,
        role: user.role,               // always trust the server role in prod
        user: {
          id:    user.id,
          name:  user.name,
          phone: user.phone,
          role:  user.role,
        },
      }));
      // RootNavigator auto-redirects based on role — no navigate() needed
    } catch (err) {
      setLoading(false);
      Alert.alert('Invalid OTP', err.message ?? 'The code you entered is incorrect.');
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <BackButton onPress={() => navigation.goBack()} />

        <View style={styles.header}>
          <Text style={styles.title}>Verify your{'\n'}number</Text>
          <Text style={styles.sub}>
            Enter the 6-digit code sent to{' '}
            <Text style={styles.phone}>+91 {phone}</Text>
          </Text>
        </View>

        <View style={styles.otpRow}>
          {otp.map((digit, idx) => (
            <TextInput
              key={idx}
              ref={r => (inputs.current[idx] = r)}
              style={[styles.otpBox, digit ? styles.otpBoxFilled : null]}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              onChangeText={v => handleChange(v, idx)}
              onKeyPress={e => handleKeyPress(e, idx)}
              autoFocus={idx === 0}
              selectTextOnFocus
            />
          ))}
        </View>

        <PrimaryButton
          title="Verify & Continue →"
          loading={loading}
          onPress={handleVerify}
          style={{opacity: isComplete ? 1 : 0.5}}
        />

        <View style={styles.resendRow}>
          <Text style={styles.resendText}>Didn't receive it? </Text>
          <TouchableOpacity onPress={handleResend} disabled={resending}>
            <Text style={styles.resendLink}>
              {resending ? 'Sending...' : 'Resend OTP'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         {flex: 1, backgroundColor: COLORS.background},
  container:    {flex: 1, padding: SPACING.xxl},
  header:       {marginTop: SPACING.xxxl, marginBottom: 40},
  title:        {fontSize: FONT_SIZES.h1, fontWeight: '800', color: COLORS.text, lineHeight: 38},
  sub:          {fontSize: FONT_SIZES.md, color: COLORS.textMuted, marginTop: 10},
  phone:        {color: COLORS.lav600, fontWeight: '700'},
  otpRow:       {flexDirection: 'row', gap: 8, justifyContent: 'center', marginBottom: 32},
  otpBox:       {width: 48, height: 58, borderWidth: 2, borderColor: COLORS.lav200, borderRadius: RADIUS.md, fontSize: 24, fontWeight: '700', textAlign: 'center', color: COLORS.lav700, backgroundColor: COLORS.white},
  otpBoxFilled: {borderColor: COLORS.lav500},
  resendRow:    {flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.xl},
  resendText:   {color: COLORS.textMuted, fontSize: FONT_SIZES.base},
  resendLink:   {color: COLORS.lav600, fontSize: FONT_SIZES.base, fontWeight: '600'},
});
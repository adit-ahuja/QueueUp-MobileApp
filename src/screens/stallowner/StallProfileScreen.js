// StallProfileScreen.js
import React, {useState} from 'react';
import {View, Text, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, TextInput, Switch} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useDispatch, useSelector} from 'react-redux';
import {logout, selectUser} from '../../store/slices/authSlice';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {usersAPI} from '../../utils/api';

export default function StallProfileScreen() {
  const dispatch = useDispatch();
  const user     = useSelector(selectUser);

  const [stallName,  setStallName]  = useState(user?.stall_name  ?? 'Your Stall');
  const [category,   setCategory]   = useState(user?.category    ?? 'North Indian');
  const [upiId,      setUpiId]      = useState(user?.upi_id      ?? '');
  const [autoAccept, setAutoAccept] = useState(false);
  const [maxOrders,  setMaxOrders]  = useState('10');
  const [saved,      setSaved]      = useState(false);
  const [saving,     setSaving]     = useState(false);

  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);
    try {
      await usersAPI.update(user.id, {
        stall_name:   stallName,
        category,
        upi_id:       upiId,
        auto_accept:  autoAccept,
        max_orders:   parseInt(maxOrders, 10) || 10,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // Show brief error — non-blocking
      setSaved(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <LinearGradient colors={[COLORS.lav700, COLORS.lav600]} style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>🏪</Text>
          </View>
          <Text style={styles.stallNameDisplay}>{stallName || 'Your Stall'}</Text>
          <Text style={styles.phoneDisplay}>{user?.phone || '+91 98765 43210'}</Text>
          <View style={styles.pillRow}>
            <View style={styles.pill}><Text style={styles.pillText}>Stall Owner</Text></View>
            <View style={[styles.pill, {backgroundColor: 'rgba(16,185,129,0.25)'}]}>
              <Text style={[styles.pillText, {color: '#6EE7B7'}]}>● Active</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Stats row */}
        <View style={styles.statsRow}>
          {[
            {label: 'Orders Today', value: '24'},
            {label: 'Revenue Today', value: '₹3,840'},
            {label: 'Avg Rating', value: '4.7 ★'},
          ].map(s => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statVal}>{s.value}</Text>
              <Text style={styles.statLbl}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Stall Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stall Settings</Text>

          <Text style={styles.fieldLabel}>Stall Name</Text>
          <TextInput style={styles.input} value={stallName} onChangeText={setStallName}
            placeholderTextColor={COLORS.gray400} />

          <Text style={styles.fieldLabel}>Category</Text>
          <TextInput style={styles.input} value={category} onChangeText={setCategory}
            placeholderTextColor={COLORS.gray400} />

          <Text style={styles.fieldLabel}>UPI ID (for payouts)</Text>
          <TextInput style={styles.input} value={upiId} onChangeText={setUpiId}
            placeholderTextColor={COLORS.gray400} autoCapitalize="none" />

          <Text style={styles.fieldLabel}>Max Concurrent Orders</Text>
          <TextInput style={styles.input} value={maxOrders} onChangeText={setMaxOrders}
            keyboardType="numeric" placeholderTextColor={COLORS.gray400} />

          <View style={styles.toggleRow}>
            <View style={{flex: 1}}>
              <Text style={styles.toggleTitle}>Auto-Accept Orders</Text>
              <Text style={styles.toggleSub}>New orders are confirmed automatically</Text>
            </View>
            <Switch
              value={autoAccept}
              onValueChange={setAutoAccept}
              trackColor={{false: COLORS.gray300, true: COLORS.lav300}}
              thumbColor={autoAccept ? COLORS.lav600 : COLORS.gray400}
            />
          </View>
        </View>

        {/* Save */}
        <TouchableOpacity style={[styles.saveBtn, saved && styles.saveBtnSuccess]} onPress={handleSave} activeOpacity={0.85} disabled={saving}>
          <LinearGradient
            colors={saved ? [COLORS.green, '#059669'] : [COLORS.lav600, COLORS.lav500]}
            style={styles.saveBtnGrad}>
            <Text style={styles.saveBtnText}>{saving ? 'Saving…' : saved ? '✓ Saved!' : 'Save Changes'}</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={() => dispatch(logout())} activeOpacity={0.8}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>QueueUp v1.0.0 · Pilot Build</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         {flex: 1, backgroundColor: COLORS.background},
  scroll:       {paddingBottom: 40},
  header:       {alignItems: 'center', paddingTop: SPACING.xl, paddingBottom: SPACING.xxxl, paddingHorizontal: SPACING.xl},
  avatar:       {width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md},
  avatarText:   {fontSize: 40},
  stallNameDisplay: {fontSize: FONT_SIZES.h3, fontWeight: '800', color: COLORS.white},
  phoneDisplay: {fontSize: FONT_SIZES.base, color: 'rgba(255,255,255,0.7)', marginTop: 4},
  pillRow:      {flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md},
  pill:         {backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: 4},
  pillText:     {color: 'rgba(255,255,255,0.9)', fontSize: FONT_SIZES.xs, fontWeight: '600'},
  statsRow:     {flexDirection: 'row', margin: SPACING.xl, gap: SPACING.md, marginTop: -SPACING.xxl},
  statCard:     {flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center', ...SHADOWS.md},
  statVal:      {fontSize: FONT_SIZES.md, fontWeight: '800', color: COLORS.lav700},
  statLbl:      {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, marginTop: 2, textAlign: 'center'},
  section:      {backgroundColor: COLORS.white, marginHorizontal: SPACING.xl, borderRadius: RADIUS.xl, padding: SPACING.xl, ...SHADOWS.sm},
  sectionTitle: {fontSize: FONT_SIZES.lg, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.xl},
  fieldLabel:   {fontSize: FONT_SIZES.xs, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: SPACING.sm},
  input:        {borderWidth: 1.5, borderColor: COLORS.gray200, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONT_SIZES.base, color: COLORS.text, marginBottom: SPACING.lg},
  toggleRow:    {flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.gray200, marginTop: SPACING.sm},
  toggleTitle:  {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.text},
  toggleSub:    {fontSize: FONT_SIZES.sm, color: COLORS.textMuted, marginTop: 2},
  saveBtn:      {marginHorizontal: SPACING.xl, marginTop: SPACING.xl, borderRadius: RADIUS.lg, overflow: 'hidden'},
  saveBtnSuccess:{},
  saveBtnGrad:  {paddingVertical: SPACING.lg, alignItems: 'center'},
  saveBtnText:  {color: COLORS.white, fontSize: FONT_SIZES.lg, fontWeight: '700'},
  logoutBtn:    {marginHorizontal: SPACING.xl, marginTop: SPACING.md, borderWidth: 2, borderColor: COLORS.redLight, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center', backgroundColor: COLORS.redLight},
  logoutText:   {color: COLORS.red, fontWeight: '700', fontSize: FONT_SIZES.base},
  versionText:  {textAlign: 'center', color: COLORS.gray400, fontSize: FONT_SIZES.xs, marginTop: SPACING.xl},
});

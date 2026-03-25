// ProfileScreen.js
import React, {useState} from 'react';
import {View, Text, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, TextInput} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useDispatch, useSelector} from 'react-redux';
import {logout, selectUser} from '../../store/slices/authSlice';
import {selectPastOrders} from '../../store/slices/ordersSlice';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {usersAPI} from '../../utils/api';

export default function ProfileScreen({ navigation }) {
  const dispatch    = useDispatch();
  const user        = useSelector(selectUser);
  const pastOrders  = useSelector(selectPastOrders);
  const [name,    setName]  = useState(user?.name || 'Food Lover');
  const [editing, setEdit]  = useState(false);
  const [saved,   setSaved] = useState(false);
  const [saving,  setSaving] = useState(false);

  const totalSpent = pastOrders.reduce((acc, o) => acc + (o.total || 0), 0);

  const handleSave = async () => {
    setEdit(false);
    if (!user?.id || !name.trim()) return;
    setSaving(true);
    try {
      await usersAPI.update(user.id, {name: name.trim()});
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // non-blocking — name stays updated locally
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
            <Text style={styles.avatarEmoji}>👤</Text>
          </View>
          {editing ? (
            <TextInput
              style={styles.nameInput}
              value={name}
              onChangeText={setName}
              autoFocus
              onBlur={handleSave}
              returnKeyType="done"
              onSubmitEditing={handleSave}
            />
          ) : (
            <TouchableOpacity onPress={() => setEdit(true)}>
              <Text style={styles.nameText}>{name} ✏️</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.phoneText}>{user?.phone || '+91 98765 43210'}</Text>
          <View style={styles.pillRow}>
            <View style={styles.pill}><Text style={styles.pillText}>Customer</Text></View>
          </View>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            {label: 'Orders', value: String(pastOrders.length || 0)},
            {label: 'Total Spent', value: `₹${totalSpent}`},
            {label: 'Fav Stall', value: '🏆'},
          ].map(s => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statVal}>{s.value}</Text>
              <Text style={styles.statLbl}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          {[
            {icon: '🔔', title: 'Notifications',     sub: 'Order updates, offers',       route: 'Notifications'},
            {icon: '📍', title: 'Saved Addresses',   sub: 'Table numbers, pickup spots',  route: 'SavedAddresses'},
            {icon: '💳', title: 'Payment Methods',   sub: 'UPI, Cards, Wallets',          route: 'PaymentMethods'},
            {icon: '🛡️', title: 'Privacy & Security', sub: 'Data, permissions',           route: 'PrivacySecurity'},
          ].map(item => (
            <TouchableOpacity key={item.title} style={styles.settingRow} activeOpacity={0.7}
              onPress={() => navigation?.navigate(item.route)}>
              <Text style={styles.settingIcon}>{item.icon}</Text>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>{item.title}</Text>
                <Text style={styles.settingSub}>{item.sub}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={() => dispatch(logout())} activeOpacity={0.8}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        {saved && (
          <View style={styles.savedBanner}>
            <Text style={styles.savedText}>✓ Profile updated</Text>
          </View>
        )}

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
  avatarEmoji:  {fontSize: 36},
  nameText:     {fontSize: FONT_SIZES.h3, fontWeight: '800', color: COLORS.white},
  nameInput:    {fontSize: FONT_SIZES.xl, fontWeight: '700', color: COLORS.white, borderBottomWidth: 1.5, borderBottomColor: 'rgba(255,255,255,0.5)', paddingVertical: 4, minWidth: 160, textAlign: 'center'},
  phoneText:    {fontSize: FONT_SIZES.base, color: 'rgba(255,255,255,0.7)', marginTop: 4},
  pillRow:      {flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md},
  pill:         {backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: 4},
  pillText:     {color: 'rgba(255,255,255,0.9)', fontSize: FONT_SIZES.xs, fontWeight: '600'},
  statsRow:     {flexDirection: 'row', margin: SPACING.xl, gap: SPACING.md, marginTop: -SPACING.xxl},
  statCard:     {flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center', ...SHADOWS.md},
  statVal:      {fontSize: FONT_SIZES.md, fontWeight: '800', color: COLORS.lav700},
  statLbl:      {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, marginTop: 2, textAlign: 'center'},
  section:      {backgroundColor: COLORS.white, marginHorizontal: SPACING.xl, borderRadius: RADIUS.xl, padding: SPACING.xl, ...SHADOWS.sm},
  sectionTitle: {fontSize: FONT_SIZES.lg, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.md},
  settingRow:   {flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.gray100, gap: SPACING.md},
  settingIcon:  {fontSize: 22, width: 36, textAlign: 'center'},
  settingInfo:  {flex: 1},
  settingTitle: {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.text},
  settingSub:   {fontSize: FONT_SIZES.sm, color: COLORS.textMuted, marginTop: 1},
  chevron:      {fontSize: 20, color: COLORS.gray400, fontWeight: '300'},
  logoutBtn:    {marginHorizontal: SPACING.xl, marginTop: SPACING.xl, borderWidth: 2, borderColor: COLORS.redLight, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center', backgroundColor: COLORS.redLight},
  logoutText:   {color: COLORS.red, fontWeight: '700', fontSize: FONT_SIZES.base},
  savedBanner:  {marginHorizontal: SPACING.xl, marginTop: SPACING.md, backgroundColor: COLORS.greenLight, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center'},
  savedText:    {color: COLORS.greenDark, fontWeight: '700', fontSize: FONT_SIZES.sm},
  versionText:  {textAlign: 'center', color: COLORS.gray400, fontSize: FONT_SIZES.xs, marginTop: SPACING.xl},
});

import React, {useState} from 'react';
import {
  View, Text, ScrollView, Switch, TouchableOpacity,
  StyleSheet, SafeAreaView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';

const SECTIONS = [
  {
    title: 'Order Updates',
    items: [
      {id: 'order_confirmed',  icon: '✅', label: 'Order Confirmed',     sub: 'When your order is placed successfully',  default: true},
      {id: 'order_preparing',  icon: '👨‍🍳', label: 'Order Being Prepared', sub: 'When the stall starts preparing your food', default: true},
      {id: 'order_ready',      icon: '🔔', label: 'Order Ready',          sub: 'When your order is ready for pickup',      default: true},
      {id: 'order_collected',  icon: '🎉', label: 'Order Collected',      sub: 'Confirmation when order is picked up',     default: false},
    ],
  },
  {
    title: 'Offers & Promotions',
    items: [
      {id: 'event_offers',   icon: '🏷️', label: 'Event Offers',      sub: 'Deals and discounts at live events',  default: true},
      {id: 'new_stalls',     icon: '🍜', label: 'New Stall Alerts',  sub: 'When new stalls join your event',     default: false},
      {id: 'flash_deals',    icon: '⚡', label: 'Flash Deals',       sub: 'Limited-time offers near you',        default: true},
    ],
  },
  {
    title: 'App & Account',
    items: [
      {id: 'app_updates',    icon: '📱', label: 'App Updates',       sub: 'New features and improvements',       default: false},
      {id: 'account_alerts', icon: '🛡️', label: 'Account Alerts',   sub: 'Security and login notifications',    default: true},
    ],
  },
];

export default function NotificationsScreen({navigation}) {
  const initialState = {};
  SECTIONS.forEach(s => s.items.forEach(i => { initialState[i.id] = i.default; }));
  const [prefs, setPrefs] = useState(initialState);
  const [saved, setSaved] = useState(false);

  const toggle = (id) => setPrefs(p => ({...p, [id]: !p[id]}));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <LinearGradient colors={[COLORS.lav700, COLORS.lav500]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Notifications</Text>
          <Text style={styles.headerSub}>Manage your alert preferences</Text>
        </View>
        <Text style={styles.headerIcon}>🔔</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {SECTIONS.map((section, si) => (
          <View key={si} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.card}>
              {section.items.map((item, idx) => (
                <View key={item.id}>
                  <View style={styles.row}>
                    <Text style={styles.rowIcon}>{item.icon}</Text>
                    <View style={styles.rowInfo}>
                      <Text style={styles.rowLabel}>{item.label}</Text>
                      <Text style={styles.rowSub}>{item.sub}</Text>
                    </View>
                    <Switch
                      value={prefs[item.id]}
                      onValueChange={() => toggle(item.id)}
                      trackColor={{false: COLORS.gray200, true: COLORS.lav300}}
                      thumbColor={prefs[item.id] ? COLORS.lav600 : COLORS.gray400}
                    />
                  </View>
                  {idx < section.items.length - 1 && <View style={styles.divider} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
          <LinearGradient colors={[COLORS.lav600, COLORS.lav500]} style={styles.saveBtnGrad}>
            <Text style={styles.saveBtnText}>{saved ? '✓  Saved!' : 'Save Preferences'}</Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.footnote}>
          You can always change these in Settings. Critical order alerts may still be sent regardless of preferences.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         {flex: 1, backgroundColor: COLORS.background},
  header:       {flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.xl,
                  paddingTop: SPACING.lg, paddingBottom: SPACING.xl, gap: SPACING.md},
  backBtn:      {width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)',
                  alignItems: 'center', justifyContent: 'center'},
  backArrow:    {fontSize: 18, color: COLORS.white, fontWeight: '700'},
  headerText:   {flex: 1},
  headerTitle:  {fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.white},
  headerSub:    {fontSize: FONT_SIZES.sm, color: 'rgba(255,255,255,0.75)', marginTop: 2},
  headerIcon:   {fontSize: 28},
  scroll:       {flex: 1},
  scrollContent:{padding: SPACING.xl, paddingBottom: 40, gap: 6},
  section:      {marginBottom: SPACING.md},
  sectionTitle: {fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.lav700,
                  textTransform: 'uppercase', letterSpacing: 0.8,
                  marginBottom: SPACING.sm, marginLeft: 4},
  card:         {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, ...SHADOWS.sm, overflow: 'hidden'},
  row:          {flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg,
                  paddingVertical: SPACING.md, gap: SPACING.md},
  rowIcon:      {fontSize: 22, width: 32, textAlign: 'center'},
  rowInfo:      {flex: 1},
  rowLabel:     {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.text},
  rowSub:       {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, marginTop: 2},
  divider:      {height: 1, backgroundColor: COLORS.gray100, marginLeft: 64},
  saveBtn:      {marginTop: SPACING.lg, borderRadius: RADIUS.lg, overflow: 'hidden'},
  saveBtnGrad:  {paddingVertical: SPACING.lg, alignItems: 'center', justifyContent: 'center'},
  saveBtnText:  {fontSize: FONT_SIZES.lg, fontWeight: '700', color: COLORS.white},
  footnote:     {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, textAlign: 'center',
                  marginTop: SPACING.lg, lineHeight: 18, paddingHorizontal: SPACING.md},
});

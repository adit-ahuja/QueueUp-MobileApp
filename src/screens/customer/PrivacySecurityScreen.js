import React, {useState} from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Switch,
  StyleSheet, SafeAreaView, Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';

export default function PrivacySecurityScreen({navigation}) {
  const [locationAlways,  setLocationAlways]  = useState(false);
  const [shareActivity,   setShareActivity]   = useState(true);
  const [personalisedAds, setPersonalisedAds] = useState(false);
  const [analytics,       setAnalytics]       = useState(true);

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your QueueUp account and all your data. This action cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Delete', style: 'destructive', onPress: () =>
          Alert.alert('Request Submitted', 'Your account deletion request has been submitted. You will receive a confirmation email.')},
      ]
    );
  };

  const handleChangePhone = () => {
    Alert.alert('Change Phone Number', 'A verification OTP will be sent to confirm your new number.', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Proceed', onPress: () => navigation.navigate && navigation.navigate('PhoneChange')},
    ]);
  };

  const handleDownloadData = () => {
    Alert.alert('Download Your Data', 'We\'ll prepare a copy of your data and send it to your registered email within 48 hours.', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Request Download', onPress: () =>
        Alert.alert('Request Submitted', 'You\'ll receive your data export link via email.')},
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={[COLORS.lav700, COLORS.lav500]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Privacy & Security</Text>
          <Text style={styles.headerSub}>Data, permissions & account</Text>
        </View>
        <Text style={styles.headerIcon}>🛡️</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {/* Account Security */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Security</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={handleChangePhone}>
              <View style={styles.actionIconWrap}>
                <Text style={{fontSize: 20}}>📱</Text>
              </View>
              <View style={styles.actionInfo}>
                <Text style={styles.actionLabel}>Phone Number</Text>
                <Text style={styles.actionSub}>Change your registered number</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.actionRow} activeOpacity={0.7}
              onPress={() => Alert.alert('Active Sessions', 'You are currently logged in on 1 device.')}>
              <View style={styles.actionIconWrap}>
                <Text style={{fontSize: 20}}>📲</Text>
              </View>
              <View style={styles.actionInfo}>
                <Text style={styles.actionLabel}>Active Sessions</Text>
                <Text style={styles.actionSub}>Manage devices where you're logged in</Text>
              </View>
              <View style={styles.sessionBadge}>
                <Text style={styles.sessionBadgeText}>1 active</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.actionRow} activeOpacity={0.7}
              onPress={() => Alert.alert('Login History', 'Last login: Today at 10:32 AM from Pune, India')}>
              <View style={styles.actionIconWrap}>
                <Text style={{fontSize: 20}}>🕐</Text>
              </View>
              <View style={styles.actionInfo}>
                <Text style={styles.actionLabel}>Login History</Text>
                <Text style={styles.actionSub}>See recent account activity</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Permissions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Permissions</Text>
          <View style={styles.card}>
            {[
              {icon: '📍', label: 'Location (Always On)',  sub: 'Used to find nearby stalls and events',
               value: locationAlways,  setter: setLocationAlways},
            ].map((perm, idx, arr) => (
              <View key={perm.label}>
                <View style={styles.row}>
                  <View style={styles.actionIconWrap}>
                    <Text style={{fontSize: 20}}>{perm.icon}</Text>
                  </View>
                  <View style={styles.rowInfo}>
                    <Text style={styles.actionLabel}>{perm.label}</Text>
                    <Text style={styles.actionSub}>{perm.sub}</Text>
                  </View>
                  <Switch
                    value={perm.value}
                    onValueChange={perm.setter}
                    trackColor={{false: COLORS.gray200, true: COLORS.lav300}}
                    thumbColor={perm.value ? COLORS.lav600 : COLORS.gray400}
                  />
                </View>
                {idx < arr.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>
        </View>

        {/* Data & Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data & Privacy</Text>
          <View style={styles.card}>
            {[
              {icon: '📊', label: 'Share Activity Data',   sub: 'Help improve QueueUp with usage analytics',
               value: shareActivity,   setter: setShareActivity},
              {icon: '🎯', label: 'Personalised Offers',   sub: 'Receive relevant deals based on your orders',
               value: personalisedAds, setter: setPersonalisedAds},
              {icon: '📈', label: 'Analytics & Reporting', sub: 'Anonymous data to improve app performance',
               value: analytics,       setter: setAnalytics},
            ].map((item, idx, arr) => (
              <View key={item.label}>
                <View style={styles.row}>
                  <View style={styles.actionIconWrap}>
                    <Text style={{fontSize: 20}}>{item.icon}</Text>
                  </View>
                  <View style={styles.rowInfo}>
                    <Text style={styles.actionLabel}>{item.label}</Text>
                    <Text style={styles.actionSub}>{item.sub}</Text>
                  </View>
                  <Switch
                    value={item.value}
                    onValueChange={item.setter}
                    trackColor={{false: COLORS.gray200, true: COLORS.lav300}}
                    thumbColor={item.value ? COLORS.lav600 : COLORS.gray400}
                  />
                </View>
                {idx < arr.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>
        </View>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal & Documents</Text>
          <View style={styles.card}>
            {[
              {icon: '📄', label: 'Privacy Policy',    sub: 'How we handle your data'},
              {icon: '📋', label: 'Terms of Service',  sub: 'Rules and guidelines for using QueueUp'},
              {icon: '🍪', label: 'Cookie Policy',     sub: 'Our use of cookies and tracking'},
            ].map((doc, idx, arr) => (
              <View key={doc.label}>
                <TouchableOpacity style={styles.actionRow} activeOpacity={0.7}
                  onPress={() => Alert.alert(doc.label, 'Opening document...')}>
                  <View style={styles.actionIconWrap}>
                    <Text style={{fontSize: 20}}>{doc.icon}</Text>
                  </View>
                  <View style={styles.actionInfo}>
                    <Text style={styles.actionLabel}>{doc.label}</Text>
                    <Text style={styles.actionSub}>{doc.sub}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </TouchableOpacity>
                {idx < arr.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>
        </View>

        {/* Your Data */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Data</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={handleDownloadData}>
              <View style={styles.actionIconWrap}>
                <Text style={{fontSize: 20}}>⬇️</Text>
              </View>
              <View style={styles.actionInfo}>
                <Text style={styles.actionLabel}>Download My Data</Text>
                <Text style={styles.actionSub}>Get a copy of all your account data</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={handleDeleteAccount}>
              <View style={[styles.actionIconWrap, {backgroundColor: COLORS.redLight}]}>
                <Text style={{fontSize: 20}}>🗑️</Text>
              </View>
              <View style={styles.actionInfo}>
                <Text style={[styles.actionLabel, {color: COLORS.red}]}>Delete Account</Text>
                <Text style={styles.actionSub}>Permanently remove your account and data</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.footnote}>
          QueueUp is committed to your privacy. We never sell your personal data to third parties. For any concerns, contact privacy@queueup.in
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           {flex: 1, backgroundColor: COLORS.background},
  header:         {flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.xl,
                    paddingTop: SPACING.lg, paddingBottom: SPACING.xl, gap: SPACING.md},
  backBtn:        {width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)',
                    alignItems: 'center', justifyContent: 'center'},
  backArrow:      {fontSize: 18, color: COLORS.white, fontWeight: '700'},
  headerText:     {flex: 1},
  headerTitle:    {fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.white},
  headerSub:      {fontSize: FONT_SIZES.sm, color: 'rgba(255,255,255,0.75)', marginTop: 2},
  headerIcon:     {fontSize: 28},
  scroll:         {flex: 1},
  scrollContent:  {padding: SPACING.xl, paddingBottom: 40, gap: 6},
  section:        {marginBottom: SPACING.md},
  sectionTitle:   {fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.lav700,
                    textTransform: 'uppercase', letterSpacing: 0.8,
                    marginBottom: SPACING.sm, marginLeft: 4},
  card:           {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, ...SHADOWS.sm, overflow: 'hidden'},
  actionRow:      {flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md},
  actionIconWrap: {width: 40, height: 40, borderRadius: RADIUS.md, backgroundColor: COLORS.lav50,
                    alignItems: 'center', justifyContent: 'center'},
  actionInfo:     {flex: 1},
  actionLabel:    {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.text},
  actionSub:      {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, marginTop: 2},
  chevron:        {fontSize: 20, color: COLORS.gray400},
  sessionBadge:   {backgroundColor: COLORS.greenLight, borderRadius: RADIUS.full,
                    paddingHorizontal: 8, paddingVertical: 3},
  sessionBadgeText:{fontSize: FONT_SIZES.xs, fontWeight: '700', color: COLORS.greenDark},
  divider:        {height: 1, backgroundColor: COLORS.gray100},
  row:            {flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md},
  rowInfo:        {flex: 1},
  footnote:       {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, textAlign: 'center',
                    marginTop: SPACING.md, lineHeight: 18, paddingHorizontal: SPACING.md},
});

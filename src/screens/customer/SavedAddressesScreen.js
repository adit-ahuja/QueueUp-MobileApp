import React, {useState} from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  SafeAreaView, TextInput, Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';

const ICONS = {
  'Table':    '🪑',
  'Pickup':   '📍',
  'Entrance': '🚪',
  'Other':    '📌',
};

const INITIAL_SPOTS = [
  {id: '1', type: 'Table',  label: 'Table 12',       detail: 'Near the main stage, Row B', isDefault: true},
  {id: '2', type: 'Pickup', label: 'Pickup Counter A', detail: 'Food court entrance, left side', isDefault: false},
];

export default function SavedAddressesScreen({navigation}) {
  const [spots, setSpots]         = useState(INITIAL_SPOTS);
  const [adding, setAdding]       = useState(false);
  const [newLabel, setNewLabel]   = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newType, setNewType]     = useState('Table');

  const handleDelete = (id) => {
    Alert.alert('Remove Spot', 'Are you sure you want to remove this saved spot?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Remove', style: 'destructive', onPress: () => setSpots(s => s.filter(x => x.id !== id))},
    ]);
  };

  const handleSetDefault = (id) => {
    setSpots(s => s.map(x => ({...x, isDefault: x.id === id})));
  };

  const handleAdd = () => {
    if (!newLabel.trim()) return;
    const newSpot = {
      id: String(Date.now()),
      type: newType,
      label: newLabel.trim(),
      detail: newDetail.trim(),
      isDefault: spots.length === 0,
    };
    setSpots(s => [...s, newSpot]);
    setNewLabel('');
    setNewDetail('');
    setNewType('Table');
    setAdding(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={[COLORS.lav700, COLORS.lav500]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Saved Spots</Text>
          <Text style={styles.headerSub}>Table numbers & pickup locations</Text>
        </View>
        <Text style={styles.headerIcon}>📍</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {spots.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={{fontSize: 48}}>📍</Text>
            <Text style={styles.emptyTitle}>No saved spots yet</Text>
            <Text style={styles.emptySub}>Add your table number or pickup point for faster ordering</Text>
          </View>
        )}

        {spots.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Saved Spots</Text>
            <View style={styles.card}>
              {spots.map((spot, idx) => (
                <View key={spot.id}>
                  <View style={styles.spotRow}>
                    <View style={[styles.spotIconWrap,
                      spot.isDefault && {backgroundColor: COLORS.lav100}]}>
                      <Text style={styles.spotIcon}>{ICONS[spot.type] || '📌'}</Text>
                    </View>
                    <View style={styles.spotInfo}>
                      <View style={styles.spotLabelRow}>
                        <Text style={styles.spotLabel}>{spot.label}</Text>
                        {spot.isDefault && (
                          <View style={styles.defaultBadge}>
                            <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                          </View>
                        )}
                      </View>
                      {!!spot.detail && (
                        <Text style={styles.spotDetail}>{spot.detail}</Text>
                      )}
                      <Text style={styles.spotType}>{spot.type}</Text>
                    </View>
                  </View>
                  <View style={styles.spotActions}>
                    {!spot.isDefault && (
                      <TouchableOpacity onPress={() => handleSetDefault(spot.id)}
                        style={styles.actionBtn}>
                        <Text style={styles.actionBtnText}>Set Default</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity onPress={() => handleDelete(spot.id)}
                      style={[styles.actionBtn, styles.actionBtnDanger]}>
                      <Text style={styles.actionBtnDangerText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                  {idx < spots.length - 1 && <View style={styles.divider} />}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Add new spot form */}
        {adding ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add New Spot</Text>
            <View style={styles.card}>
              {/* Type selector */}
              <View style={styles.typeRow}>
                {Object.keys(ICONS).map(type => (
                  <TouchableOpacity key={type}
                    style={[styles.typeChip, newType === type && styles.typeChipActive]}
                    onPress={() => setNewType(type)}>
                    <Text style={[styles.typeChipText, newType === type && styles.typeChipTextActive]}>
                      {ICONS[type]} {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.divider} />
              <View style={styles.inputWrap}>
                <Text style={styles.inputLabel}>Label *</Text>
                <TextInput
                  style={styles.input}
                  value={newLabel}
                  onChangeText={setNewLabel}
                  placeholder="e.g. Table 7, Counter B"
                  placeholderTextColor={COLORS.gray400}
                />
              </View>
              <View style={styles.divider} />
              <View style={styles.inputWrap}>
                <Text style={styles.inputLabel}>Details (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={newDetail}
                  onChangeText={setNewDetail}
                  placeholder="e.g. Near the stage, left side"
                  placeholderTextColor={COLORS.gray400}
                />
              </View>
              <View style={styles.formActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setAdding(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.addConfirmBtn} onPress={handleAdd}
                  activeOpacity={0.85}>
                  <LinearGradient colors={[COLORS.lav600, COLORS.lav500]} style={styles.addConfirmGrad}>
                    <Text style={styles.addConfirmText}>Save Spot</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={styles.addNewBtn} onPress={() => setAdding(true)}
            activeOpacity={0.85}>
            <Text style={styles.addNewIcon}>＋</Text>
            <Text style={styles.addNewText}>Add New Spot</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.footnote}>
          Saved spots help stall owners find you faster. You can save your table number or a pickup location.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             {flex: 1, backgroundColor: COLORS.background},
  header:           {flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.xl,
                      paddingTop: SPACING.lg, paddingBottom: SPACING.xl, gap: SPACING.md},
  backBtn:          {width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)',
                      alignItems: 'center', justifyContent: 'center'},
  backArrow:        {fontSize: 18, color: COLORS.white, fontWeight: '700'},
  headerText:       {flex: 1},
  headerTitle:      {fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.white},
  headerSub:        {fontSize: FONT_SIZES.sm, color: 'rgba(255,255,255,0.75)', marginTop: 2},
  headerIcon:       {fontSize: 28},
  scroll:           {flex: 1},
  scrollContent:    {padding: SPACING.xl, paddingBottom: 40, gap: 6},
  section:          {marginBottom: SPACING.md},
  sectionTitle:     {fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.lav700,
                      textTransform: 'uppercase', letterSpacing: 0.8,
                      marginBottom: SPACING.sm, marginLeft: 4},
  card:             {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, ...SHADOWS.sm, overflow: 'hidden'},
  spotRow:          {flexDirection: 'row', alignItems: 'flex-start', padding: SPACING.lg, gap: SPACING.md},
  spotIconWrap:     {width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: COLORS.gray100,
                      alignItems: 'center', justifyContent: 'center'},
  spotIcon:         {fontSize: 22},
  spotInfo:         {flex: 1, gap: 3},
  spotLabelRow:     {flexDirection: 'row', alignItems: 'center', gap: SPACING.sm},
  spotLabel:        {fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.text},
  defaultBadge:     {backgroundColor: COLORS.lav100, borderRadius: RADIUS.full,
                      paddingHorizontal: 8, paddingVertical: 2},
  defaultBadgeText: {fontSize: FONT_SIZES.xs, fontWeight: '700', color: COLORS.lav700},
  spotDetail:       {fontSize: FONT_SIZES.sm, color: COLORS.textMuted},
  spotType:         {fontSize: FONT_SIZES.xs, color: COLORS.lav500, fontWeight: '600'},
  spotActions:      {flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.lg,
                      paddingBottom: SPACING.md},
  actionBtn:        {paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.sm,
                      borderWidth: 1.5, borderColor: COLORS.lav300},
  actionBtnText:    {fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.lav600},
  actionBtnDanger:  {borderColor: COLORS.redLight},
  actionBtnDangerText:{fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.red},
  divider:          {height: 1, backgroundColor: COLORS.gray100},
  typeRow:          {flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, padding: SPACING.lg},
  typeChip:         {paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.full,
                      borderWidth: 1.5, borderColor: COLORS.lav200, backgroundColor: COLORS.lav50},
  typeChipActive:   {backgroundColor: COLORS.lav600, borderColor: COLORS.lav600},
  typeChipText:     {fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.lav700},
  typeChipTextActive:{color: COLORS.white},
  inputWrap:        {padding: SPACING.lg, gap: 6},
  inputLabel:       {fontSize: FONT_SIZES.xs, fontWeight: '700', color: COLORS.lav700,
                      textTransform: 'uppercase', letterSpacing: 0.5},
  input:            {fontSize: FONT_SIZES.base, color: COLORS.text, paddingVertical: 4},
  formActions:      {flexDirection: 'row', gap: SPACING.md, padding: SPACING.lg},
  cancelBtn:        {flex: 1, paddingVertical: SPACING.md, alignItems: 'center', borderRadius: RADIUS.lg,
                      borderWidth: 2, borderColor: COLORS.gray200},
  cancelBtnText:    {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.textMuted},
  addConfirmBtn:    {flex: 2, borderRadius: RADIUS.lg, overflow: 'hidden'},
  addConfirmGrad:   {paddingVertical: SPACING.md, alignItems: 'center'},
  addConfirmText:   {fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.white},
  addNewBtn:        {flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                      gap: SPACING.sm, backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
                      paddingVertical: SPACING.lg, marginBottom: SPACING.md,
                      borderWidth: 2, borderColor: COLORS.lav200, borderStyle: 'dashed', ...SHADOWS.sm},
  addNewIcon:       {fontSize: 20, color: COLORS.lav600, fontWeight: '700'},
  addNewText:       {fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.lav600},
  emptyState:       {alignItems: 'center', paddingVertical: SPACING.xxxl, gap: SPACING.md},
  emptyTitle:       {fontSize: FONT_SIZES.xl, fontWeight: '700', color: COLORS.text},
  emptySub:         {fontSize: FONT_SIZES.sm, color: COLORS.textMuted, textAlign: 'center',
                      paddingHorizontal: SPACING.xl},
  footnote:         {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, textAlign: 'center',
                      marginTop: SPACING.md, lineHeight: 18, paddingHorizontal: SPACING.md},
});

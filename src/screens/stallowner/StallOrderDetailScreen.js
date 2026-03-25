import React from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView} from 'react-native';
import {ScreenHeader, TrustScore, VegIndicator, PrimaryButton, OutlineButton} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import GhostPattern from '../../components/common/GhostPattern';
import useGhostPattern from '../../hooks/useGhostPattern';

export default function StallOrderDetailScreen({navigation, route}) {
  const order = route?.params?.order || {
    id: 'QU-2847', customer: 'Riya Sharma', table: 'Table 4',
    items: [], count: 0,
    status: 'pending', trust: 92, total: 0, minutesAgo: 0,
    note: '',
  };

  // order.items comes from the normalised order passed by StallDashboardScreen.
  // Shape per normaliseOrder(): [{ menu_item_id, quantity, unit_price }]
  // We also accept the richer shape from ordersAPI.getById() which may include `name` and `is_veg`.
  const ITEMS = Array.isArray(order.items)
    ? order.items.map((item, i) => ({
        id:    String(item.menu_item_id ?? item.id ?? i),
        name:  item.name       ?? `Item ${i + 1}`,
        custom: item.customisation ?? item.notes ?? '',
        price: Number(item.unit_price ?? item.price ?? 0),
        qty:   Number(item.quantity   ?? item.qty  ?? 1),
        isVeg: item.is_veg     ?? item.isVeg       ?? false,
      }))
    : [];

  const STATUS_LABELS = {
    pending:   'NEW',
    paid:      'NEW',
    preparing: 'PREPARING',
    ready:     'READY ✓',
    collected: 'COLLECTED',
    cancelled: 'CANCELLED',
  };
  const statusLabel = STATUS_LABELS[order.status] ?? 'NEW';
  // When both screens are open simultaneously, they receive the same seed from the
  // server → identical rings, speeds, and center code. Patterns must match to hand over.
  const {pattern, centerCode, expired, loading, error} = useGhostPattern(
    order.id,
    order.status,
  );

  function handleAccept() {
    navigation.goBack();
  }

  function handleReject() {
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader
        title={`Order #${order.id}`}
        onBack={() => navigation.goBack()}
        right={
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>{statusLabel}</Text>
          </View>
        }
      />

      <ScrollView style={styles.scroll} contentContainerStyle={{padding: SPACING.lg, gap: SPACING.md, paddingBottom: 100}} showsVerticalScrollIndicator={false}>

        {/* Customer Info */}
        <View style={styles.card}>
          <View style={styles.customerRow}>
            <View style={styles.avatar}>
              <Text style={{fontSize: 20}}>👤</Text>
            </View>
            <View style={{flex: 1}}>
              <Text style={styles.customerName}>{order.customer}</Text>
              <Text style={styles.customerMeta}>{order.table ? order.table + ' · ' : ''}Just now</Text>
            </View>
            <TrustScore score={order.trust} />
          </View>
          <View style={styles.verifiedBox}>
            <Text style={styles.verifiedText}>✅ Verified customer · No fraud history · 14 past orders</Text>
          </View>
        </View>

        {/* Items */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Items Ordered</Text>
          {ITEMS.map((item, idx) => (
            <View key={item.id} style={[styles.itemRow, idx === ITEMS.length - 1 && {borderBottomWidth: 0}]}>
              <VegIndicator isVeg={item.isVeg} />
              <View style={{flex: 1}}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemCustom}>{item.custom} · × {item.qty}</Text>
              </View>
              <Text style={styles.itemPrice}>₹{item.price}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <Text style={styles.totalLabel}>Total Paid</Text>
            <Text style={styles.totalValue}>₹{order.total}</Text>
          </View>
        </View>

        {/* Customer Note */}
        {order.note && (
          <View style={styles.noteCard}>
            <Text style={styles.noteTitle}>📝 Customer Note</Text>
            <Text style={styles.noteText}>{order.note}</Text>
          </View>
        )}

        {/* Ghost Order Verification — shown when order is ready or collected */}
        {(order.status === 'ready' || order.status === 'collected') ? (
          <View style={styles.ghostCard}>
            <Text style={styles.ghostTitle}>
              {expired ? 'Order Handed Over' : 'Verify customer pattern'}
            </Text>

            <GhostPattern
              pattern={pattern}
              centerCode={centerCode}
              expired={expired}
              loading={loading}
              size={200}
            />

            {!expired && (
              <Text style={styles.ghostHint}>
                Pattern and code must match customer's screen exactly
              </Text>
            )}

            {error ? (
              <Text style={styles.ghostError}>{error}</Text>
            ) : null}
          </View>
        ) : null}

      </ScrollView>

      <View style={styles.bottomBar}>
        <OutlineButton title="Reject" onPress={handleReject} style={{flex: 1, paddingVertical: 12}} />
        <PrimaryButton title="✅ Accept & Prepare" onPress={handleAccept} style={{flex: 2}} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          {flex: 1, backgroundColor: COLORS.background},
  scroll:        {flex: 1},
  card:          {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, ...SHADOWS.sm},
  cardTitle:     {fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.text, marginBottom: 14},
  customerRow:   {flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14},
  avatar:        {width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.lav100, alignItems: 'center', justifyContent: 'center'},
  customerName:  {fontSize: FONT_SIZES.lg, fontWeight: '700', color: COLORS.text},
  customerMeta:  {fontSize: 13, color: COLORS.textMuted},
  verifiedBox:   {backgroundColor: COLORS.greenLight, borderRadius: 10, padding: 10},
  verifiedText:  {fontSize: 13, fontWeight: '600', color: COLORS.greenDark},
  itemRow:       {flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.gray100},
  itemName:      {fontSize: FONT_SIZES.md, fontWeight: '600', color: COLORS.text},
  itemCustom:    {fontSize: FONT_SIZES.sm, color: COLORS.textMuted},
  itemPrice:     {fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text},
  divider:       {height: 1, backgroundColor: COLORS.gray100, marginVertical: 12},
  totalLabel:    {fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text},
  totalValue:    {fontSize: FONT_SIZES.md, fontWeight: '800', color: COLORS.lav700},
  noteCard:      {backgroundColor: COLORS.orangeLight, borderRadius: RADIUS.md, padding: SPACING.lg, borderWidth: 1, borderColor: '#FDE68A'},
  noteTitle:     {fontSize: 13, fontWeight: '700', color: COLORS.orangeDark, marginBottom: 4},
  noteText:      {fontSize: 13, color: COLORS.orangeDark},
  newBadge:      {backgroundColor: COLORS.orangeLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8},
  newBadgeText:  {color: COLORS.orangeDark, fontSize: 11, fontWeight: '700'},
  bottomBar:     {position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.gray100, padding: SPACING.xl, flexDirection: 'row', gap: 10},
  ghostCard:     {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.xl, alignItems: 'center', ...SHADOWS.sm},
  ghostTitle:    {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.text, marginBottom: 20, textAlign: 'center'},
  ghostHint:     {fontSize: 12, color: COLORS.textMuted, marginTop: 16, textAlign: 'center'},
  ghostError:    {fontSize: 12, color: COLORS.red, marginTop: 8, textAlign: 'center'},
});

import React, {useState, useEffect, useCallback} from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useSelector} from 'react-redux';
import {selectUser} from '../../store/slices/authSlice';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {ordersAPI} from '../../utils/api';

const RANK_COLORS = [COLORS.lav600, COLORS.lav300, COLORS.lav100];
const RANK_TEXT   = [COLORS.white,  COLORS.lav800, COLORS.lav800];
const ITEM_EMOJIS = ['🍛', '🧀', '🥘', '🍔', '🥗', '🍕', '🥡', '🍜'];

// ─── Computation helpers ────────────────────────────────────────────────────

function computeSummary(orders) {
  const DONE_STATUSES = ['collected', 'ready', 'preparing', 'paid'];
  const completed     = orders.filter(o => DONE_STATUSES.includes(o.status));

  const totalRevenue  = completed.reduce((acc, o) => acc + (o.total ?? o.amount ?? 0), 0);
  const orderCount    = completed.length;
  const avgOrder      = orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0;

  // Top items — flatten all line items and group by name
  const itemMap = {};
  completed.forEach(o => {
    (o.items ?? []).forEach(item => {
      const name = item.name ?? 'Unknown';
      if (!itemMap[name]) itemMap[name] = {name, orders: 0, revenue: 0};
      itemMap[name].orders  += item.qty ?? 1;
      itemMap[name].revenue += (item.price ?? 0) * (item.qty ?? 1);
    });
  });
  const topItems = Object.values(itemMap)
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 5)
    .map((item, i) => ({...item, rank: i + 1, emoji: ITEM_EMOJIS[i % ITEM_EMOJIS.length]}));

  // Peak hours — bucket orders by hour of creation
  const hourMap = {};
  completed.forEach(o => {
    if (!o.created_at) return;
    const hour = new Date(o.created_at).getHours();
    hourMap[hour] = (hourMap[hour] ?? 0) + 1;
  });
  const peakHours = buildPeakHours(hourMap);

  // Fraud / trust stats
  const trustScores = completed.map(o => o.trust_score ?? o.trustScore).filter(Boolean);
  const avgTrust    = trustScores.length > 0
    ? Math.round(trustScores.reduce((a, b) => a + b, 0) / trustScores.length)
    : null;
  const fraudFlags  = completed.filter(o => (o.trust_score ?? o.trustScore ?? 100) < 50).length;

  return {totalRevenue, orderCount, avgOrder, topItems, peakHours, avgTrust, fraudFlags};
}

function buildPeakHours(hourMap) {
  // Show an 8-hour window around the busiest hour, or 12–7 PM as fallback
  const hours = Object.keys(hourMap).map(Number);
  const windowStart = hours.length > 0 ? Math.max(0, Math.min(...hours)) : 12;
  const slots = Array.from({length: 7}, (_, i) => {
    const h    = windowStart + i;
    const count = hourMap[h] ?? 0;
    const label = h === 12 ? '12P' : h < 12 ? `${h}A` : h === 24 ? '12A' : `${h - 12}P`;
    return {label, orders: count, h};
  });
  const max = Math.max(...slots.map(s => s.orders), 1);
  return slots.map(s => ({...s, height: Math.max(8, Math.round((s.orders / max) * 60))}));
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function SalesSummaryScreen() {
  const user    = useSelector(selectUser);
  const stallId = user?.stall_id ?? user?.stallId ?? user?.id;

  const [period,  setPeriod]  = useState('Today');
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const loadSummary = useCallback(async () => {
    if (!stallId) return;
    try {
      setLoading(true);
      setError(null);
      const res    = await ordersAPI.getByStall(stallId);
      const orders = res.data?.orders ?? res.data ?? [];
      setSummary(computeSummary(orders));
    } catch (err) {
      setError(err.message ?? 'Failed to load sales data');
    } finally {
      setLoading(false);
    }
  }, [stallId]);

  useEffect(() => { loadSummary(); }, [loadSummary]);

  const peakSlot = summary?.peakHours.reduce((a, b) => b.orders > a.orders ? b : a, {orders: 0, label: '—'});

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={[COLORS.lav800, COLORS.lav600]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Sales Summary</Text>
            <Text style={styles.headerSub}>{period} · {user?.event_name ?? 'Live Event'}</Text>
          </View>
          <View style={styles.periodSelector}>
            {['Today', 'Week'].map(p => (
              <TouchableOpacity key={p} onPress={() => setPeriod(p)}
                style={[styles.periodBtn, period === p && styles.periodBtnActive]}>
                <Text style={[styles.periodText, period === p && {color: COLORS.lav700}]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.statsRow}>
          {[
            {value: loading ? '…' : summary ? `₹${summary.totalRevenue.toLocaleString()}` : '—', label: 'Total Revenue'},
            {value: loading ? '…' : summary?.orderCount ?? '—',                                  label: 'Orders'},
            {value: loading ? '…' : summary ? `₹${summary.avgOrder}`                    : '—', label: 'Avg Order'},
          ].map((s, i) => (
            <View key={i} style={styles.statBox}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {loading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={COLORS.lav500} />
          <Text style={styles.stateText}>Loading sales data…</Text>
        </View>
      ) : error ? (
        <View style={styles.centeredState}>
          <Text style={{fontSize: 36}}>⚠️</Text>
          <Text style={styles.stateText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadSummary}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={{padding: SPACING.lg, gap: SPACING.md, paddingBottom: 80}} showsVerticalScrollIndicator={false}>

          {/* Peak Hours Chart */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>⏱ Peak Hours</Text>
            <View style={styles.chart}>
              {(summary?.peakHours ?? []).map((h, i) => (
                <View key={i} style={styles.barGroup}>
                  <Text style={styles.barOrders}>{h.orders > 0 ? h.orders : ''}</Text>
                  <View style={[styles.bar, {
                    height: h.height,
                    backgroundColor: h.label === peakSlot?.label ? COLORS.lav600 : COLORS.lav300,
                  }]} />
                  <Text style={styles.barLabel}>{h.label}</Text>
                </View>
              ))}
            </View>
            {peakSlot?.orders > 0 && (
              <Text style={styles.chartNote}>🔥 Peak: {peakSlot.label} · {peakSlot.orders} orders</Text>
            )}
          </View>

          {/* Best Sellers */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🏆 Best Selling Items</Text>
            {summary?.topItems.length === 0 ? (
              <Text style={styles.emptyText}>No completed orders yet</Text>
            ) : (
              <View style={{gap: 14}}>
                {(summary?.topItems ?? []).map(item => (
                  <View key={item.rank} style={styles.itemRow}>
                    <View style={[styles.rankCircle, {backgroundColor: RANK_COLORS[item.rank - 1] ?? COLORS.lav100}]}>
                      <Text style={[styles.rankText, {color: RANK_TEXT[item.rank - 1] ?? COLORS.lav800}]}>{item.rank}</Text>
                    </View>
                    <Text style={{fontSize: 24, marginRight: 4}}>{item.emoji}</Text>
                    <View style={{flex: 1}}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemOrders}>{item.orders} orders</Text>
                    </View>
                    <Text style={styles.itemRevenue}>₹{item.revenue.toLocaleString()}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Fraud Summary */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🛡️ Fraud & Trust Summary</Text>
            <View style={styles.fraudRow}>
              <View style={[styles.fraudBox, {backgroundColor: COLORS.greenLight}]}>
                <Text style={[styles.fraudValue, {color: COLORS.green}]}>
                  {(summary?.orderCount ?? 0) - (summary?.fraudFlags ?? 0)}
                </Text>
                <Text style={[styles.fraudLabel, {color: COLORS.greenDark}]}>Clean Orders</Text>
              </View>
              <View style={[styles.fraudBox, {backgroundColor: COLORS.orangeLight}]}>
                <Text style={[styles.fraudValue, {color: COLORS.orange}]}>{summary?.fraudFlags ?? 0}</Text>
                <Text style={[styles.fraudLabel, {color: COLORS.orangeDark}]}>Fraud Flags</Text>
              </View>
              <View style={[styles.fraudBox, {backgroundColor: COLORS.lav50}]}>
                <Text style={[styles.fraudValue, {color: COLORS.lav600}]}>
                  {summary?.avgTrust != null ? summary.avgTrust : '—'}
                </Text>
                <Text style={[styles.fraudLabel, {color: COLORS.lav700}]}>Avg Trust</Text>
              </View>
            </View>
          </View>

        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          {flex: 1, backgroundColor: COLORS.background},
  header:        {paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.xl},
  headerTop:     {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16},
  headerTitle:   {fontSize: FONT_SIZES.lg + 1, fontWeight: '700', color: COLORS.white},
  headerSub:     {fontSize: FONT_SIZES.sm, color: 'rgba(255,255,255,0.7)', marginTop: 2},
  periodSelector:{flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10, overflow: 'hidden'},
  periodBtn:     {paddingHorizontal: 14, paddingVertical: 6},
  periodBtnActive:{backgroundColor: COLORS.white},
  periodText:    {fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.white},
  statsRow:      {flexDirection: 'row', gap: 10},
  statBox:       {flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.md, padding: 12, alignItems: 'center'},
  statValue:     {fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.white},
  statLabel:     {fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2, textAlign: 'center'},
  scroll:        {flex: 1},
  centeredState: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10},
  stateText:     {fontSize: FONT_SIZES.base, color: COLORS.textMuted, textAlign: 'center', paddingHorizontal: SPACING.xl},
  retryBtn:      {backgroundColor: COLORS.lav600, borderRadius: RADIUS.md, paddingVertical: 10, paddingHorizontal: 24, marginTop: 6},
  retryText:     {color: COLORS.white, fontWeight: '700', fontSize: FONT_SIZES.base},
  card:          {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, ...SHADOWS.sm},
  cardTitle:     {fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.text, marginBottom: 16},
  chart:         {flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 80, marginBottom: 10},
  barGroup:      {flex: 1, alignItems: 'center', gap: 4},
  barOrders:     {fontSize: 10, color: COLORS.textMuted, fontWeight: '600'},
  bar:           {width: '100%', borderRadius: 6},
  barLabel:      {fontSize: 10, color: COLORS.textMuted},
  chartNote:     {fontSize: FONT_SIZES.sm, color: COLORS.textMuted},
  emptyText:     {fontSize: FONT_SIZES.sm, color: COLORS.textMuted, textAlign: 'center', paddingVertical: 12},
  itemRow:       {flexDirection: 'row', alignItems: 'center', gap: 10},
  rankCircle:    {width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center'},
  rankText:      {fontSize: FONT_SIZES.base, fontWeight: '700'},
  itemName:      {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.text},
  itemOrders:    {fontSize: FONT_SIZES.sm, color: COLORS.textMuted},
  itemRevenue:   {fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.lav700},
  fraudRow:      {flexDirection: 'row', gap: 10},
  fraudBox:      {flex: 1, borderRadius: RADIUS.md, padding: 12, alignItems: 'center'},
  fraudValue:    {fontSize: FONT_SIZES.xxl, fontWeight: '800'},
  fraudLabel:    {fontSize: 11, marginTop: 2, textAlign: 'center'},
});

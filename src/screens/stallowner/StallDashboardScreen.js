import React, {useState, useEffect, useCallback} from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useDispatch, useSelector} from 'react-redux';
import {setActiveOrders} from '../../store/slices/ordersSlice';
import {selectUser} from '../../store/slices/authSlice';
import {Chip, TrustScore} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {ordersAPI} from '../../utils/api';

// Map Krishna's backend status values → display config
const STATUS_CONFIG = {
  pending:    {label: 'NEW ORDER',  bg: COLORS.orangeLight, text: COLORS.orangeDark, border: COLORS.orange,  ctaLabel: 'Accept Order',   nextStatus: 'preparing'},
  paid:       {label: 'NEW ORDER',  bg: COLORS.orangeLight, text: COLORS.orangeDark, border: COLORS.orange,  ctaLabel: 'Accept Order',   nextStatus: 'preparing'},
  preparing:  {label: 'PREPARING',  bg: COLORS.lav100,      text: COLORS.lav700,    border: COLORS.lav500,  ctaLabel: 'Mark Ready',     nextStatus: 'ready'},
  ready:      {label: 'READY ✓',    bg: COLORS.greenLight,  text: COLORS.greenDark, border: COLORS.green,   ctaLabel: 'Mark Collected', nextStatus: 'collected'},
};

// Normalise raw order from Krishna's API into the shape this screen needs
function normaliseOrder(raw) {
  return {
    id:         String(raw._id ?? raw.id),
    customer:   raw.customer_name ?? raw.customerName ?? raw.user?.name ?? 'Customer',
    table:      raw.table         ?? raw.table_number ?? null,
    items:      Array.isArray(raw.items)
                  ? raw.items.map(i => `${i.name}${i.qty > 1 ? ` × ${i.qty}` : ''}`).join(', ')
                  : '',
    count:      Array.isArray(raw.items) ? raw.items.reduce((acc, i) => acc + (i.qty ?? 1), 0) : 0,
    status:     raw.status ?? 'pending',
    trust:      raw.trust_score ?? raw.trustScore ?? 80,
    total:      raw.total        ?? raw.amount     ?? 0,
    minutesAgo: raw.created_at
                  ? Math.floor((Date.now() - new Date(raw.created_at).getTime()) / 60000)
                  : 0,
    _raw: raw,
  };
}

export default function StallDashboardScreen({navigation}) {
  const dispatch    = useDispatch();
  const user        = useSelector(selectUser);
  // Krishna's auth response should include stall_id on the user object for stall owners
  const stallId     = user?.stall_id ?? user?.stallId ?? user?.id;

  const [orders,       setOrders]       = useState([]);
  const [activeFilter, setActiveFilter] = useState(0);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);

  const loadOrders = useCallback(async () => {
    if (!stallId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await ordersAPI.getByStall(stallId);
      const raw = res.data?.orders ?? res.data ?? [];

      // Only show active orders on the dashboard (socket handles incoming new ones)
      const DONE = ['collected', 'cancelled'];
      const active = raw
        .filter(o => !DONE.includes(o.status))
        .map(normaliseOrder);

      setOrders(active);
      // Also seed Redux so OrdersListScreen + socket handlers share the same store
      dispatch(setActiveOrders(active));
    } catch (err) {
      setError(err.message ?? 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [stallId, dispatch]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  // Advance order status locally + call API
  async function advanceStatus(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    const nextStatus = STATUS_CONFIG[order.status]?.nextStatus;
    if (!nextStatus) return;

    // Optimistic update
    setOrders(prev =>
      nextStatus === 'collected'
        ? prev.filter(o => o.id !== orderId)
        : prev.map(o => o.id === orderId ? {...o, status: nextStatus} : o)
    );

    try {
      await ordersAPI.updateStatus(orderId, nextStatus);
    } catch {
      // Rollback on failure
      setOrders(prev => {
        const exists = prev.find(o => o.id === orderId);
        if (!exists) return [...prev, order]; // re-add if it was removed
        return prev.map(o => o.id === orderId ? order : o);
      });
    }
  }

  const newCount       = orders.filter(o => o.status === 'pending' || o.status === 'paid').length;
  const preparingCount = orders.filter(o => o.status === 'preparing').length;
  const readyCount     = orders.filter(o => o.status === 'ready').length;

  const filtered = orders.filter(o => {
    if (activeFilter === 0) return true;
    if (activeFilter === 1) return o.status === 'pending' || o.status === 'paid';
    if (activeFilter === 2) return o.status === 'preparing';
    if (activeFilter === 3) return o.status === 'ready';
    return true;
  });

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <LinearGradient colors={[COLORS.lav800, COLORS.lav600]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.stallName}>{user?.stall_name ?? user?.stallName ?? 'Your Stall'} 🍜</Text>
            <Text style={styles.stallMeta}>Stall #{user?.stall_number ?? '—'} · {user?.event_name ?? 'Live Event'}</Text>
          </View>
          <View style={styles.openBadge}><Text style={styles.openText}>● OPEN</Text></View>
        </View>
        <View style={styles.statsRow}>
          {[
            {value: loading ? '…' : orders.length,          label: 'Active Orders'},
            {value: loading ? '…' : `₹${(orders.reduce((a, o) => a + o.total, 0)).toLocaleString()}`, label: 'Session Revenue'},
            {value: loading ? '…' : orders.length,          label: 'Orders Today'},
          ].map((s, i) => (
            <View key={i} style={styles.statBox}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Filter Chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={{backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.gray100, flexGrow: 0}}
        contentContainerStyle={{paddingHorizontal: SPACING.lg, paddingVertical: 8, gap: 8, alignItems: 'center'}}>
        {[
          `All (${orders.length})`,
          `🔴 New (${newCount})`,
          `🟡 Preparing (${preparingCount})`,
          `🟢 Ready (${readyCount})`,
        ].map((f, i) => (
          <Chip key={i} label={f} active={activeFilter === i} onPress={() => setActiveFilter(i)} />
        ))}
      </ScrollView>

      {/* Body */}
      {loading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={COLORS.lav500} />
          <Text style={styles.stateText}>Loading orders…</Text>
        </View>
      ) : error ? (
        <View style={styles.centeredState}>
          <Text style={{fontSize: 36}}>⚠️</Text>
          <Text style={styles.stateText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadOrders}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={{padding: SPACING.lg, gap: 12, paddingBottom: 80}} showsVerticalScrollIndicator={false}>
          {filtered.map(order => {
            const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending;
            return (
              <TouchableOpacity key={order.id} style={[styles.orderCard, {borderLeftColor: cfg.border}]}
                activeOpacity={0.88} onPress={() => navigation.navigate('StallOrderDetail', {order})}>
                <View style={styles.orderTop}>
                  <View>
                    <Text style={styles.orderId}>Order #{order.id}</Text>
                    <Text style={styles.orderMeta}>
                      {order.customer}{order.table ? ` · ${order.table}` : ''} · {order.count} item{order.count !== 1 ? 's' : ''}
                      {order.minutesAgo > 0 ? ` · ${order.minutesAgo} min ago` : ' · Just now'}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, {backgroundColor: cfg.bg}]}>
                    <Text style={[styles.statusText, {color: cfg.text}]}>{cfg.label}</Text>
                  </View>
                </View>
                <Text style={styles.orderItems} numberOfLines={1}>{order.items}</Text>
                <View style={styles.orderBottom}>
                  <TrustScore score={order.trust} />
                  <TouchableOpacity
                    style={styles.ctaBtn}
                    onPress={e => { e.stopPropagation(); advanceStatus(order.id); }}>
                    <Text style={styles.ctaBtnText}>{cfg.ctaLabel}</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })}
          {filtered.length === 0 && (
            <View style={styles.empty}>
              <Text style={{fontSize: 40}}>✅</Text>
              <Text style={styles.emptyText}>All clear!</Text>
              <Text style={styles.emptySub}>No orders in this category</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         {flex: 1, backgroundColor: COLORS.background},
  header:       {paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.xl},
  headerTop:    {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14},
  stallName:    {fontSize: FONT_SIZES.lg + 1, fontWeight: '700', color: COLORS.white},
  stallMeta:    {fontSize: FONT_SIZES.sm, color: 'rgba(255,255,255,0.7)', marginTop: 2},
  openBadge:    {backgroundColor: COLORS.green, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8},
  openText:     {color: COLORS.white, fontSize: 11, fontWeight: '700'},
  statsRow:     {flexDirection: 'row', gap: 10},
  statBox:      {flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.md, padding: 12, alignItems: 'center'},
  statValue:    {fontSize: FONT_SIZES.xxl, fontWeight: '800', color: COLORS.white},
  statLabel:    {fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2, textAlign: 'center'},
  scroll:       {flex: 1},
  centeredState:{flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10},
  stateText:    {fontSize: FONT_SIZES.base, color: COLORS.textMuted, textAlign: 'center', paddingHorizontal: SPACING.xl},
  retryBtn:     {backgroundColor: COLORS.lav600, borderRadius: RADIUS.md, paddingVertical: 10, paddingHorizontal: 24, marginTop: 6},
  retryText:    {color: COLORS.white, fontWeight: '700', fontSize: FONT_SIZES.base},
  orderCard:    {backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.lg, borderLeftWidth: 4, ...SHADOWS.sm, gap: 8},
  orderTop:     {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start'},
  orderId:      {fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text},
  orderMeta:    {fontSize: FONT_SIZES.sm, color: COLORS.textMuted, marginTop: 2},
  statusBadge:  {paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8},
  statusText:   {fontSize: 11, fontWeight: '700'},
  orderItems:   {fontSize: FONT_SIZES.sm, color: COLORS.textMuted},
  orderBottom:  {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  ctaBtn:       {backgroundColor: COLORS.lav600, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8},
  ctaBtnText:   {color: COLORS.white, fontSize: 13, fontWeight: '700'},
  empty:        {alignItems: 'center', paddingTop: 60, gap: 12},
  emptyText:    {fontSize: FONT_SIZES.xl, fontWeight: '700', color: COLORS.text},
  emptySub:     {fontSize: FONT_SIZES.base, color: COLORS.textMuted},
});

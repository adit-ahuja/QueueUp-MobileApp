import React, {useEffect, useRef, useState} from 'react';
import {View, Text, ScrollView, StyleSheet, SafeAreaView} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useSelector, useDispatch} from 'react-redux';
import io from 'socket.io-client';
import {selectActiveOrders, updateOrderStatus} from '../../store/slices/ordersSlice';
import {selectToken} from '../../store/slices/authSlice';
import {ScreenHeader} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import GhostPattern from '../../components/common/GhostPattern';
import useGhostPattern from '../../hooks/useGhostPattern';

const BASE_URL = 'http://10.0.2.2:3000'; // match api.js — swap to LAN IP on real device

const STATUS_STEPS = [
  {key: 'pending',   label: 'Order Placed',     sub: 'Payment confirmed',         icon: '✓'},
  {key: 'paid',      label: 'Order Placed',     sub: 'Payment confirmed',         icon: '✓'},
  {key: 'preparing', label: 'Being Prepared',   sub: 'Stall owner confirmed',     icon: '⏳'},
  {key: 'ready',     label: 'Ready for Pickup', sub: "You'll get a notification", icon: '🔔'},
  {key: 'collected', label: 'Collected',        sub: 'Order handed over',         icon: '✅'},
];

// Deduplicated step display — we collapse pending+paid into one visual step
const DISPLAY_STEPS = [
  {keys: ['pending', 'paid'], label: 'Order Placed',     sub: 'Payment confirmed',         icon: '✓'},
  {keys: ['preparing'],       label: 'Being Prepared',   sub: 'Stall owner confirmed',     icon: '⏳'},
  {keys: ['ready'],           label: 'Ready for Pickup', sub: "You'll get a notification", icon: '🔔'},
  {keys: ['collected'],       label: 'Collected',        sub: 'Order handed over',         icon: '✅'},
];

const STATUS_WEIGHT = {pending: 0, paid: 0, preparing: 1, ready: 2, collected: 3, cancelled: -1};

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
}

export default function OrderTrackerScreen({navigation, route}) {
  const dispatch     = useDispatch();
  const token        = useSelector(selectToken);
  const activeOrders = useSelector(selectActiveOrders);

  const order        = route?.params?.order;
  const orderId      = order?.id ?? route?.params?.orderId;

  // Always read from Redux so socket updates reflect immediately
  const liveOrder    = activeOrders.find(o => o.id === orderId) ?? order;
  const currentStatus = liveOrder?.status ?? 'pending';

  const [eta, setEta] = useState(8);
  const socketRef = useRef(null);

  // ── ETA countdown ─────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setEta(e => Math.max(0, e - 1)), 60000);
    return () => clearInterval(t);
  }, []);

  // ── Socket.io — join room order:<id>, listen for status updates ───────────
  useEffect(() => {
    if (!orderId) return;

    const socket = io(BASE_URL, {
      auth:            {token},
      transports:      ['websocket'],
      reconnection:    true,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      // Join the room Krishna's backend emits to: `order:<id>`
      socket.emit('join_order_room', {order_id: orderId});
    });

    socket.on('order_status_update', (payload) => {
      // payload shape from Krishna's backend: the full order row
      const updatedId     = String(payload._id ?? payload.id);
      const updatedStatus = payload.status;
      if (updatedId === String(orderId)) {
        dispatch(updateOrderStatus({orderId: updatedId, status: updatedStatus}));
      }
    });

    socket.on('connect_error', (err) => {
      console.warn('[Socket] OrderTracker connect error:', err.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [orderId, token, dispatch]);

  // ── Ghost Order pattern ───────────────────────────────────────────────────
  const {pattern, centerCode, expired, loading: ghostLoading, error: ghostError} = useGhostPattern(
    orderId,
    currentStatus,
  );

  // ── Step rendering ────────────────────────────────────────────────────────
  const currentWeight = STATUS_WEIGHT[currentStatus] ?? 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader
        title="Order Tracker"
        onBack={() => navigation.navigate('CustomerTabs')}
        right={<View style={styles.liveDot}><Text style={styles.liveText}>LIVE ●</Text></View>}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{padding: SPACING.lg, gap: SPACING.lg, paddingBottom: 40}}>

        {/* ETA Card */}
        <LinearGradient colors={[COLORS.lav700, COLORS.lav500]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.etaCard}>
          <Text style={styles.etaLabel}>Estimated Ready In</Text>
          <Text style={styles.etaValue}>{currentStatus === 'ready' || currentStatus === 'collected' ? '🎉' : `${eta} min`}</Text>
          <Text style={styles.etaOrder}>Order #{orderId} · {liveOrder?.stallName ?? ''}</Text>
        </LinearGradient>

        {/* Status Steps */}
        <View style={styles.statusCard}>
          {DISPLAY_STEPS.map((step, idx) => {
            const stepWeight = STATUS_WEIGHT[step.keys[0]];
            const isDone     = stepWeight < currentWeight;
            const isActive   = step.keys.includes(currentStatus);
            const isLast     = idx === DISPLAY_STEPS.length - 1;
            return (
              <View key={idx}>
                <View style={styles.stepRow}>
                  <View style={styles.stepLeft}>
                    <View style={[styles.stepDot, isDone && styles.stepDotDone, isActive && styles.stepDotActive]}>
                      <Text style={[styles.stepDotText, (isDone || isActive) && {color: COLORS.white}]}>
                        {isDone ? '✓' : step.icon}
                      </Text>
                    </View>
                    {!isLast && <View style={[styles.stepLine, isDone && styles.stepLineDone]} />}
                  </View>
                  <View style={styles.stepInfo}>
                    <Text style={[styles.stepLabel, isActive && {color: COLORS.lav700}, !isDone && !isActive && {color: COLORS.gray400}]}>
                      {step.label}
                    </Text>
                    <Text style={[styles.stepSub, !isDone && !isActive && {color: COLORS.gray400}]}>{step.sub}</Text>
                    {isActive && <Text style={styles.stepTime}>Now</Text>}
                    {isDone && liveOrder?.placedAt && idx === 0 && (
                      <Text style={styles.stepTime}>{formatTime(liveOrder.placedAt)}</Text>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Ghost Order */}
        {(currentStatus === 'ready' || currentStatus === 'collected') ? (
          <View style={styles.ghostCard}>
            <Text style={styles.ghostTitle}>
              {expired ? 'Order Collected' : '🔐 Show this to collect your order'}
            </Text>
            <GhostPattern
              pattern={pattern}
              centerCode={centerCode}
              expired={expired}
              loading={ghostLoading}
              size={200}
            />
            {!expired && (
              <Text style={styles.ghostHint}>Hold your phone screen up to the stall counter</Text>
            )}
            {ghostError && <Text style={styles.ghostError}>{ghostError}</Text>}
          </View>
        ) : (
          <View style={styles.ghostPendingCard}>
            <Text style={styles.ghostPendingText}>🔐 Ghost Order Protection activates when your order is Ready</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             {flex: 1, backgroundColor: COLORS.background},
  liveDot:          {backgroundColor: COLORS.greenLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8},
  liveText:         {fontSize: FONT_SIZES.sm, fontWeight: '700', color: COLORS.greenDark},
  etaCard:          {borderRadius: RADIUS.xl, padding: SPACING.xl, alignItems: 'center'},
  etaLabel:         {fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 4},
  etaValue:         {fontSize: 40, fontWeight: '800', color: COLORS.white},
  etaOrder:         {fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4},
  statusCard:       {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, ...SHADOWS.sm},
  stepRow:          {flexDirection: 'row', gap: 16},
  stepLeft:         {alignItems: 'center'},
  stepDot:          {width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.gray200, alignItems: 'center', justifyContent: 'center'},
  stepDotDone:      {backgroundColor: COLORS.lav500},
  stepDotActive:    {backgroundColor: COLORS.lav600, shadowColor: COLORS.lav300, shadowOffset: {width:0,height:0}, shadowOpacity: 1, shadowRadius: 6, elevation: 4},
  stepDotText:      {fontSize: 13, color: COLORS.gray400},
  stepLine:         {width: 2, flex: 1, backgroundColor: COLORS.gray200, marginVertical: 2, minHeight: 28},
  stepLineDone:     {backgroundColor: COLORS.lav300},
  stepInfo:         {flex: 1, paddingBottom: SPACING.md},
  stepLabel:        {fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text},
  stepSub:          {fontSize: FONT_SIZES.sm, color: COLORS.textMuted, marginTop: 2},
  stepTime:         {fontSize: 11, color: COLORS.lav500, marginTop: 2},
  ghostCard:        {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.xl, alignItems: 'center', ...SHADOWS.sm},
  ghostTitle:       {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.text, marginBottom: 20, textAlign: 'center'},
  ghostHint:        {fontSize: 12, color: COLORS.textMuted, marginTop: 16, textAlign: 'center'},
  ghostError:       {fontSize: 12, color: COLORS.red, marginTop: 8, textAlign: 'center'},
  ghostPendingCard: {backgroundColor: COLORS.lav100, borderRadius: RADIUS.xl, padding: SPACING.lg, alignItems: 'center'},
  ghostPendingText: {fontSize: FONT_SIZES.sm, color: COLORS.lav700, textAlign: 'center', fontWeight: '500'},
});

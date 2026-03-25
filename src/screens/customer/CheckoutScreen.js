import React, {useState} from 'react';
import {View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, SafeAreaView, Alert} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import RazorpayCheckout from 'react-native-razorpay';
import {clearCart, selectCartItems, selectCartTotal, selectCartSubtotal, selectCartCoupon} from '../../store/slices/cartSlice';
import {addOrder} from '../../store/slices/ordersSlice';
import {selectUser} from '../../store/slices/authSlice';
import {ScreenHeader, PrimaryButton} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {ordersAPI} from '../../utils/api';

const PAYMENT_METHODS = [
  {id: 'upi',    label: 'UPI',                sub: 'Pay via any UPI app',        emoji: '📱'},
  {id: 'card',   label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay',    emoji: '💳'},
  {id: 'wallet', label: 'Wallet',              sub: 'Paytm, PhonePe, Amazon Pay', emoji: '👝'},
];

export default function CheckoutScreen({navigation}) {
  const dispatch  = useDispatch();
  const user      = useSelector(selectUser);
  const items     = useSelector(selectCartItems);
  const subtotal  = useSelector(selectCartSubtotal);
  const coupon    = useSelector(selectCartCoupon);
  const total     = useSelector(selectCartTotal);
  const discount  = coupon?.discount ?? 0;

  const [token,     setToken]     = useState('');
  const [payMethod, setPayMethod] = useState('upi');
  const [loading,   setLoading]   = useState(false);
  const [errorMsg,  setErrorMsg]  = useState(null);

  // Pull stall + event ids from the first cart item (all items are from the same stall)
  const stallId  = items[0]?._stallId  ?? items[0]?.stallId  ?? null;
  const eventId  = items[0]?._eventId  ?? items[0]?.eventId  ?? null;

  async function handlePay() {
    setLoading(true);
    setErrorMsg(null);

    try {
      // Step 1 — Create the order on Krishna's backend (status: pending)
      const orderPayload = {
        stall_id:  stallId,
        event_id:  eventId,
        items:     items.map(i => ({menu_item_id: i.id, quantity: i.qty})),
        table:     token || null,
      };
      const orderRes   = await ordersAPI.place(orderPayload);
      const backendOrder = orderRes.data?.data ?? orderRes.data;
      const backendOrderId = backendOrder?.id ?? backendOrder?._id;

      // Step 2 — Create Razorpay payment order server-side
      const rzRes      = await ordersAPI.createRazorpay({
        amount:   total,
        order_id: String(backendOrderId),
      });
      const rzData     = rzRes.data?.data ?? rzRes.data;

      // Step 3 — Open Razorpay SDK
      const rzOptions = {
        description:  'QueueUp Order',
        currency:     'INR',
        key:          rzData.key_id,
        amount:       rzData.amount,          // paise
        order_id:     rzData.razorpay_order_id,
        name:         'QueueUp',
        prefill: {
          contact: user?.phone ?? '',
          name:    user?.name  ?? '',
        },
        theme: {color: '#6D28D9'},
        method: payMethod === 'upi'    ? {upi: true,  card: false, wallet: false} :
                payMethod === 'card'   ? {upi: false, card: true,  wallet: false} :
                                        {upi: false,  card: false, wallet: true},
      };

      const rzPayment = await RazorpayCheckout.open(rzOptions);
      // rzPayment = { razorpay_payment_id, razorpay_order_id, razorpay_signature }

      // Step 4 — Payment succeeded — dispatch to Redux and navigate
      const newOrder = {
        id:        String(backendOrderId),
        items,
        total,
        status:    'paid',
        stallName: backendOrder?.stall_name ?? '',
        stallId:   String(stallId),
        token:     token || null,
        placedAt:  new Date().toISOString(),
        razorpay_payment_id: rzPayment.razorpay_payment_id,
      };

      dispatch(addOrder(newOrder));
      dispatch(clearCart());
      navigation.replace('OrderTracker', {orderId: newOrder.id, order: newOrder});

    } catch (err) {
      // Razorpay SDK throws {code, description} on user cancellation or failure
      if (err?.code === 0) {
        // User cancelled — don't show error
      } else {
        const msg = err?.description ?? err?.message ?? 'Payment failed. Please try again.';
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Checkout" onBack={() => navigation.goBack()} />

      <ScrollView style={styles.scroll} contentContainerStyle={{paddingBottom: 100}} showsVerticalScrollIndicator={false}>

        {/* Pickup Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📍 Pickup Details</Text>
          <TextInput
            style={styles.input}
            placeholder="Table / Token Number (optional)"
            placeholderTextColor={COLORS.gray400}
            value={token}
            onChangeText={setToken}
          />
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>💡 You'll get an animated pattern to collect your order — no waiting in line.</Text>
          </View>
        </View>

        {/* Payment Method */}
        <View style={[styles.card, {padding: 0, overflow: 'hidden'}]}>
          <Text style={[styles.cardTitle, {padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.gray100}]}>💳 Payment Method</Text>
          {PAYMENT_METHODS.map((method, idx) => (
            <TouchableOpacity
              key={method.id}
              style={[styles.payRow, idx === PAYMENT_METHODS.length - 1 && {borderBottomWidth: 0}]}
              onPress={() => setPayMethod(method.id)}
              activeOpacity={0.8}>
              <View style={styles.payIcon}><Text style={{fontSize: 22}}>{method.emoji}</Text></View>
              <View style={{flex: 1}}>
                <Text style={styles.payLabel}>{method.label}</Text>
                <Text style={styles.paySub}>{method.sub}</Text>
              </View>
              <View style={[styles.radio, payMethod === method.id && styles.radioSelected]}>
                {payMethod === method.id && <View style={styles.radioDot} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Order Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📋 Order Summary</Text>
          {items.map(item => (
            <View key={item.id} style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{item.name} × {item.qty}</Text>
              <Text style={styles.summaryValue}>₹{item.price * item.qty}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          {discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, {color: COLORS.green}]}>Discount</Text>
              <Text style={[styles.summaryValue, {color: COLORS.green}]}>− ₹{discount}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{total}</Text>
          </View>
        </View>

        {/* Error */}
        {errorMsg && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {errorMsg}</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.bottomBar}>
        <PrimaryButton
          title={loading ? 'Processing…' : `Pay ₹${total} via ${payMethod.toUpperCase()} →`}
          loading={loading}
          onPress={handlePay}
          disabled={loading || items.length === 0}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         {flex: 1, backgroundColor: COLORS.background},
  scroll:       {flex: 1},
  card:         {backgroundColor: COLORS.white, marginHorizontal: SPACING.lg, marginTop: SPACING.md, borderRadius: 18, padding: SPACING.lg, ...SHADOWS.sm},
  cardTitle:    {fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.text, marginBottom: 14},
  input:        {borderWidth: 1.5, borderColor: COLORS.gray200, borderRadius: RADIUS.md, padding: 14, fontSize: FONT_SIZES.md, color: COLORS.text, marginBottom: 12},
  infoBox:      {backgroundColor: COLORS.lav50, borderRadius: 12, padding: 12},
  infoText:     {fontSize: 13, color: COLORS.lav700},
  payRow:       {flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: SPACING.lg, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: COLORS.gray100},
  payIcon:      {width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS.lav100, alignItems: 'center', justifyContent: 'center'},
  payLabel:     {fontSize: FONT_SIZES.md, fontWeight: '600', color: COLORS.text},
  paySub:       {fontSize: 13, color: COLORS.textMuted},
  radio:        {width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.gray300, alignItems: 'center', justifyContent: 'center', marginLeft: 'auto'},
  radioSelected:{borderColor: COLORS.lav500},
  radioDot:     {width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.lav500},
  summaryRow:   {flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8},
  summaryLabel: {fontSize: FONT_SIZES.base, color: COLORS.textMuted},
  summaryValue: {fontSize: FONT_SIZES.base, color: COLORS.text},
  divider:      {height: 1, backgroundColor: COLORS.gray100, marginVertical: 10},
  totalLabel:   {fontSize: FONT_SIZES.lg, fontWeight: '800', color: COLORS.text},
  totalValue:   {fontSize: FONT_SIZES.lg, fontWeight: '800', color: COLORS.lav700},
  errorBox:     {marginHorizontal: SPACING.lg, marginTop: SPACING.md, backgroundColor: COLORS.redLight, borderRadius: RADIUS.md, padding: SPACING.md},
  errorText:    {color: COLORS.red, fontSize: FONT_SIZES.sm, fontWeight: '600'},
  bottomBar:    {position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.gray100, padding: SPACING.xl},
});

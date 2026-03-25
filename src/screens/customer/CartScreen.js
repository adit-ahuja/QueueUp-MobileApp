// CartScreen.js — Swiggy-style cart with QueueUp lavender theme
import React, {useState} from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, SafeAreaView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useDispatch, useSelector} from 'react-redux';
import {
  addItem, removeItem, applyCoupon,
  selectCartItems, selectCartSubtotal, selectCartStallName,
  selectCartCoupon, selectCartTotal,
} from '../../store/slices/cartSlice';
import {QtySelector, VegIndicator} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';

const SUGGESTED = [
  {id:'a1', name:'Garlic Naan',    price:40,  emoji:'🫓', isVeg:true},
  {id:'a2', name:'Masala Chai',    price:30,  emoji:'☕', isVeg:true},
  {id:'a3', name:'Mango Lassi',    price:80,  emoji:'🥛', isVeg:true},
  {id:'a4', name:'French Fries',   price:90,  emoji:'🍟', isVeg:true},
];

export default function CartScreen({navigation}) {
  const dispatch  = useDispatch();
  const items     = useSelector(selectCartItems);
  const stallName = useSelector(selectCartStallName);
  const subtotal  = useSelector(selectCartSubtotal);
  const coupon    = useSelector(selectCartCoupon);
  const total     = useSelector(selectCartTotal);
  const [couponInput, setCouponInput] = useState('');

  const discount  = coupon?.discount ?? 0;
  const platform  = Math.round((subtotal - discount) * 0.02);
  const gst       = Math.round((subtotal - discount) * 0.05);
  const savings   = discount + Math.max(0, subtotal * 0.05);

  function handleApplyCoupon() {
    if (couponInput.toUpperCase() === 'SPICE50') {
      dispatch(applyCoupon({code: 'SPICE50', discount: 50}));
    } else if (couponInput.toUpperCase() === 'QUEUEWIN') {
      dispatch(applyCoupon({code: 'QUEUEWIN', discount: 80}));
    }
  }

  // Empty cart
  if (!items.length) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Text style={s.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>Your Cart</Text>
        </View>
        <View style={s.empty}>
          <Text style={{fontSize:64}}>🛒</Text>
          <Text style={s.emptyTitle}>Your cart is empty</Text>
          <Text style={s.emptySub}>Add items from a stall to get started</Text>
          <TouchableOpacity style={s.emptyBtn} onPress={() => navigation.goBack()}>
            <Text style={s.emptyBtnText}>Browse Stalls</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      {/* ── Header ── */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={{flex:1}}>
          <Text style={s.headerTitle}>Your Cart</Text>
          <Text style={s.headerSub}>{stallName}</Text>
        </View>
      </View>

      {/* ── Savings banner ── */}
      {savings > 0 && (
        <View style={s.savingsBanner}>
          <Text style={s.savingsText}>
            🎉 <Text style={{fontWeight:'800'}}>₹{Math.round(savings)} savings</Text>
            {' '}on this order!
          </Text>
        </View>
      )}

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom:110}}>

        {/* ── Apply coupon ── */}
        <View style={s.card}>
          <View style={s.couponRow}>
            <Text style={{fontSize:20}}>🎟️</Text>
            <TextInput
              style={s.couponInput}
              placeholder="Enter coupon code"
              placeholderTextColor={COLORS.gray400}
              value={couponInput}
              onChangeText={setCouponInput}
              autoCapitalize="characters"
            />
            <TouchableOpacity onPress={handleApplyCoupon}>
              <Text style={s.applyBtn}>APPLY</Text>
            </TouchableOpacity>
          </View>
          {coupon && (
            <View style={s.couponApplied}>
              <Text style={{fontSize:14}}>✅</Text>
              <Text style={s.couponAppliedText}>
                ₹{coupon.discount} discount applied with{' '}
                <Text style={{fontWeight:'800'}}>{coupon.code}</Text>
              </Text>
            </View>
          )}
        </View>

        {/* ── Review items ── */}
        <View style={[s.card, {marginTop:0}]}>
          <Text style={s.cardTitle}>Review Items</Text>
          <View style={s.stallChip}>
            <Text style={s.stallChipText}>🏪 {stallName}</Text>
          </View>

          {items.map(item => (
            <View key={item.id} style={s.itemRow}>
              <VegIndicator isVeg={item.isVeg ?? true} />
              <View style={s.itemInfo}>
                <Text style={s.itemName}>{item.name}</Text>
                {item.customisation && (
                  <Text style={s.itemCustom}>{item.customisation}</Text>
                )}
              </View>
              <View style={s.itemQtyPrice}>
                <QtySelector
                  qty={item.qty}
                  onIncrease={() => dispatch(addItem({
                    stallId: 's1', stallName, eventId: 'e1', item,
                  }))}
                  onDecrease={() => dispatch(removeItem({id: item.id}))}
                />
                <Text style={s.itemPrice}>₹{item.price * item.qty}</Text>
              </View>
            </View>
          ))}

          <TouchableOpacity style={s.addMoreRow}
            onPress={() => navigation.goBack()}>
            <Text style={s.addMoreText}>+ Add more items</Text>
          </TouchableOpacity>
        </View>

        {/* ── Last minute add-ons ── */}
        <View style={s.card}>
          <View style={s.addOnHeader}>
            <Text style={{fontSize:20}}>🍽️</Text>
            <Text style={s.cardTitle}>Your last minute add-ons</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.addOnsRow}>
            {SUGGESTED.map(item => (
              <View key={item.id} style={s.addOnCard}>
                <View style={s.addOnImg}>
                  <Text style={{fontSize:28}}>{item.emoji}</Text>
                </View>
                <Text style={s.addOnName} numberOfLines={2}>{item.name}</Text>
                <Text style={s.addOnPrice}>₹{item.price}</Text>
                <TouchableOpacity style={s.addOnBtn}
                  onPress={() => dispatch(addItem({
                    stallId:'s1', stallName, eventId:'e1',
                    item: {...item, id: item.id, qty: 1},
                  }))}>
                  <Text style={s.addOnBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* ── Bill summary ── */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Bill Summary</Text>
          <View style={s.billRow}>
            <Text style={s.billLabel}>Item Total</Text>
            <Text style={s.billValue}>₹{subtotal}</Text>
          </View>
          {discount > 0 && (
            <View style={s.billRow}>
              <Text style={[s.billLabel, {color:COLORS.green}]}>
                Discount ({coupon?.code})
              </Text>
              <Text style={[s.billValue, {color:COLORS.green}]}>− ₹{discount}</Text>
            </View>
          )}
          <View style={s.billRow}>
            <Text style={s.billLabel}>Platform fee</Text>
            <Text style={s.billValue}>₹{platform}</Text>
          </View>
          <View style={s.billRow}>
            <Text style={s.billLabel}>GST & Charges</Text>
            <Text style={s.billValue}>₹{gst}</Text>
          </View>
          <View style={s.billDivider} />
          <View style={s.billRow}>
            <Text style={s.billTotalLabel}>To Pay</Text>
            <Text style={s.billTotalValue}>₹{total}</Text>
          </View>
          <TouchableOpacity style={s.viewBillBtn}>
            <Text style={s.viewBillText}>View Detailed Bill →</Text>
          </TouchableOpacity>
        </View>

        {/* ── Pickup info ── */}
        <View style={s.pickupCard}>
          <Text style={{fontSize:18}}>🏪</Text>
          <View style={{flex:1}}>
            <Text style={s.pickupTitle}>Pick up from <Text style={{fontWeight:'700'}}>{stallName}</Text></Text>
            <Text style={s.pickupSub}>Ready in {items.length <= 3 ? '8-12' : '12-18'} mins</Text>
          </View>
          <Text style={s.pickupChevron}>›</Text>
        </View>
      </ScrollView>

      {/* ── Sticky bottom CTA ── */}
      <View style={s.bottomBar}>
        <View style={s.bottomBarInner}>
          <View>
            <Text style={s.bottomBarTotal}>₹{total}</Text>
            <Text style={s.bottomBarSub}>Total amount</Text>
          </View>
          <TouchableOpacity style={s.checkoutBtn}
            onPress={() => navigation.navigate('Checkout')}>
            <LinearGradient colors={[COLORS.lav700, COLORS.lav500]}
              start={{x:0,y:0}} end={{x:1,y:0}} style={s.checkoutBtnGrad}>
              <Text style={s.checkoutBtnText}>Proceed to Pay</Text>
              <Text style={s.checkoutBtnArrow}>›</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:              {flex:1, backgroundColor:COLORS.background},
  header:            {flexDirection:'row', alignItems:'center', gap:12,
                      paddingHorizontal:SPACING.lg, paddingVertical:14,
                      backgroundColor:COLORS.white,
                      borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  backBtn:           {width:36, height:36, borderRadius:18, backgroundColor:COLORS.gray100,
                      alignItems:'center', justifyContent:'center'},
  backArrow:         {fontSize:16, color:COLORS.text},
  headerTitle:       {fontSize:FONT_SIZES.xl, fontWeight:'800', color:COLORS.text},
  headerSub:         {fontSize:FONT_SIZES.sm, color:COLORS.textMuted, marginTop:1},
  savingsBanner:     {backgroundColor:COLORS.greenLight, paddingHorizontal:SPACING.lg,
                      paddingVertical:10, borderBottomWidth:1,
                      borderBottomColor:'#A7F3D0'},
  savingsText:       {fontSize:FONT_SIZES.base, color:COLORS.greenDark},
  scroll:            {flex:1},
  card:              {backgroundColor:COLORS.white, marginHorizontal:SPACING.lg,
                      marginTop:SPACING.md, borderRadius:RADIUS.xl, padding:SPACING.lg,
                      ...SHADOWS.sm},
  cardTitle:         {fontSize:FONT_SIZES.base, fontWeight:'800', color:COLORS.text,
                      marginBottom:12},
  couponRow:         {flexDirection:'row', alignItems:'center', gap:12},
  couponInput:       {flex:1, fontSize:FONT_SIZES.base, color:COLORS.text, padding:0},
  applyBtn:          {color:COLORS.green, fontSize:FONT_SIZES.base, fontWeight:'800'},
  couponApplied:     {flexDirection:'row', alignItems:'center', gap:8,
                      backgroundColor:COLORS.greenLight, borderRadius:RADIUS.md,
                      padding:10, marginTop:10},
  couponAppliedText: {fontSize:FONT_SIZES.sm, color:COLORS.greenDark, flex:1},
  stallChip:         {backgroundColor:COLORS.lav50, borderRadius:RADIUS.md,
                      paddingHorizontal:12, paddingVertical:6, alignSelf:'flex-start',
                      marginBottom:12},
  stallChipText:     {fontSize:FONT_SIZES.sm, color:COLORS.lav700, fontWeight:'600'},
  itemRow:           {flexDirection:'row', alignItems:'center', gap:12,
                      paddingVertical:14, borderBottomWidth:1,
                      borderBottomColor:COLORS.gray100},
  itemInfo:          {flex:1},
  itemName:          {fontSize:FONT_SIZES.base, fontWeight:'600', color:COLORS.text},
  itemCustom:        {fontSize:FONT_SIZES.sm, color:COLORS.textMuted, marginTop:2},
  itemQtyPrice:      {alignItems:'flex-end', gap:6},
  itemPrice:         {fontSize:FONT_SIZES.base, fontWeight:'700', color:COLORS.text},
  addMoreRow:        {paddingTop:14},
  addMoreText:       {color:COLORS.lav600, fontSize:FONT_SIZES.base, fontWeight:'700'},
  addOnHeader:       {flexDirection:'row', alignItems:'center', gap:8, marginBottom:12},
  addOnsRow:         {gap:12, paddingBottom:4},
  addOnCard:         {width:90, alignItems:'center', gap:4},
  addOnImg:          {width:70, height:70, borderRadius:RADIUS.md,
                      backgroundColor:COLORS.lav50, alignItems:'center', justifyContent:'center',
                      position:'relative'},
  addOnName:         {fontSize:FONT_SIZES.xs, color:COLORS.text, textAlign:'center',
                      fontWeight:'500'},
  addOnPrice:        {fontSize:FONT_SIZES.sm, color:COLORS.textMuted},
  addOnBtn:          {width:28, height:28, borderRadius:14, backgroundColor:COLORS.lav600,
                      alignItems:'center', justifyContent:'center',
                      position:'absolute', bottom:-8, right:0},
  addOnBtnText:      {color:COLORS.white, fontSize:20, lineHeight:26, fontWeight:'700'},
  billRow:           {flexDirection:'row', justifyContent:'space-between',
                      marginBottom:10},
  billLabel:         {fontSize:FONT_SIZES.base, color:COLORS.textMuted},
  billValue:         {fontSize:FONT_SIZES.base, color:COLORS.text, fontWeight:'500'},
  billDivider:       {height:1, backgroundColor:COLORS.gray100, marginVertical:8},
  billTotalLabel:    {fontSize:FONT_SIZES.lg, fontWeight:'800', color:COLORS.text},
  billTotalValue:    {fontSize:FONT_SIZES.lg, fontWeight:'800', color:COLORS.lav700},
  viewBillBtn:       {marginTop:8},
  viewBillText:      {fontSize:FONT_SIZES.sm, color:COLORS.lav600, fontWeight:'600'},
  pickupCard:        {flexDirection:'row', alignItems:'center', gap:12,
                      backgroundColor:COLORS.white, marginHorizontal:SPACING.lg,
                      marginTop:SPACING.md, borderRadius:RADIUS.xl, padding:SPACING.lg,
                      ...SHADOWS.sm},
  pickupTitle:       {fontSize:FONT_SIZES.base, color:COLORS.text},
  pickupSub:         {fontSize:FONT_SIZES.sm, color:COLORS.lav600, fontWeight:'600',
                      marginTop:2},
  pickupChevron:     {fontSize:20, color:COLORS.gray400},
  bottomBar:         {position:'absolute', bottom:0, left:0, right:0,
                      backgroundColor:COLORS.white,
                      borderTopWidth:1, borderTopColor:COLORS.gray100,
                      paddingHorizontal:SPACING.lg, paddingVertical:14},
  bottomBarInner:    {flexDirection:'row', alignItems:'center',
                      justifyContent:'space-between'},
  bottomBarTotal:    {fontSize:FONT_SIZES.xl, fontWeight:'900', color:COLORS.text},
  bottomBarSub:      {fontSize:FONT_SIZES.xs, color:COLORS.textMuted},
  checkoutBtn:       {borderRadius:RADIUS.lg, overflow:'hidden'},
  checkoutBtnGrad:   {flexDirection:'row', alignItems:'center', gap:4,
                      paddingHorizontal:24, paddingVertical:14},
  checkoutBtnText:   {color:COLORS.white, fontWeight:'800', fontSize:FONT_SIZES.base},
  checkoutBtnArrow:  {color:COLORS.white, fontSize:FONT_SIZES.xl, fontWeight:'800'},
  empty:             {flex:1, alignItems:'center', justifyContent:'center', gap:12},
  emptyTitle:        {fontSize:FONT_SIZES.xl, fontWeight:'800', color:COLORS.text},
  emptySub:          {fontSize:FONT_SIZES.base, color:COLORS.textMuted},
  emptyBtn:          {backgroundColor:COLORS.lav600, borderRadius:RADIUS.lg,
                      paddingHorizontal:28, paddingVertical:14, marginTop:8},
  emptyBtnText:      {color:COLORS.white, fontWeight:'800', fontSize:FONT_SIZES.base},
});

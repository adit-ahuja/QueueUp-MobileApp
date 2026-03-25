// ─────────────────────────────────────────────────────
// ItemDetailScreen.js
// ─────────────────────────────────────────────────────
import React, {useState} from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useDispatch} from 'react-redux';
import {addItem} from '../../store/slices/cartSlice';
import {Tag, VegIndicator, QtySelector, PrimaryButton} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS} from '../../constants/theme';

export function ItemDetailScreen({navigation, route}) {
  const dispatch = useDispatch();
  const item  = route?.params?.item || {id: 'm1', name: 'Chicken Dum Biryani', price: 180, isVeg: false, emoji: '🍛', desc: 'Slow cooked in a sealed handi with fragrant whole spices, saffron-infused basmati rice, and tender chicken.'};
  const stall = route?.params?.stall || {id: 's1', name: 'Spice Route'};
  const [qty, setQty] = useState(1);

  function handleAddToCart() {
    for (let i = 0; i < qty; i++) {
      dispatch(addItem({stallId: stall.id, stallName: stall.name, eventId: 'e1', item}));
    }
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={[COLORS.lav200, COLORS.lav400]} style={styles.imgSection}>
        <Text style={{fontSize: 72}}>{item.emoji}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={{fontSize: 16, color: COLORS.text}}>←</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.wishlistBtn}>
          <Text style={{fontSize: 18}}>🤍</Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={{flex: 1}} contentContainerStyle={{padding: SPACING.xl, paddingBottom: 100}}>
        <View style={{flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 12}}>
          <VegIndicator isVeg={item.isVeg} />
          <View style={{flex: 1}}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.desc}>{item.desc}</Text>
          </View>
        </View>
        <View style={{flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginBottom: 20}}>
          <Tag label="🔥 Bestseller" />
          <Tag label="4.8 ★ (280)" variant="green" />
          <Tag label="⏱ 10 mins" variant="orange" />
        </View>
        {/* Customise */}
        <View style={styles.customiseBox}>
          <Text style={styles.customiseLabel}>CUSTOMISE</Text>
          <View style={styles.customiseRow}>
            <View><Text style={styles.customiseName}>Spice Level</Text><Text style={styles.customiseSub}>Mild / Medium / Hot</Text></View>
            <View style={styles.spiceSelector}>
              {['Mild', 'Med', 'Hot 🔥'].map((s, i) => (
                <TouchableOpacity key={i} style={[styles.spiceBtn, i === 1 && styles.spiceBtnActive]}>
                  <Text style={[styles.spiceBtnText, i === 1 && {color: COLORS.white}]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.customiseRow}>
            <View><Text style={styles.customiseName}>Add Raita</Text><Text style={styles.customiseSub}>+₹30</Text></View>
            <View style={styles.toggleOn}><View style={styles.toggleDot} /></View>
          </View>
        </View>
        <Text style={styles.allergen}><Text style={{color: COLORS.text, fontWeight: '600'}}>Allergens:</Text> Contains gluten, dairy. Prepared in a shared kitchen.</Text>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Text style={styles.price}>₹{item.price * qty}</Text>
        <QtySelector qty={qty} onIncrease={() => setQty(q => q + 1)} onDecrease={() => setQty(q => Math.max(1, q - 1))} />
        <PrimaryButton title={`Add to Cart · ₹${item.price * qty}`} onPress={handleAddToCart} style={{flex: 1}} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: COLORS.background},
  imgSection: {height: 220, alignItems: 'center', justifyContent: 'center'},
  backBtn: {position: 'absolute', top: 16, left: 16, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center'},
  wishlistBtn: {position: 'absolute', top: 16, right: 16, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center'},
  name: {fontSize: FONT_SIZES.h3, fontWeight: '800', color: COLORS.text},
  desc: {fontSize: FONT_SIZES.base, color: COLORS.textMuted, marginTop: 6, lineHeight: 20},
  customiseBox: {backgroundColor: COLORS.lav50, borderRadius: 14, padding: 14, marginBottom: 20},
  customiseLabel: {fontSize: 13, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 0.5, marginBottom: 10},
  customiseRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  customiseName: {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.text},
  customiseSub: {fontSize: FONT_SIZES.sm, color: COLORS.textMuted},
  divider: {height: 1, backgroundColor: COLORS.lav100, marginVertical: 10},
  spiceSelector: {flexDirection: 'row', gap: 4},
  spiceBtn: {paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.lav200},
  spiceBtnActive: {backgroundColor: COLORS.lav600, borderColor: COLORS.lav600},
  spiceBtnText: {fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.lav700},
  toggleOn: {width: 36, height: 20, backgroundColor: COLORS.lav500, borderRadius: 10, position: 'relative'},
  toggleDot: {width: 16, height: 16, backgroundColor: COLORS.white, borderRadius: 8, position: 'absolute', top: 2, right: 2},
  allergen: {fontSize: FONT_SIZES.sm, color: COLORS.textMuted, lineHeight: 20},
  bottomBar: {position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.gray100, padding: SPACING.xl, flexDirection: 'row', alignItems: 'center', gap: 16},
  price: {fontSize: 22, fontWeight: '800', color: COLORS.text},
});

export default ItemDetailScreen;

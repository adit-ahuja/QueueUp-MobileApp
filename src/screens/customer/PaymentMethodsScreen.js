import React, {useState} from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  SafeAreaView, TextInput, Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';

const INITIAL_UPI   = [
  {id: 'u1', handle: 'priya@okicici',   icon: '🏦'},
  {id: 'u2', handle: 'priya@paytm',     icon: '📱'},
];
const INITIAL_CARDS = [
  {id: 'c1', type: 'VISA',  name: 'HDFC Millennia', last4: '4242', isDefault: true},
  {id: 'c2', type: 'MC',    name: 'Axis Neo',       last4: '8765', isDefault: false},
];
const MORE_OPTIONS = [
  {icon: '👛', label: 'Wallets',       sub: 'Paytm, PhonePe, Amazon Pay & more'},
  {icon: '🏧', label: 'Net Banking',   sub: 'All major Indian banks supported'},
  {icon: '💵', label: 'Pay at Counter',sub: 'Pay cash directly at the stall'},
];

function CardTypeTag({type}) {
  return (
    <View style={[styles.cardTypeTag, type === 'VISA' ? styles.visaTag : styles.mcTag]}>
      <Text style={styles.cardTypeText}>{type}</Text>
    </View>
  );
}

export default function PaymentMethodsScreen({navigation}) {
  const [upiList,   setUpiList]   = useState(INITIAL_UPI);
  const [cards,     setCards]     = useState(INITIAL_CARDS);
  const [addingUPI, setAddingUPI] = useState(false);
  const [newUPI,    setNewUPI]    = useState('');

  const handleAddUPI = () => {
    if (!newUPI.trim() || !newUPI.includes('@')) {
      Alert.alert('Invalid UPI', 'Please enter a valid UPI ID like name@bank');
      return;
    }
    setUpiList(u => [...u, {id: String(Date.now()), handle: newUPI.trim(), icon: '💜'}]);
    setNewUPI('');
    setAddingUPI(false);
  };

  const handleRemoveUPI = (id) => {
    Alert.alert('Remove UPI', 'Remove this UPI ID?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Remove', style: 'destructive', onPress: () => setUpiList(u => u.filter(x => x.id !== id))},
    ]);
  };

  const handleRemoveCard = (id) => {
    Alert.alert('Remove Card', 'Remove this saved card?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Remove', style: 'destructive', onPress: () => setCards(c => c.filter(x => x.id !== id))},
    ]);
  };

  const handleSetDefaultCard = (id) => setCards(c => c.map(x => ({...x, isDefault: x.id === id})));

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={[COLORS.lav700, COLORS.lav500]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Payment Methods</Text>
          <Text style={styles.headerSub}>UPI, Cards & Wallets</Text>
        </View>
        <Text style={styles.headerIcon}>💳</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {/* UPI Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>UPI</Text>
          <View style={styles.card}>
            {upiList.map((upi, idx) => (
              <View key={upi.id}>
                <View style={styles.row}>
                  <View style={styles.upiIconWrap}>
                    <Text style={{fontSize: 20}}>{upi.icon}</Text>
                  </View>
                  <Text style={styles.upiHandle}>{upi.handle}</Text>
                  <TouchableOpacity onPress={() => handleRemoveUPI(upi.id)} style={styles.removeBtn}>
                    <Text style={styles.removeBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>
                {idx < upiList.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
            {addingUPI ? (
              <>
                <View style={styles.divider} />
                <View style={styles.addUPIForm}>
                  <TextInput
                    style={styles.upiInput}
                    value={newUPI}
                    onChangeText={setNewUPI}
                    placeholder="Enter UPI ID (e.g. name@okicici)"
                    placeholderTextColor={COLORS.gray400}
                    autoFocus
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                  <View style={styles.upiFormBtns}>
                    <TouchableOpacity onPress={() => setAddingUPI(false)} style={styles.cancelBtn}>
                      <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleAddUPI} style={styles.verifyBtn} activeOpacity={0.85}>
                      <LinearGradient colors={[COLORS.lav600, COLORS.lav500]} style={styles.verifyGrad}>
                        <Text style={styles.verifyText}>Add UPI</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            ) : (
              <>
                {upiList.length > 0 && <View style={styles.divider} />}
                <TouchableOpacity style={styles.addRow} onPress={() => setAddingUPI(true)}>
                  <Text style={styles.addRowIcon}>＋</Text>
                  <View>
                    <Text style={styles.addRowText}>Add New UPI ID</Text>
                    <Text style={styles.addRowSub}>Link any UPI handle</Text>
                  </View>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Cards Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Credit & Debit Cards</Text>
          <View style={styles.card}>
            {cards.map((card, idx) => (
              <View key={card.id}>
                <View style={styles.row}>
                  <CardTypeTag type={card.type} />
                  <View style={styles.cardInfo}>
                    <View style={styles.cardLabelRow}>
                      <Text style={styles.cardName}>{card.name}</Text>
                      {card.isDefault && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultText}>DEFAULT</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.cardLast4}>•••• •••• •••• {card.last4}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleRemoveCard(card.id)} style={styles.removeBtn}>
                    <Text style={styles.removeBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>
                {!card.isDefault && (
                  <TouchableOpacity onPress={() => handleSetDefaultCard(card.id)} style={styles.setDefaultRow}>
                    <Text style={styles.setDefaultText}>Set as default</Text>
                  </TouchableOpacity>
                )}
                {idx < cards.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
            <View style={styles.divider} />
            <TouchableOpacity style={styles.addRow} onPress={() =>
              Alert.alert('Add Card', 'Card entry coming soon in the next update!')}>
              <Text style={styles.addRowIcon}>＋</Text>
              <View>
                <Text style={styles.addRowText}>Add New Card</Text>
                <Text style={styles.addRowSub}>Save and pay via debit/credit card</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* More Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>More Options</Text>
          <View style={styles.card}>
            {MORE_OPTIONS.map((opt, idx) => (
              <View key={opt.label}>
                <TouchableOpacity style={styles.moreRow} activeOpacity={0.7}
                  onPress={() => Alert.alert(opt.label, `${opt.sub}`)}>
                  <View style={styles.moreIconWrap}>
                    <Text style={{fontSize: 20}}>{opt.icon}</Text>
                  </View>
                  <View style={styles.moreInfo}>
                    <Text style={styles.moreLabel}>{opt.label}</Text>
                    <Text style={styles.moreSub}>{opt.sub}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </TouchableOpacity>
                {idx < MORE_OPTIONS.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.footnote}>
          Your payment information is encrypted and stored securely. QueueUp never stores full card numbers.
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
  row:            {flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md},
  divider:        {height: 1, backgroundColor: COLORS.gray100},
  upiIconWrap:    {width: 40, height: 40, borderRadius: RADIUS.md, backgroundColor: COLORS.lav50,
                    alignItems: 'center', justifyContent: 'center'},
  upiHandle:      {flex: 1, fontSize: FONT_SIZES.base, fontWeight: '500', color: COLORS.text},
  removeBtn:      {width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.gray100,
                    alignItems: 'center', justifyContent: 'center'},
  removeBtnText:  {fontSize: 12, color: COLORS.textMuted, fontWeight: '700'},
  addUPIForm:     {padding: SPACING.lg, gap: SPACING.md},
  upiInput:       {borderWidth: 1.5, borderColor: COLORS.lav300, borderRadius: RADIUS.md,
                    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
                    fontSize: FONT_SIZES.base, color: COLORS.text},
  upiFormBtns:    {flexDirection: 'row', gap: SPACING.md},
  cancelBtn:      {flex: 1, paddingVertical: SPACING.md, alignItems: 'center',
                    borderRadius: RADIUS.lg, borderWidth: 2, borderColor: COLORS.gray200},
  cancelBtnText:  {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.textMuted},
  verifyBtn:      {flex: 2, borderRadius: RADIUS.lg, overflow: 'hidden'},
  verifyGrad:     {paddingVertical: SPACING.md, alignItems: 'center'},
  verifyText:     {fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.white},
  addRow:         {flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md},
  addRowIcon:     {fontSize: 22, color: COLORS.lav600, fontWeight: '700', width: 32, textAlign: 'center'},
  addRowText:     {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.lav600},
  addRowSub:      {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, marginTop: 1},
  cardTypeTag:    {paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, minWidth: 44, alignItems: 'center'},
  visaTag:        {backgroundColor: '#1A1F71'},
  mcTag:          {backgroundColor: '#EB001B'},
  cardTypeText:   {fontSize: 10, fontWeight: '900', color: COLORS.white, letterSpacing: 0.5},
  cardInfo:       {flex: 1, gap: 3},
  cardLabelRow:   {flexDirection: 'row', alignItems: 'center', gap: SPACING.sm},
  cardName:       {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.text},
  cardLast4:      {fontSize: FONT_SIZES.sm, color: COLORS.textMuted, letterSpacing: 1},
  defaultBadge:   {backgroundColor: COLORS.lav100, borderRadius: RADIUS.full,
                    paddingHorizontal: 8, paddingVertical: 2},
  defaultText:    {fontSize: FONT_SIZES.xs, fontWeight: '700', color: COLORS.lav700},
  setDefaultRow:  {paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md},
  setDefaultText: {fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.lav600},
  moreRow:        {flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md},
  moreIconWrap:   {width: 40, height: 40, borderRadius: RADIUS.md, backgroundColor: COLORS.gray100,
                    alignItems: 'center', justifyContent: 'center'},
  moreInfo:       {flex: 1},
  moreLabel:      {fontSize: FONT_SIZES.base, fontWeight: '600', color: COLORS.text},
  moreSub:        {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, marginTop: 2},
  chevron:        {fontSize: 20, color: COLORS.gray400},
  footnote:       {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, textAlign: 'center',
                    marginTop: SPACING.md, lineHeight: 18, paddingHorizontal: SPACING.md},
});

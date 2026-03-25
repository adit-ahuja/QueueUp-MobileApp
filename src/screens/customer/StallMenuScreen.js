// StallMenuScreen.js — Swiggy restaurant menu layout with QueueUp lavender theme
import React, {useState, useEffect, useCallback, useRef} from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  SafeAreaView, ActivityIndicator, Modal, Switch,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useDispatch, useSelector} from 'react-redux';
import {addItem, removeItem, selectCartCount, selectCartTotal} from '../../store/slices/cartSlice';
import {VegIndicator, QtySelector} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {stallsAPI} from '../../utils/api';

// ─── Mock menu for dev ────────────────────────────────────────────────────────
const MOCK_MENU = [
  {id:'m1', name:'Butter Chicken',        description:'Creamy tomato-based gravy with tender chicken', price:220, is_veg:false, is_bestseller:true,  category:'Mains'},
  {id:'m2', name:'Paneer Tikka Masala',   description:'Cottage cheese in rich spiced masala',           price:190, is_veg:true,  is_bestseller:true,  category:'Mains'},
  {id:'m3', name:'Dal Makhani',           description:'Slow-cooked black lentils in buttery gravy',    price:160, is_veg:true,  is_bestseller:false, category:'Mains'},
  {id:'m4', name:'Garlic Naan',           description:'Soft leavened bread with garlic butter',         price:40,  is_veg:true,  is_bestseller:false, category:'Breads'},
  {id:'m5', name:'Laccha Paratha',        description:'Layered whole wheat flatbread',                  price:35,  is_veg:true,  is_bestseller:false, category:'Breads'},
  {id:'m6', name:'Mango Lassi',           description:'Chilled mango yogurt drink',                    price:80,  is_veg:true,  is_bestseller:false, category:'Drinks'},
  {id:'m7', name:'Masala Chai',           description:'Spiced Indian tea with milk',                   price:30,  is_veg:true,  is_bestseller:true,  category:'Drinks'},
  {id:'m8', name:'Chicken Seekh Kebab',   description:'Minced chicken with herbs on skewers',          price:180, is_veg:false, is_bestseller:false, category:'Starters'},
  {id:'m9', name:'Veg Spring Rolls',      description:'Crispy rolls with veggie filling',              price:120, is_veg:true,  is_bestseller:false, category:'Starters'},
];
// ─────────────────────────────────────────────────────────────────────────────

const ALL_LABEL  = 'Recommended';
const ITEM_EMOJIS = ['🍛','🥘','🍔','🍕','🥗','🍜','🧀','🥤','🍢','🫕'];

function normaliseItem(raw, i) {
  return {
    id:           String(raw._id ?? raw.id ?? i),
    name:         raw.name        ?? 'Item',
    desc:         raw.description ?? raw.desc ?? '',
    price:        Number(raw.price ?? 0),
    isVeg:        raw.is_veg      ?? raw.isVeg      ?? false,
    isBestseller: raw.is_bestseller ?? raw.isBestseller ?? false,
    category:     raw.category    ?? 'Other',
    emoji:        ITEM_EMOJIS[i % ITEM_EMOJIS.length],
    _raw:         raw,
  };
}

export default function StallMenuScreen({navigation, route}) {
  const dispatch  = useDispatch();
  const cartCount = useSelector(selectCartCount);
  const cartTotal = useSelector(selectCartTotal);
  const stall     = route?.params?.stall ?? {id:'s1', name:'Spice Route', rating:'4.7', time:'8-12 mins'};
  const stallId   = stall._id ?? stall.id ?? stall;

  const [menuItems,      setMenuItems]      = useState([]);
  const [categories,     setCategories]     = useState([ALL_LABEL]);
  const [activeCategory, setActiveCategory] = useState(0);
  const [quantities,     setQuantities]     = useState({});
  const [loading,        setLoading]        = useState(true);
  const [vegOnly,        setVegOnly]        = useState(false);
  const [showCatMenu,    setShowCatMenu]    = useState(false);

  const loadMenu = useCallback(async () => {
    try {
      setLoading(true);
      const res  = await stallsAPI.getMenu(stallId);
      const raw  = res.data?.menu ?? res.data?.items ?? res.data ?? [];
      const norm = (Array.isArray(raw) ? raw : []).map(normaliseItem);
      setMenuItems(norm);
      const cats = [ALL_LABEL, ...new Set(norm.map(i => i.category).filter(Boolean))];
      setCategories(cats);
    } catch {
      if (__DEV__) {
        const norm = MOCK_MENU.map(normaliseItem);
        setMenuItems(norm);
        const cats = [ALL_LABEL, ...new Set(norm.map(i => i.category).filter(Boolean))];
        setCategories(cats);
      }
    } finally {
      setLoading(false);
    }
  }, [stallId]);

  useEffect(() => { loadMenu(); }, [loadMenu]);

  function handleAdd(item) {
    setQuantities(prev => ({...prev, [item.id]: (prev[item.id] || 0) + 1}));
    dispatch(addItem({
      stallId:   String(stallId),
      stallName: stall.name,
      eventId:   String(stall.eventId ?? stall.event_id ?? 'e1'),
      item,
    }));
  }
  function handleRemove(item) {
    setQuantities(prev => {
      if (!prev[item.id]) return prev;
      return {...prev, [item.id]: prev[item.id] - 1};
    });
    dispatch(removeItem({id: item.id}));
  }

  const activeCatName = categories[activeCategory] ?? ALL_LABEL;
  const visibleItems  = (() => {
    let items = activeCategory === 0
      ? menuItems
      : menuItems.filter(i => i.category === activeCatName);
    if (vegOnly) items = items.filter(i => i.isVeg);
    return items;
  })();

  // Category counts for the bottom sheet
  const catCounts = categories.map(cat =>
    cat === ALL_LABEL
      ? menuItems.length
      : menuItems.filter(i => i.category === cat).length
  );

  return (
    <SafeAreaView style={s.safe}>

      {/* ── Header ── */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={{flex:1}}>
          <Text style={s.stallName} numberOfLines={1}>{stall.name}</Text>
          <Text style={s.stallSub}>
            {stall.cuisine ?? 'Multi-cuisine'}
            {stall.distance ? ` · ${stall.distance}` : ''}
          </Text>
        </View>
        <View style={s.ratingBox}>
          <Text style={s.ratingText}>★ {stall.rating ?? '—'}</Text>
          <Text style={s.ratingSub}>{stall.review_count ?? '200'}+ ratings</Text>
        </View>
      </View>

      {/* ── Meta strip ── */}
      <View style={s.metaStrip}>
        <View style={s.metaItem}>
          <Text style={s.metaIcon}>⏱</Text>
          <Text style={s.metaValue}>{stall.wait_time ?? stall.time ?? '10 MINS'}</Text>
        </View>
        <View style={s.metaSep} />
        <View style={s.metaItem}>
          <Text style={s.metaIcon}>🏪</Text>
          <Text style={s.metaValue}>Stall #{stall.stall_number ?? stall.stallNumber ?? '—'}</Text>
        </View>
      </View>

      {/* ── Offer strip ── */}
      <View style={s.offerWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.offersRow}>
          {['₹50 OFF on orders above ₹250 · SPICE50', '40% OFF upto ₹100 · SELECT ITEMS'].map((o,i) => (
            <View key={i} style={s.offerChip}>
              <Text style={{fontSize:14}}>🏷️</Text>
              <View style={s.offerChipSep} />
              <Text style={s.offerChipText}>{o}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* ── Veg Only + Browse menu ── */}
      <View style={s.vegRow}>
        <Text style={s.vegLabel}>Veg Only</Text>
        <Switch
          value={vegOnly}
          onValueChange={setVegOnly}
          trackColor={{false: COLORS.gray200, true: COLORS.green}}
          thumbColor={COLORS.white}
        />
        <View style={{flex:1}} />
        <TouchableOpacity style={s.browseMenuBtn} onPress={() => setShowCatMenu(true)}>
          <Text style={s.browseMenuText}>Browse menu ≡</Text>
        </TouchableOpacity>
      </View>

      {/* ── Category chips ── */}
      <View style={s.chipsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.chipsRow}>
          {categories.map((cat, i) => (
            <TouchableOpacity key={i} style={[s.chip, activeCategory === i && s.chipActive]}
              onPress={() => setActiveCategory(i)}>
              <Text style={[s.chipText, activeCategory === i && s.chipTextActive]}>
                {cat}
              </Text>
              <Text style={[s.chipCount, activeCategory === i && s.chipCountActive]}>
                {catCounts[i]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ── Menu items ── */}
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: cartCount > 0 ? 90 : 24}}>

        {loading ? (
          <View style={s.centeredState}>
            <ActivityIndicator size="large" color={COLORS.lav500} />
            <Text style={s.stateText}>Loading menu…</Text>
          </View>
        ) : visibleItems.length === 0 ? (
          <View style={s.centeredState}>
            <Text style={{fontSize:36}}>🍽️</Text>
            <Text style={s.stateText}>No items in this category</Text>
          </View>
        ) : (
          <>
            {/* Section header */}
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>{activeCatName}</Text>
              <Text style={s.sectionCount}>({visibleItems.length})</Text>
            </View>

            {visibleItems.map(item => (
              <View key={item.id} style={s.itemRow}>
                {/* Left: info */}
                <View style={s.itemLeft}>
                  <VegIndicator isVeg={item.isVeg} />
                  {item.isBestseller && (
                    <View style={s.bestsellerBadge}>
                      <Text style={s.bestsellerText}>⭐ Bestseller</Text>
                    </View>
                  )}
                  <Text style={s.itemName}>{item.name}</Text>
                  <Text style={s.itemPrice}>₹{item.price}</Text>
                  {item.desc ? (
                    <Text style={s.itemDesc} numberOfLines={2}>{item.desc}</Text>
                  ) : null}
                  <TouchableOpacity>
                    <Text style={s.moreText}>More</Text>
                  </TouchableOpacity>
                </View>

                {/* Right: image + ADD button */}
                <View style={s.itemRight}>
                  <View style={s.itemImgBox}>
                    <Text style={{fontSize:32}}>{item.emoji}</Text>
                  </View>
                  {quantities[item.id] > 0 ? (
                    <QtySelector
                      qty={quantities[item.id]}
                      onIncrease={() => handleAdd(item)}
                      onDecrease={() => handleRemove(item)}
                    />
                  ) : (
                    <TouchableOpacity style={s.addBtn} onPress={() => handleAdd(item)}>
                      <Text style={s.addBtnText}>ADD</Text>
                      <Text style={s.addBtnPlus}>+</Text>
                    </TouchableOpacity>
                  )}
                  {item.isCustomisable && (
                    <Text style={s.customisableText}>Customisable</Text>
                  )}
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {/* ── Cart strip (Swiggy bottom bar) ── */}
      {cartCount > 0 && (
        <TouchableOpacity style={s.cartBar} onPress={() => navigation.navigate('Cart')}>
          <LinearGradient colors={[COLORS.lav700, COLORS.lav500]}
            start={{x:0,y:0}} end={{x:1,y:0}} style={s.cartBarGrad}>
            <View style={s.cartBarLeft}>
              <View style={s.cartBadge}>
                <Text style={s.cartBadgeText}>{cartCount}</Text>
              </View>
              <Text style={s.cartBarLabel}>
                {cartCount} item{cartCount > 1 ? 's' : ''} added
              </Text>
            </View>
            <View style={s.cartBarRight}>
              <Text style={s.cartBarTotal}>₹{cartTotal}</Text>
              <Text style={s.cartBarCta}>View Cart ›</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* ── Browse menu bottom sheet ── */}
      <Modal visible={showCatMenu} transparent animationType="slide"
        onRequestClose={() => setShowCatMenu(false)}>
        <TouchableOpacity style={s.modalOverlay} activeOpacity={1}
          onPress={() => setShowCatMenu(false)}>
          <View style={s.bottomSheet}>
            <View style={s.sheetHandle} />
            {categories.map((cat, i) => (
              <TouchableOpacity key={i} style={s.sheetRow}
                onPress={() => { setActiveCategory(i); setShowCatMenu(false); }}>
                <Text style={s.sheetCat}>{cat}</Text>
                <Text style={s.sheetCount}>{catCounts[i]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:            {flex:1, backgroundColor:COLORS.white},

  // Header
  header:          {flexDirection:'row', alignItems:'center', gap:12,
                    paddingHorizontal:SPACING.lg, paddingVertical:14,
                    borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  backBtn:         {width:36, height:36, borderRadius:18, backgroundColor:COLORS.gray100,
                    alignItems:'center', justifyContent:'center'},
  backArrow:       {fontSize:16, color:COLORS.text},
  stallName:       {fontSize:FONT_SIZES.xl, fontWeight:'800', color:COLORS.text},
  stallSub:        {fontSize:FONT_SIZES.sm, color:COLORS.textMuted, marginTop:2},
  ratingBox:       {borderWidth:1.5, borderColor:COLORS.green, borderRadius:RADIUS.sm,
                    paddingHorizontal:10, paddingVertical:6, alignItems:'center'},
  ratingText:      {fontSize:FONT_SIZES.base, fontWeight:'700', color:COLORS.green},
  ratingSub:       {fontSize:10, color:COLORS.textMuted, marginTop:1},

  // Meta strip
  metaStrip:       {flexDirection:'row', alignItems:'center', justifyContent:'center',
                    paddingVertical:12, borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  metaItem:        {flexDirection:'row', alignItems:'center', gap:6, paddingHorizontal:20},
  metaIcon:        {fontSize:16},
  metaValue:       {fontSize:FONT_SIZES.base, fontWeight:'700', color:COLORS.text},
  metaSep:         {width:1, height:24, backgroundColor:COLORS.gray200},

  // Offers
  offerWrap:       {borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  offersRow:       {paddingHorizontal:SPACING.lg, paddingVertical:10, gap:10},
  offerChip:       {flexDirection:'row', alignItems:'center', gap:8,
                    borderWidth:1, borderColor:COLORS.gray200, borderRadius:RADIUS.md,
                    paddingHorizontal:10, paddingVertical:8, backgroundColor:COLORS.white},
  offerChipSep:    {width:1, height:16, backgroundColor:COLORS.gray200},
  offerChipText:   {fontSize:FONT_SIZES.sm, color:COLORS.text, fontWeight:'500'},

  // Veg toggle row
  vegRow:          {flexDirection:'row', alignItems:'center', gap:10,
                    paddingHorizontal:SPACING.lg, paddingVertical:10,
                    borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  vegLabel:        {fontSize:FONT_SIZES.base, fontWeight:'600', color:COLORS.text},
  browseMenuBtn:   {borderWidth:1, borderColor:COLORS.lav400, borderRadius:RADIUS.md,
                    paddingHorizontal:12, paddingVertical:6},
  browseMenuText:  {fontSize:FONT_SIZES.sm, color:COLORS.lav600, fontWeight:'600'},

  // Category chips
  chipsWrap:       {backgroundColor:COLORS.white, borderBottomWidth:1,
                    borderBottomColor:COLORS.gray100},
  chipsRow:        {paddingHorizontal:SPACING.lg, paddingVertical:10, gap:8},
  chip:            {flexDirection:'row', alignItems:'center', gap:4,
                    borderWidth:1, borderColor:COLORS.gray200, borderRadius:RADIUS.full,
                    paddingHorizontal:14, paddingVertical:6},
  chipActive:      {borderColor:COLORS.lav600, backgroundColor:COLORS.lav50},
  chipText:        {fontSize:FONT_SIZES.sm, color:COLORS.textMuted, fontWeight:'500'},
  chipTextActive:  {color:COLORS.lav700, fontWeight:'700'},
  chipCount:       {fontSize:FONT_SIZES.xs, color:COLORS.gray400},
  chipCountActive: {color:COLORS.lav500},

  // Section header
  sectionHeader:   {flexDirection:'row', alignItems:'baseline', gap:6,
                    paddingHorizontal:SPACING.lg, paddingTop:20, paddingBottom:4},
  sectionTitle:    {fontSize:FONT_SIZES.xl, fontWeight:'800', color:COLORS.text},
  sectionCount:    {fontSize:FONT_SIZES.base, color:COLORS.textMuted},

  // Item row (Swiggy style: text left, image + ADD right)
  itemRow:         {flexDirection:'row', gap:14, paddingHorizontal:SPACING.lg,
                    paddingVertical:18, borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  itemLeft:        {flex:1, gap:4},
  bestsellerBadge: {flexDirection:'row', alignItems:'center', marginBottom:2},
  bestsellerText:  {fontSize:11, fontWeight:'700', color:COLORS.orange},
  itemName:        {fontSize:FONT_SIZES.md, fontWeight:'700', color:COLORS.text},
  itemPrice:       {fontSize:FONT_SIZES.base, fontWeight:'700', color:COLORS.text},
  itemDesc:        {fontSize:FONT_SIZES.sm, color:COLORS.textMuted, lineHeight:18},
  moreText:        {fontSize:FONT_SIZES.sm, color:COLORS.textMuted, fontWeight:'600'},
  itemRight:       {alignItems:'center', gap:6},
  itemImgBox:      {width:88, height:88, borderRadius:RADIUS.md,
                    backgroundColor:COLORS.lav50, alignItems:'center', justifyContent:'center'},
  addBtn:          {flexDirection:'row', alignItems:'center', gap:2,
                    borderWidth:2, borderColor:COLORS.lav500, borderRadius:10,
                    paddingHorizontal:16, paddingVertical:6, backgroundColor:COLORS.white},
  addBtnText:      {color:COLORS.lav600, fontWeight:'800', fontSize:FONT_SIZES.base},
  addBtnPlus:      {color:COLORS.lav600, fontWeight:'800', fontSize:FONT_SIZES.lg},
  customisableText:{fontSize:10, color:COLORS.textMuted, textAlign:'center'},

  // Cart bar
  cartBar:         {position:'absolute', bottom:0, left:0, right:0},
  cartBarGrad:     {flexDirection:'row', alignItems:'center', justifyContent:'space-between',
                    paddingHorizontal:SPACING.xl, paddingVertical:14},
  cartBarLeft:     {flexDirection:'row', alignItems:'center', gap:10},
  cartBadge:       {width:28, height:28, borderRadius:14, backgroundColor:'rgba(255,255,255,0.25)',
                    alignItems:'center', justifyContent:'center'},
  cartBadgeText:   {color:COLORS.white, fontWeight:'800', fontSize:FONT_SIZES.base},
  cartBarLabel:    {color:COLORS.white, fontSize:FONT_SIZES.base, fontWeight:'600'},
  cartBarRight:    {alignItems:'flex-end'},
  cartBarTotal:    {color:COLORS.white, fontSize:FONT_SIZES.sm, opacity:0.85},
  cartBarCta:      {color:COLORS.white, fontSize:FONT_SIZES.md, fontWeight:'800'},

  // Bottom sheet
  modalOverlay:    {flex:1, justifyContent:'flex-end', backgroundColor:'rgba(0,0,0,0.45)'},
  bottomSheet:     {backgroundColor:COLORS.white, borderTopLeftRadius:RADIUS.xxl,
                    borderTopRightRadius:RADIUS.xxl, paddingBottom:32, paddingTop:8},
  sheetHandle:     {width:40, height:4, backgroundColor:COLORS.gray200,
                    borderRadius:2, alignSelf:'center', marginBottom:16},
  sheetRow:        {flexDirection:'row', justifyContent:'space-between', alignItems:'center',
                    paddingHorizontal:SPACING.xl, paddingVertical:16,
                    borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  sheetCat:        {fontSize:FONT_SIZES.md, color:COLORS.text, fontWeight:'500'},
  sheetCount:      {fontSize:FONT_SIZES.base, color:COLORS.textMuted},

  scroll:          {flex:1},
  centeredState:   {alignItems:'center', paddingVertical:60, gap:10},
  stateText:       {fontSize:FONT_SIZES.base, color:COLORS.textMuted},
});

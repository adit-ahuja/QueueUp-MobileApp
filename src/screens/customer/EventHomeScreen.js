// EventHomeScreen.js — Swiggy-style layout with QueueUp lavender theme
import React, {useState, useEffect, useCallback} from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  SafeAreaView, ActivityIndicator, StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {Chip, RatingBadge, Tag} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {eventsAPI, stallsAPI} from '../../utils/api';

// ─── Mock data for dev (backend not running) ─────────────────────────────────
const MOCK_EVENTS = [
  {id:'e1', name:'Pune Food Carnival',  stalls:18, venue:'FC Road Grounds', status:'live'},
  {id:'e2', name:'MIT Campus Fest',     stalls:9,  venue:'MIT Pune',        status:'soon'},
  {id:'e3', name:'Koregaon Park Mela',  stalls:12, venue:'KP Garden',       status:'live'},
];
const MOCK_STALLS = [
  {id:'s1', name:'Spice Route',     cuisine:'North Indian', rating:'4.8', wait_time:'8 mins',  offer:'₹50 OFF above ₹250', event:'Pune Food Carnival'},
  {id:'s2', name:'Wok & Roll',      cuisine:'Chinese',      rating:'4.5', wait_time:'5 mins',  offer:null,                  event:'Pune Food Carnival'},
  {id:'s3', name:'Burger Junction', cuisine:'Fast Food',    rating:'4.3', wait_time:'10 mins', offer:'20% OFF',             event:'Pune Food Carnival'},
  {id:'s4', name:'Chai Corner',     cuisine:'Beverages',    rating:'4.7', wait_time:'3 mins',  offer:null,                  event:'MIT Campus Fest'},
  {id:'s5', name:'Pizza Hub',       cuisine:'Italian',      rating:'4.6', wait_time:'12 mins', offer:'Free drink',          event:'Koregaon Park Mela'},
];
// ─────────────────────────────────────────────────────────────────────────────

const FILTER_CHIPS    = ['🔥 All Events', '⚡ Open Now', '⭐ Top Rated'];
const EVENT_EMOJIS    = ['🎡', '🎵', '🎨', '🎪', '🎭'];
const STALL_EMOJIS    = ['🍜', '🍔', '🍛', '🥡', '🥘', '🍕'];
const EVENT_GRADIENTS = [
  [COLORS.lav400, COLORS.lav700],
  ['#FDE68A', '#F59E0B'],
  ['#A7F3D0', '#10B981'],
  ['#BFDBFE', '#3B82F6'],
];
const CUISINES = [
  {emoji:'🍛', label:'Biryani'}, {emoji:'🍕', label:'Pizza'},
  {emoji:'🍔', label:'Burgers'}, {emoji:'🥗', label:'Salads'},
  {emoji:'🧁', label:'Desserts'},{emoji:'🥤', label:'Drinks'},
];

function normaliseEvent(ev, i) {
  return {
    id:     String(ev._id ?? ev.id ?? i),
    name:   ev.name ?? 'Unnamed Event',
    stalls: ev.stall_count ?? ev.stalls ?? 0,
    venue:  ev.venue ?? ev.location ?? '—',
    emoji:  EVENT_EMOJIS[i % EVENT_EMOJIS.length],
    status: ev.status === 'active' || ev.status === 'live' ? 'live' : 'soon',
    color:  EVENT_GRADIENTS[i % EVENT_GRADIENTS.length],
    _raw:   ev,
  };
}
function normaliseStall(s, i) {
  return {
    id:      String(s._id ?? s.id ?? i),
    name:    s.name ?? 'Unnamed Stall',
    cuisine: s.cuisine ?? s.category ?? 'Food',
    rating:  s.rating != null ? String(s.rating) : null,
    time:    s.wait_time ?? s.waitTime ?? null,
    offer:   s.offer ?? null,
    event:   s.event ?? '',
    emoji:   STALL_EMOJIS[i % STALL_EMOJIS.length],
    _raw:    s,
  };
}

export default function EventHomeScreen({navigation}) {
  const [activeChip, setActiveChip] = useState(0);
  const [events,     setEvents]     = useState([]);
  const [topStalls,  setTopStalls]  = useState([]);
  const [loading,    setLoading]    = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const eventsRes  = await eventsAPI.getAll();
      const rawEvents  = eventsRes.data?.events ?? eventsRes.data ?? [];
      const normEvents = Array.isArray(rawEvents) ? rawEvents.map(normaliseEvent) : [];
      setEvents(normEvents);
      const liveEvent  = normEvents.find(e => e.status === 'live') ?? normEvents[0];
      if (liveEvent) {
        const stallsRes = await stallsAPI.getByEvent(liveEvent.id);
        const rawStalls = stallsRes.data?.stalls ?? stallsRes.data ?? [];
        setTopStalls((Array.isArray(rawStalls) ? rawStalls : []).slice(0, 6).map(normaliseStall));
      }
    } catch {
      if (__DEV__) {
        setEvents(MOCK_EVENTS.map(normaliseEvent));
        setTopStalls(MOCK_STALLS.map(normaliseStall));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const filteredEvents = (() => {
    if (activeChip === 1) return events.filter(e => e.status === 'live');
    if (activeChip === 2) return [...events].sort((a, b) => (b.stalls ?? 0) - (a.stalls ?? 0));
    return events;
  })();

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* ── Header: location + avatar ── */}
      <View style={s.header}>
        <TouchableOpacity style={s.locationBtn} onPress={() => navigation.navigate('Profile')}>
          <Text style={s.pin}>📍</Text>
          <View style={{flex: 1}}>
            <View style={{flexDirection:'row', alignItems:'center', gap:4}}>
              <Text style={s.locationName} numberOfLines={1}>Pune Fest Grounds</Text>
              <Text style={s.chevron}>▼</Text>
            </View>
            <Text style={s.locationSub}>Baner, Pune · 1.2 km away</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={s.avatarBtn} onPress={() => navigation.navigate('Profile')}>
          <Text style={{fontSize:18}}>👤</Text>
        </TouchableOpacity>
      </View>

      {/* ── Search bar (tappable) ── */}
      <TouchableOpacity style={s.searchBar} activeOpacity={0.8}
        onPress={() => navigation.navigate('Search')}>
        <Text style={{fontSize:15, color:COLORS.gray400}}>🔍</Text>
        <Text style={s.searchHint}>Search stalls, dishes...</Text>
      </TouchableOpacity>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 90}}>

        {/* ── Promo banner ── */}
        <View style={s.bannerWrap}>
          <LinearGradient colors={[COLORS.lav800, COLORS.lav500]}
            start={{x:0,y:0}} end={{x:1,y:1}} style={s.banner}>
            <View style={{flex:1}}>
              <Text style={s.bannerLabel}>THIS WEEKEND</Text>
              <Text style={s.bannerTitle}>Flat ₹80 OFF</Text>
              <Text style={s.bannerSub}>on orders above ₹299 · Code: QUEUEWIN</Text>
              <TouchableOpacity style={s.bannerBtn}>
                <Text style={s.bannerBtnText}>Order Now →</Text>
              </TouchableOpacity>
            </View>
            <Text style={{fontSize:56}}>🎪</Text>
          </LinearGradient>
        </View>

        {/* ── What's on your mind? ── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>What's on your mind?</Text>
          <View style={s.cuisineGrid}>
            {CUISINES.map(c => (
              <TouchableOpacity key={c.label} style={s.cuisineItem}
                onPress={() => navigation.navigate('Search')}>
                <View style={s.cuisineCircle}>
                  <Text style={{fontSize:28}}>{c.emoji}</Text>
                </View>
                <Text style={s.cuisineLabel}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.divider} />

        {/* ── Active Events ── */}
        <View style={s.section}>
          <View style={s.sectionRow}>
            <Text style={s.sectionTitle}>🎪 Active Events Near You</Text>
            <Text style={s.seeAll}>See all</Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{gap:8, paddingBottom:4, marginBottom:12}}>
            {FILTER_CHIPS.map((c, i) => (
              <Chip key={i} label={c} active={activeChip === i} onPress={() => setActiveChip(i)} />
            ))}
          </ScrollView>

          {loading ? (
            <View style={s.centeredState}>
              <ActivityIndicator size="large" color={COLORS.lav500} />
              <Text style={s.stateText}>Loading events…</Text>
            </View>
          ) : filteredEvents.length === 0 ? (
            <View style={s.centeredState}>
              <Text style={{fontSize:40}}>🎪</Text>
              <Text style={s.stateText}>No events found</Text>
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}
              contentContainerStyle={{gap:14, paddingBottom:4}}>
              {filteredEvents.map(ev => (
                <TouchableOpacity key={ev.id} style={s.eventCard} activeOpacity={0.88}
                  onPress={() => navigation.navigate('StallList', {event: ev})}>
                  <LinearGradient colors={ev.color} style={s.eventCardImg}>
                    <Text style={{fontSize:44}}>{ev.emoji}</Text>
                    <View style={[s.statusBadge,
                      {backgroundColor: ev.status === 'live' ? COLORS.green : COLORS.orange}]}>
                      <Text style={s.statusText}>
                        {ev.status === 'live' ? '● LIVE NOW' : 'STARTS 5PM'}
                      </Text>
                    </View>
                  </LinearGradient>
                  <View style={s.eventCardBody}>
                    <Text style={s.eventName} numberOfLines={1}>{ev.name}</Text>
                    <Text style={s.eventMeta}>{ev.stalls} stalls · {ev.venue}</Text>
                    <Tag label={ev.status === 'live' ? 'Open Now' : 'Coming Soon'}
                      variant={ev.status === 'live' ? 'green' : 'orange'}
                      style={{marginTop:8, alignSelf:'flex-start'}} />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={s.divider} />

        {/* ── Top Stalls (Swiggy restaurant-list rows) ── */}
        {topStalls.length > 0 && (
          <View style={s.section}>
            <View style={s.sectionRow}>
              <View>
                <Text style={s.sectionTitle}>⭐ Top Stalls This Week</Text>
                <Text style={s.sectionSub}>Discover the best near you</Text>
              </View>
              <Text style={s.seeAll}>See all</Text>
            </View>

            {topStalls.map((stall, i) => (
              <TouchableOpacity key={stall.id} style={s.stallRow} activeOpacity={0.85}
                onPress={() => navigation.navigate('StallMenu', {stall: stall._raw ?? stall})}>
                <View style={[s.stallThumb, {backgroundColor: EVENT_GRADIENTS[i % 4][0]}]}>
                  <Text style={{fontSize:34}}>{stall.emoji}</Text>
                  {stall.offer && (
                    <View style={s.thumbOfferBadge}>
                      <Text style={s.thumbOfferText}>{stall.offer}</Text>
                    </View>
                  )}
                </View>
                <View style={s.stallInfo}>
                  <View style={s.stallInfoTop}>
                    <Text style={s.stallName} numberOfLines={1}>{stall.name}</Text>
                    {stall.rating && <RatingBadge rating={stall.rating} />}
                  </View>
                  <Text style={s.stallCuisine}>{stall.cuisine}</Text>
                  <View style={s.stallMetaRow}>
                    {stall.time && <Text style={s.stallMeta}>⏱ {stall.time}</Text>}
                    {stall.time && <Text style={s.dot}>·</Text>}
                    <Text style={s.stallMeta} numberOfLines={1}>📍 {stall.event}</Text>
                  </View>
                  {stall.offer && (
                    <Text style={s.offerLine}>🏷️ {stall.offer}</Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:          {flex:1, backgroundColor:COLORS.white},
  header:        {flexDirection:'row', alignItems:'center', paddingHorizontal:SPACING.lg,
                  paddingVertical:12, backgroundColor:COLORS.white,
                  borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  locationBtn:   {flex:1, flexDirection:'row', alignItems:'center', gap:6},
  pin:           {fontSize:18},
  locationName:  {fontSize:FONT_SIZES.lg, fontWeight:'800', color:COLORS.text},
  chevron:       {fontSize:10, color:COLORS.lav600, fontWeight:'700'},
  locationSub:   {fontSize:FONT_SIZES.xs, color:COLORS.textMuted, marginTop:1},
  avatarBtn:     {width:38, height:38, borderRadius:19, backgroundColor:COLORS.lav100,
                  alignItems:'center', justifyContent:'center'},
  searchBar:     {flexDirection:'row', alignItems:'center', gap:10,
                  marginHorizontal:SPACING.lg, marginVertical:10,
                  backgroundColor:COLORS.gray50, borderRadius:RADIUS.lg,
                  paddingHorizontal:14, paddingVertical:12,
                  borderWidth:1, borderColor:COLORS.gray200},
  searchHint:    {fontSize:FONT_SIZES.base, color:COLORS.gray400},
  scroll:        {flex:1, backgroundColor:COLORS.white},
  bannerWrap:    {paddingHorizontal:SPACING.lg, paddingTop:SPACING.md, paddingBottom:4},
  banner:        {borderRadius:RADIUS.xl, padding:SPACING.xl,
                  flexDirection:'row', alignItems:'center'},
  bannerLabel:   {fontSize:10, fontWeight:'700', letterSpacing:1.2,
                  color:'rgba(255,255,255,0.7)', marginBottom:4},
  bannerTitle:   {fontSize:FONT_SIZES.xxl, fontWeight:'900', color:COLORS.white},
  bannerSub:     {fontSize:FONT_SIZES.sm, color:'rgba(255,255,255,0.8)', marginBottom:12},
  bannerBtn:     {backgroundColor:COLORS.white, borderRadius:RADIUS.md,
                  paddingVertical:8, paddingHorizontal:14, alignSelf:'flex-start'},
  bannerBtnText: {color:COLORS.lav700, fontWeight:'700', fontSize:FONT_SIZES.sm},
  section:       {paddingHorizontal:SPACING.lg, paddingTop:SPACING.xl, paddingBottom:SPACING.md},
  sectionRow:    {flexDirection:'row', justifyContent:'space-between',
                  alignItems:'flex-start', marginBottom:SPACING.md},
  sectionTitle:  {fontSize:FONT_SIZES.xl, fontWeight:'800', color:COLORS.text},
  sectionSub:    {fontSize:FONT_SIZES.sm, color:COLORS.textMuted, marginTop:2},
  seeAll:        {fontSize:FONT_SIZES.sm, color:COLORS.lav600, fontWeight:'700', marginTop:4},
  cuisineGrid:   {flexDirection:'row', flexWrap:'wrap', gap:8, marginTop:SPACING.md},
  cuisineItem:   {alignItems:'center', width:'15%'},
  cuisineCircle: {width:54, height:54, borderRadius:27, backgroundColor:COLORS.lav50,
                  alignItems:'center', justifyContent:'center', marginBottom:5},
  cuisineLabel:  {fontSize:FONT_SIZES.xs, color:COLORS.textMuted, textAlign:'center'},
  divider:       {height:8, backgroundColor:COLORS.gray50,
                  borderTopWidth:1, borderBottomWidth:1, borderColor:COLORS.gray100},
  eventCard:     {width:240, backgroundColor:COLORS.white, borderRadius:RADIUS.xl,
                  overflow:'hidden', ...SHADOWS.md},
  eventCardImg:  {height:130, alignItems:'center', justifyContent:'center'},
  statusBadge:   {position:'absolute', top:10, left:10, paddingHorizontal:8,
                  paddingVertical:4, borderRadius:6},
  statusText:    {color:COLORS.white, fontSize:10, fontWeight:'800'},
  eventCardBody: {padding:14},
  eventName:     {fontSize:FONT_SIZES.md, fontWeight:'700', color:COLORS.text},
  eventMeta:     {fontSize:FONT_SIZES.sm, color:COLORS.textMuted, marginTop:3},
  stallRow:      {flexDirection:'row', gap:14, paddingVertical:14,
                  borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  stallThumb:    {width:100, height:100, borderRadius:RADIUS.lg,
                  alignItems:'center', justifyContent:'center', flexShrink:0},
  thumbOfferBadge:{position:'absolute', bottom:0, left:0, right:0,
                   backgroundColor:'rgba(92,45,145,0.85)',
                   borderBottomLeftRadius:RADIUS.lg, borderBottomRightRadius:RADIUS.lg,
                   paddingVertical:3, paddingHorizontal:4},
  thumbOfferText: {color:COLORS.white, fontSize:9, fontWeight:'700', textAlign:'center'},
  stallInfo:     {flex:1, justifyContent:'center', gap:3},
  stallInfoTop:  {flexDirection:'row', justifyContent:'space-between', alignItems:'center'},
  stallName:     {fontSize:FONT_SIZES.lg, fontWeight:'700', color:COLORS.text, flex:1},
  stallCuisine:  {fontSize:FONT_SIZES.sm, color:COLORS.textMuted},
  stallMetaRow:  {flexDirection:'row', alignItems:'center', gap:4},
  dot:           {color:COLORS.gray300},
  stallMeta:     {fontSize:FONT_SIZES.sm, color:COLORS.textMuted},
  offerLine:     {fontSize:FONT_SIZES.xs, color:COLORS.lav600, fontWeight:'600', marginTop:2},
  centeredState: {alignItems:'center', paddingVertical:40, gap:10},
  stateText:     {fontSize:FONT_SIZES.base, color:COLORS.textMuted, textAlign:'center'},
});

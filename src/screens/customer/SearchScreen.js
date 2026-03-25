// SearchScreen.js — Swiggy-style search with QueueUp lavender theme
import React, {useState, useEffect, useCallback, useRef} from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  SafeAreaView, TextInput, ActivityIndicator, FlatList,
} from 'react-native';
import {RatingBadge} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {eventsAPI, stallsAPI} from '../../utils/api';

// ─── Mock data for dev ────────────────────────────────────────────────────────
const MOCK_STALLS = [
  {id:'s1', name:'Spice Route',     cuisine:'North Indian · Fast Food',  rating:'4.8', wait_time:'8 mins',  offer:'₹50 OFF',  event:'Pune Food Carnival', is_veg:false},
  {id:'s2', name:'Wok & Roll',      cuisine:'Chinese · Asian',           rating:'4.5', wait_time:'5 mins',  offer:null,        event:'Pune Food Carnival', is_veg:true},
  {id:'s3', name:'Burger Junction', cuisine:'Fast Food · American',      rating:'4.3', wait_time:'10 mins', offer:'20% OFF',   event:'MIT Campus Fest',    is_veg:false},
  {id:'s4', name:'Chai Corner',     cuisine:'Beverages · Snacks',        rating:'4.7', wait_time:'3 mins',  offer:null,        event:'MIT Campus Fest',    is_veg:true},
  {id:'s5', name:'Pizza Hub',       cuisine:'Italian · Fast Food',       rating:'4.6', wait_time:'12 mins', offer:'Free drink',event:'Koregaon Park Mela', is_veg:false},
  {id:'s6', name:'Biryani Bros',    cuisine:'Biryani · North Indian',    rating:'4.9', wait_time:'15 mins', offer:'₹80 OFF',   event:'Pune Food Carnival', is_veg:false},
  {id:'s7', name:'Green Bowl',      cuisine:'Healthy · Salads',          rating:'4.4', wait_time:'7 mins',  offer:null,        event:'Koregaon Park Mela', is_veg:true},
];
const PAST_SEARCHES = ['Biryani', 'Burger', 'Pizza', 'Chai', 'Noodles', 'Tandoori'];
const TRENDING      = ['North Indian', 'Fast Food', 'Veg Thali', 'Cold Coffee', 'Wraps', 'Desserts'];
// ─────────────────────────────────────────────────────────────────────────────

const FILTERS    = ['All', '⚡ Quick (5 min)', '🌱 Veg Only', '⭐ 4.5+'];
const STALL_EMOJIS   = ['🍜','🍔','🍛','🥡','🥗','🍕','🥘','🌮'];
const STALL_GRADIENTS = [
  [COLORS.lav200, COLORS.lav400],
  ['#FEE2E2','#FECACA'],
  ['#FEF3C7','#FDE68A'],
  ['#DBEAFE','#93C5FD'],
  ['#D1FAE5','#6EE7B7'],
];

function normaliseStall(raw, i) {
  return {
    id:      String(raw._id ?? raw.id ?? i),
    name:    raw.name     ?? 'Unnamed Stall',
    cuisine: raw.cuisine  ?? raw.category ?? 'Food',
    rating:  raw.rating   != null ? String(raw.rating) : null,
    time:    raw.wait_time ?? raw.waitTime ?? null,
    isVeg:   raw.is_veg   ?? raw.isVeg    ?? false,
    offer:   raw.offer    ?? null,
    event:   raw.event    ?? '',
    emoji:   STALL_EMOJIS[i % STALL_EMOJIS.length],
    gradient:STALL_GRADIENTS[i % STALL_GRADIENTS.length],
    _raw:    raw,
  };
}

export default function SearchScreen({navigation}) {
  const [query,        setQuery]     = useState('');
  const [activeFilter, setFilter]   = useState(0);
  const [allStalls,    setAllStalls] = useState([]);
  const [results,      setResults]  = useState([]);
  const [loading,      setLoading]  = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef(null);
  const inputRef    = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const evRes  = await eventsAPI.getAll();
        const events = evRes.data?.events ?? evRes.data ?? [];
        const arrays = await Promise.all(
          (Array.isArray(events) ? events : []).map(ev =>
            stallsAPI.getByEvent(ev._id ?? ev.id)
              .then(r => {
                const raw = r.data?.stalls ?? r.data ?? [];
                return (Array.isArray(raw) ? raw : []).map((s, i) =>
                  normaliseStall({...s, event: ev.name}, i));
              })
              .catch(() => [])
          )
        );
        const flat = arrays.flat();
        setAllStalls(flat);
        setResults(flat);
      } catch {
        if (__DEV__) {
          const mock = MOCK_STALLS.map(normaliseStall);
          setAllStalls(mock);
          setResults(mock);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const applyFilter = useCallback((q, filterIdx, stalls) => {
    let filtered = stalls;
    if (q.trim()) {
      const lower = q.toLowerCase();
      filtered = filtered.filter(
        s => s.name.toLowerCase().includes(lower) ||
             s.cuisine.toLowerCase().includes(lower)
      );
    }
    if (filterIdx === 1) filtered = filtered.filter(s => parseInt(s.time) <= 5);
    else if (filterIdx === 2) filtered = filtered.filter(s => s.isVeg);
    else if (filterIdx === 3) filtered = filtered.filter(s => s.rating && parseFloat(s.rating) >= 4.5);
    setResults(filtered);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      applyFilter(query, activeFilter, allStalls);
      setShowSuggestions(false);
    }, 250);
    return () => clearTimeout(debounceRef.current);
  }, [query, activeFilter, allStalls, applyFilter]);

  // Autocomplete suggestions (filtered stall names)
  const suggestions = query.length >= 1
    ? allStalls
        .filter(s => s.name.toLowerCase().startsWith(query.toLowerCase()))
        .slice(0, 8)
    : [];

  function boldMatch(text, query) {
    if (!query) return <Text style={s.suggestionText}>{text}</Text>;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return <Text style={s.suggestionText}>{text}</Text>;
    return (
      <Text style={s.suggestionText}>
        {text.slice(0, idx)}
        <Text style={s.suggestionBold}>{text.slice(idx, idx + query.length)}</Text>
        {text.slice(idx + query.length)}
      </Text>
    );
  }

  const isSearching = query.length > 0;

  return (
    <SafeAreaView style={s.safe}>
      {/* ── Search bar ── */}
      <View style={s.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={s.searchBox}>
          <Text style={{fontSize:15, color:COLORS.gray400}}>🔍</Text>
          <TextInput
            ref={inputRef}
            style={s.input}
            placeholder="Search stalls, cuisines..."
            placeholderTextColor={COLORS.gray400}
            value={query}
            onChangeText={t => { setQuery(t); setShowSuggestions(t.length > 0); }}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); setShowSuggestions(false); }}>
              <Text style={{fontSize:16, color:COLORS.gray400}}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Autocomplete suggestions (Swiggy typeahead) ── */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={s.suggestionsBox}>
          {suggestions.map((stall, i) => (
            <TouchableOpacity key={stall.id} style={s.suggestionRow}
              onPress={() => { setQuery(stall.name); setShowSuggestions(false); }}>
              <View style={s.suggestionThumb}>
                <Text style={{fontSize:20}}>{stall.emoji}</Text>
              </View>
              {boldMatch(stall.name, query)}
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={s.showAllRow}
            onPress={() => setShowSuggestions(false)}>
            <View style={s.showAllIcon}><Text style={{fontSize:16}}>🔍</Text></View>
            <Text style={s.showAllText}>
              Show all results for{' '}
              <Text style={s.showAllQuery}>"{query}"</Text>
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── Pre-search: past searches + trending ── */}
      {!isSearching && !loading && (
        <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
          <View style={s.section}>
            <Text style={s.sectionTitle}>Your Past Searches</Text>
            <View style={s.pillsRow}>
              {PAST_SEARCHES.map(p => (
                <TouchableOpacity key={p} style={s.pastPill}
                  onPress={() => setQuery(p)}>
                  <Text style={{fontSize:12, color:COLORS.gray400}}>🕐</Text>
                  <Text style={s.pastPillText}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={s.divider} />

          <View style={s.section}>
            <Text style={s.sectionTitle}>Most Searched &amp; Popular</Text>
            <View style={s.pillsRow}>
              {TRENDING.map(t => (
                <TouchableOpacity key={t} style={s.trendPill}
                  onPress={() => setQuery(t)}>
                  <Text style={{fontSize:12, color:COLORS.lav500}}>↗</Text>
                  <Text style={s.trendPillText}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      )}

      {/* ── Active search: filter chips + results ── */}
      {isSearching && (
        <>
          {/* Restaurants / Dishes toggle */}
          <View style={s.tabRow}>
            {['Stalls', 'Dishes'].map((tab, i) => (
              <TouchableOpacity key={tab} style={[s.tab, i === 0 && s.tabActive]}>
                <Text style={[s.tabText, i === 0 && s.tabTextActive]}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Filter chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.filtersRow}>
            {FILTERS.map((f, i) => (
              <TouchableOpacity key={i}
                style={[s.filterChip, activeFilter === i && s.filterChipActive]}
                onPress={() => setFilter(i)}>
                <Text style={[s.filterChipText, activeFilter === i && s.filterChipTextActive]}>
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {loading ? (
            <View style={s.centeredState}>
              <ActivityIndicator size="large" color={COLORS.lav500} />
            </View>
          ) : (
            <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}
              contentContainerStyle={{padding:SPACING.lg, gap:2}}>

              {results.length > 0 && (
                <Text style={s.resultLabel}>
                  {results.length} result{results.length !== 1 ? 's' : ''} for{' '}
                  <Text style={{color:COLORS.text, fontWeight:'700'}}>"{query}"</Text>
                </Text>
              )}

              {results.length === 0 ? (
                <View style={s.centeredState}>
                  <Text style={{fontSize:40}}>🔍</Text>
                  <Text style={s.stateText}>No stalls match "{query}"</Text>
                  <Text style={s.stateSub}>Try a different search</Text>
                </View>
              ) : (
                results.map((stall, i) => (
                  <TouchableOpacity key={stall.id} style={s.stallCard} activeOpacity={0.85}
                    onPress={() => navigation.navigate('StallMenu', {stall: stall._raw ?? stall})}>
                    {/* Thumbnail */}
                    <View style={[s.stallThumb, {backgroundColor: stall.gradient[0]}]}>
                      <Text style={{fontSize:34}}>{stall.emoji}</Text>
                      {stall.offer && (
                        <View style={s.offerBadge}>
                          <Text style={s.offerBadgeText}>{stall.offer}</Text>
                        </View>
                      )}
                    </View>
                    {/* Info */}
                    <View style={s.stallInfo}>
                      <View style={s.stallInfoTop}>
                        <Text style={s.stallName} numberOfLines={1}>{stall.name}</Text>
                        {stall.rating && <RatingBadge rating={stall.rating} />}
                      </View>
                      <Text style={s.stallCuisine} numberOfLines={1}>{stall.cuisine}</Text>
                      <View style={s.stallMetaRow}>
                        {stall.time && <Text style={s.stallMeta}>⏱ {stall.time}</Text>}
                        {stall.time && <Text style={s.dot}>·</Text>}
                        <Text style={s.stallMeta} numberOfLines={1}>📍 {stall.event}</Text>
                      </View>
                      {stall.offer && (
                        <View style={s.freeDelivery}>
                          <Text style={s.freeDeliveryText}>🏷️ {stall.offer}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={s.cardChevron}>›</Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:              {flex:1, backgroundColor:COLORS.white},
  topBar:            {flexDirection:'row', alignItems:'center', gap:10,
                      padding:12, backgroundColor:COLORS.white,
                      borderBottomWidth:1, borderBottomColor:COLORS.gray200},
  backBtn:           {width:38, height:38, borderRadius:19, backgroundColor:COLORS.lav50,
                      alignItems:'center', justifyContent:'center', flexShrink:0},
  backArrow:         {fontSize:16, color:COLORS.lav700},
  searchBox:         {flex:1, flexDirection:'row', alignItems:'center',
                      backgroundColor:COLORS.white, borderWidth:1.5,
                      borderColor:COLORS.gray200, borderRadius:RADIUS.md,
                      paddingHorizontal:14, paddingVertical:10, gap:10},
  input:             {flex:1, fontSize:FONT_SIZES.base, color:COLORS.text, padding:0},

  // Autocomplete
  suggestionsBox:    {backgroundColor:COLORS.white, borderBottomWidth:1,
                      borderBottomColor:COLORS.gray100},
  suggestionRow:     {flexDirection:'row', alignItems:'center', gap:12,
                      paddingHorizontal:SPACING.lg, paddingVertical:12,
                      borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  suggestionThumb:   {width:40, height:40, borderRadius:10, backgroundColor:COLORS.lav50,
                      alignItems:'center', justifyContent:'center'},
  suggestionText:    {fontSize:FONT_SIZES.base, color:COLORS.textMuted},
  suggestionBold:    {fontWeight:'800', color:COLORS.text},
  showAllRow:        {flexDirection:'row', alignItems:'center', gap:12,
                      paddingHorizontal:SPACING.lg, paddingVertical:12},
  showAllIcon:       {width:40, height:40, borderRadius:10, backgroundColor:COLORS.lav50,
                      alignItems:'center', justifyContent:'center'},
  showAllText:       {fontSize:FONT_SIZES.base, color:COLORS.textMuted},
  showAllQuery:      {color:COLORS.lav600, fontWeight:'700'},

  // Pre-search
  section:           {paddingHorizontal:SPACING.lg, paddingTop:SPACING.xl, paddingBottom:SPACING.md},
  sectionTitle:      {fontSize:FONT_SIZES.xl, fontWeight:'800', color:COLORS.text, marginBottom:14},
  pillsRow:          {flexDirection:'row', flexWrap:'wrap', gap:10},
  pastPill:          {flexDirection:'row', alignItems:'center', gap:6,
                      borderWidth:1, borderColor:COLORS.gray200, borderRadius:RADIUS.full,
                      paddingHorizontal:14, paddingVertical:8},
  pastPillText:      {fontSize:FONT_SIZES.sm, color:COLORS.textMuted},
  trendPill:         {flexDirection:'row', alignItems:'center', gap:6,
                      borderWidth:1, borderColor:COLORS.gray200, borderRadius:RADIUS.full,
                      paddingHorizontal:14, paddingVertical:8},
  trendPillText:     {fontSize:FONT_SIZES.sm, color:COLORS.textMuted},
  divider:           {height:8, backgroundColor:COLORS.gray50,
                      borderTopWidth:1, borderBottomWidth:1, borderColor:COLORS.gray100},

  // Search tabs
  tabRow:            {flexDirection:'row', backgroundColor:COLORS.white,
                      borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  tab:               {flex:1, alignItems:'center', paddingVertical:12,
                      borderBottomWidth:2, borderBottomColor:'transparent'},
  tabActive:         {borderBottomColor:COLORS.lav600},
  tabText:           {fontSize:FONT_SIZES.base, color:COLORS.textMuted, fontWeight:'600'},
  tabTextActive:     {color:COLORS.lav700},

  // Filter chips
  filtersRow:        {paddingHorizontal:SPACING.lg, paddingVertical:10, gap:8,
                      backgroundColor:COLORS.white,
                      borderBottomWidth:1, borderBottomColor:COLORS.gray100},
  filterChip:        {borderWidth:1, borderColor:COLORS.gray200, borderRadius:RADIUS.full,
                      paddingHorizontal:14, paddingVertical:7},
  filterChipActive:  {borderColor:COLORS.lav600, backgroundColor:COLORS.lav50},
  filterChipText:    {fontSize:FONT_SIZES.sm, color:COLORS.textMuted, fontWeight:'500'},
  filterChipTextActive:{color:COLORS.lav700, fontWeight:'700'},

  // Results
  resultLabel:       {fontSize:FONT_SIZES.sm, color:COLORS.textMuted,
                      marginBottom:10},
  stallCard:         {flexDirection:'row', backgroundColor:COLORS.white,
                      borderRadius:RADIUS.xl, overflow:'hidden', marginBottom:16,
                      ...SHADOWS.sm},
  stallThumb:        {width:110, alignItems:'center', justifyContent:'center',
                      position:'relative', minHeight:110},
  offerBadge:        {position:'absolute', bottom:0, left:0, right:0,
                      backgroundColor:'rgba(92,45,145,0.85)', paddingVertical:3,
                      paddingHorizontal:4},
  offerBadgeText:    {color:COLORS.white, fontSize:9, fontWeight:'700', textAlign:'center'},
  stallInfo:         {flex:1, padding:12, gap:3, justifyContent:'center'},
  stallInfoTop:      {flexDirection:'row', justifyContent:'space-between', alignItems:'center'},
  stallName:         {fontSize:FONT_SIZES.md, fontWeight:'700', color:COLORS.text, flex:1},
  stallCuisine:      {fontSize:FONT_SIZES.sm, color:COLORS.textMuted},
  stallMetaRow:      {flexDirection:'row', alignItems:'center', gap:4},
  dot:               {color:COLORS.gray300},
  stallMeta:         {fontSize:FONT_SIZES.sm, color:COLORS.textMuted},
  freeDelivery:      {flexDirection:'row', alignItems:'center', gap:4},
  freeDeliveryText:  {fontSize:FONT_SIZES.xs, color:COLORS.lav600, fontWeight:'600'},
  cardChevron:       {fontSize:18, color:COLORS.gray300, paddingRight:12,
                      alignSelf:'center'},

  scroll:            {flex:1},
  centeredState:     {flex:1, alignItems:'center', justifyContent:'center',
                      paddingTop:80, gap:10},
  stateText:         {fontSize:FONT_SIZES.lg, fontWeight:'600', color:COLORS.text},
  stateSub:          {fontSize:FONT_SIZES.base, color:COLORS.textMuted},
});

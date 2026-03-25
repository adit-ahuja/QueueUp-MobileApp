// StallListScreen.js
import React, {useState, useEffect, useCallback} from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {SearchBar, RatingBadge, Tag} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {stallsAPI} from '../../utils/api';

const STALL_GRADIENTS = [
  [COLORS.lav200, COLORS.lav400],
  ['#FEE2E2', '#FECACA'],
  ['#FEF3C7', '#FDE68A'],
  ['#DBEAFE', '#93C5FD'],
  ['#A7F3D0', '#34D399'],
];
const STALL_EMOJIS = ['🍜', '🍔', '🥞', '🥡', '🍛', '🍕', '🥗', '🌮'];

function normaliseStall(raw, i) {
  return {
    id:       String(raw._id ?? raw.id ?? i),
    name:     raw.name     ?? 'Unnamed Stall',
    cuisine:  raw.cuisine  ?? raw.category ?? 'Food',
    stall:    `#${raw.stall_number ?? raw.stallNumber ?? (i + 1)}`,
    rating:   raw.rating   != null ? String(raw.rating) : null,
    time:     raw.wait_time ?? raw.waitTime ?? '5-10 mins',
    emoji:    STALL_EMOJIS[i % STALL_EMOJIS.length],
    tags:     buildTags(raw, i),
    gradient: STALL_GRADIENTS[i % STALL_GRADIENTS.length],
    _raw:     raw,
  };
}

function buildTags(raw, i) {
  const tags = [];
  const time = raw.wait_time ?? raw.waitTime;
  if (time) tags.push(`⚡ ${time}`);
  if (raw.is_veg || raw.isVeg) tags.push('🌱 Pure Veg');
  return tags.length ? tags : [`⚡ ${5 + i * 2} mins`];
}

export default function StallListScreen({navigation, route}) {
  const event   = route?.params?.event ?? {id: 'e1', name: 'Pune Food Carnival', stalls: 0, venue: 'Baner Ground'};
  const eventId = event._id ?? event.id;

  const [stalls,  setStalls]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const loadStalls = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await stallsAPI.getByEvent(eventId);
      const raw = res.data?.stalls ?? res.data ?? [];
      setStalls(raw.map(normaliseStall));
    } catch (err) {
      setError(err.message ?? 'Failed to load stalls');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => { loadStalls(); }, [loadStalls]);

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={[COLORS.lav700, COLORS.lav600]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={{fontSize: 16, color: COLORS.white}}>←</Text>
          </TouchableOpacity>
          <View style={{flex: 1}}>
            <Text style={styles.eventName}>{event.name}</Text>
            <Text style={styles.eventMeta}>
              {loading ? 'Loading stalls…' : `${stalls.length} stalls`} · {event.venue} · Open till 10 PM
            </Text>
          </View>
        </View>
        <SearchBar placeholder="Search stalls or dishes..." style={{backgroundColor: 'rgba(255,255,255,0.9)', paddingVertical: 10}} />
      </LinearGradient>

      {loading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={COLORS.lav500} />
          <Text style={styles.stateText}>Loading stalls…</Text>
        </View>
      ) : error ? (
        <View style={styles.centeredState}>
          <Text style={{fontSize: 36}}>⚠️</Text>
          <Text style={styles.stateText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadStalls}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : stalls.length === 0 ? (
        <View style={styles.centeredState}>
          <Text style={{fontSize: 36}}>🏪</Text>
          <Text style={styles.stateText}>No stalls open yet</Text>
        </View>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={{padding: SPACING.lg, gap: 12}} showsVerticalScrollIndicator={false}>
          {stalls.map(stall => (
            <TouchableOpacity key={stall.id} style={styles.card} activeOpacity={0.88}
              onPress={() => navigation.navigate('StallMenu', {stall: stall._raw ?? stall})}>
              <LinearGradient colors={stall.gradient} style={styles.cardImg}>
                <Text style={{fontSize: 34}}>{stall.emoji}</Text>
              </LinearGradient>
              <View style={styles.cardInfo}>
                <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                  <Text style={styles.stallName}>{stall.name}</Text>
                  {stall.rating && <RatingBadge rating={stall.rating} />}
                </View>
                <Text style={styles.stallMeta}>{stall.cuisine} · Stall {stall.stall}</Text>
                <View style={{flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap'}}>
                  {stall.tags.map((t, i) => <Tag key={i} label={t} variant={i === 0 ? 'green' : 'default'} />)}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         {flex: 1, backgroundColor: COLORS.background},
  header:       {paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.xl},
  headerRow:    {flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14},
  backBtn:      {width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center'},
  eventName:    {fontSize: FONT_SIZES.lg + 1, fontWeight: '700', color: COLORS.white},
  eventMeta:    {fontSize: FONT_SIZES.sm, color: 'rgba(255,255,255,0.7)', marginTop: 2},
  scroll:       {flex: 1},
  centeredState:{flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10},
  stateText:    {fontSize: FONT_SIZES.base, color: COLORS.textMuted, textAlign: 'center', paddingHorizontal: SPACING.xl},
  retryBtn:     {backgroundColor: COLORS.lav600, borderRadius: RADIUS.md, paddingVertical: 10, paddingHorizontal: 24, marginTop: 6},
  retryText:    {color: COLORS.white, fontWeight: '700', fontSize: FONT_SIZES.base},
  card:         {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, flexDirection: 'row', overflow: 'hidden', height: 110, ...SHADOWS.sm},
  cardImg:      {width: 110, alignItems: 'center', justifyContent: 'center'},
  cardInfo:     {flex: 1, padding: 12},
  stallName:    {fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text},
  stallMeta:    {fontSize: FONT_SIZES.sm, color: COLORS.textMuted, marginTop: 3},
});

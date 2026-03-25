import React from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, TextInput,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';

// ── Primary Button
export function PrimaryButton({title, onPress, loading, style, textStyle}) {
  return (
    <TouchableOpacity onPress={onPress} disabled={loading} activeOpacity={0.85} style={style}>
      <LinearGradient
        colors={[COLORS.lav600, COLORS.lav500]}
        start={{x: 0, y: 0}} end={{x: 1, y: 1}}
        style={styles.btnPrimary}>
        {loading
          ? <ActivityIndicator color={COLORS.white} />
          : <Text style={[styles.btnPrimaryText, textStyle]}>{title}</Text>}
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ── Outline Button
export function OutlineButton({title, onPress, style}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}
      style={[styles.btnOutline, style]}>
      <Text style={styles.btnOutlineText}>{title}</Text>
    </TouchableOpacity>
  );
}

// ── Back Button
export function BackButton({onPress}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.backBtn}>
      <Text style={styles.backBtnText}>←</Text>
    </TouchableOpacity>
  );
}

// ── Screen Header
export function ScreenHeader({title, onBack, right, dark}) {
  return (
    <View style={[styles.header, dark && styles.headerDark]}>
      {onBack && <BackButton onPress={onBack} />}
      <Text style={[styles.headerTitle, dark && {color: COLORS.white}]}>{title}</Text>
      {right && <View>{right}</View>}
    </View>
  );
}

// ── Search Bar
export function SearchBar({placeholder, value, onChangeText, onPress, style}) {
  return (
    <TouchableOpacity activeOpacity={onPress ? 0.8 : 1} onPress={onPress}
      style={[styles.searchBar, style]}>
      <Text style={styles.searchIcon}>🔍</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || 'Search...'}
        placeholderTextColor={COLORS.gray400}
        editable={!onPress}
        style={styles.searchInput}
      />
      <Text style={{fontSize: 18, color: COLORS.lav500}}>🎙️</Text>
    </TouchableOpacity>
  );
}

// ── Chip
export function Chip({label, active, onPress}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}
      style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Tag / Badge
export function Tag({label, variant = 'default'}) {
  const tagStyles = {
    default: {bg: COLORS.lav50,      text: COLORS.lav700,     border: COLORS.lav200},
    green:   {bg: COLORS.greenLight, text: COLORS.greenDark,   border: '#A7F3D0'},
    orange:  {bg: COLORS.orangeLight,text: COLORS.orangeDark,  border: '#FDE68A'},
    red:     {bg: COLORS.redLight,   text: '#991B1B',          border: '#FECACA'},
  };
  const s = tagStyles[variant] || tagStyles.default;
  return (
    <View style={[styles.tag, {backgroundColor: s.bg, borderColor: s.border}]}>
      <Text style={[styles.tagText, {color: s.text}]}>{label}</Text>
    </View>
  );
}

// ── Rating Badge
export function RatingBadge({rating}) {
  return (
    <View style={styles.ratingBadge}>
      <Text style={styles.ratingText}>★ {rating}</Text>
    </View>
  );
}

// ── Veg / Non-veg Indicator
export function VegIndicator({isVeg}) {
  return (
    <View style={[styles.vegBox, {borderColor: isVeg ? COLORS.green : COLORS.red}]}>
      <View style={[styles.vegDot, {backgroundColor: isVeg ? COLORS.green : COLORS.red}]} />
    </View>
  );
}

// ── Quantity Selector
export function QtySelector({qty, onIncrease, onDecrease}) {
  return (
    <View style={styles.qtySel}>
      <TouchableOpacity onPress={onDecrease} style={styles.qtyBtn}>
        <Text style={styles.qtyBtnText}>−</Text>
      </TouchableOpacity>
      <View style={styles.qtyNum}>
        <Text style={styles.qtyNumText}>{qty}</Text>
      </View>
      <TouchableOpacity onPress={onIncrease} style={styles.qtyBtn}>
        <Text style={styles.qtyBtnText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Divider
export function Divider({height = 8}) {
  return <View style={{height, backgroundColor: COLORS.gray100}} />;
}

// ── Card wrapper
export function Card({children, style}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ── Trust Score Badge
export function TrustScore({score}) {
  return (
    <View style={styles.trustScore}>
      <Text style={styles.trustValue}>{score}</Text>
      <Text style={styles.trustLabel}>Trust Score</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  btnPrimary: {borderRadius: RADIUS.lg, paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xl, alignItems: 'center', justifyContent: 'center'},
  btnPrimaryText: {color: COLORS.white, fontSize: FONT_SIZES.lg, fontWeight: '600', letterSpacing: 0.2},
  btnOutline: {borderRadius: RADIUS.lg, paddingVertical: SPACING.md + 2, paddingHorizontal: SPACING.xl, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.lav300, backgroundColor: COLORS.white},
  btnOutlineText: {color: COLORS.lav600, fontSize: FONT_SIZES.lg, fontWeight: '600'},
  backBtn: {width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.lav50, alignItems: 'center', justifyContent: 'center'},
  backBtnText: {fontSize: 18, color: COLORS.lav700},
  header: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.gray200, gap: SPACING.md},
  headerDark: {backgroundColor: COLORS.lav700, borderBottomWidth: 0},
  headerTitle: {fontSize: FONT_SIZES.lg + 1, fontWeight: '600', color: COLORS.text, flex: 1},
  searchBar: {flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.gray200, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.sm},
  searchIcon: {fontSize: 18, color: COLORS.gray400},
  searchInput: {flex: 1, fontSize: FONT_SIZES.md, color: COLORS.text, padding: 0},
  chip: {backgroundColor: COLORS.lav50, borderWidth: 1.5, borderColor: COLORS.lav200, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5},
  chipActive: {backgroundColor: COLORS.lav600, borderColor: COLORS.lav600},
  chipText: {fontSize: FONT_SIZES.sm, fontWeight: '500', color: COLORS.lav700},
  chipTextActive: {color: COLORS.white},
  tag: {borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4},
  tagText: {fontSize: FONT_SIZES.xs + 1, fontWeight: '600'},
  ratingBadge: {flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.green, paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.sm},
  ratingText: {color: COLORS.white, fontSize: FONT_SIZES.sm, fontWeight: '700'},
  vegBox: {width: 12, height: 12, borderRadius: 3, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center'},
  vegDot: {width: 6, height: 6, borderRadius: 3},
  qtySel: {flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: COLORS.lav300, borderRadius: RADIUS.sm, overflow: 'hidden'},
  qtyBtn: {width: 30, height: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white},
  qtyBtnText: {fontSize: 18, fontWeight: '700', color: COLORS.lav600},
  qtyNum: {width: 30, height: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.lav50},
  qtyNumText: {fontSize: FONT_SIZES.base, fontWeight: '700', color: COLORS.lav700},
  card: {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOWS.sm},
  trustScore: {flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.greenLight, borderRadius: RADIUS.sm, paddingHorizontal: 12, paddingVertical: 6},
  trustValue: {fontSize: FONT_SIZES.lg, fontWeight: '800', color: COLORS.greenDark},
  trustLabel: {fontSize: FONT_SIZES.sm, fontWeight: '500', color: COLORS.greenDark},
});

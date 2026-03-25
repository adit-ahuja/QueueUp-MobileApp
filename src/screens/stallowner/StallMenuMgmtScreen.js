import React, {useState, useEffect, useCallback} from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, SafeAreaView, Modal, Switch, FlatList, ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useSelector} from 'react-redux';
import {selectUser} from '../../store/slices/authSlice';
import {ScreenHeader, PrimaryButton, OutlineButton, VegIndicator, Tag} from '../../components/common';
import {COLORS, FONT_SIZES, SPACING, RADIUS, SHADOWS} from '../../constants/theme';
import {stallsAPI} from '../../utils/api';

const EMPTY_ITEM = {name: '', price: '', category: 'Starters', isVeg: true, available: true, description: ''};
const ALL_LABEL  = 'All';

function normaliseItem(raw) {
  return {
    id:          String(raw._id ?? raw.id),
    name:        raw.name          ?? '',
    price:       Number(raw.price  ?? 0),
    category:    raw.category      ?? 'Other',
    isVeg:       raw.is_veg        ?? raw.isVeg        ?? false,
    available:   raw.available     ?? raw.is_available ?? true,
    description: raw.description   ?? raw.desc         ?? '',
    _raw:        raw,
  };
}

export default function StallMenuMgmtScreen() {
  const user    = useSelector(selectUser);
  const stallId = user?.stall_id ?? user?.stallId ?? user?.id;

  const [items,          setItems]          = useState([]);
  const [categories,     setCategories]     = useState([ALL_LABEL]);
  const [activeCategory, setCategory]       = useState(ALL_LABEL);
  const [modalVisible,   setModal]          = useState(false);
  const [editItem,       setEditItem]       = useState(null);
  const [form,           setForm]           = useState(EMPTY_ITEM);
  const [deleteConfirm,  setDeleteConfirm]  = useState(null);
  const [loading,        setLoading]        = useState(true);
  const [saving,         setSaving]         = useState(false);
  const [error,          setError]          = useState(null);

  // ── Load menu on mount ────────────────────────────────────────────────────
  const loadMenu = useCallback(async () => {
    if (!stallId) return;
    try {
      setLoading(true);
      setError(null);
      const res  = await stallsAPI.getMenu(stallId, {include_unavailable: true});
      const raw  = res.data?.menu ?? res.data?.items ?? res.data ?? [];
      const norm = raw.map(normaliseItem);
      setItems(norm);

      const cats = [ALL_LABEL, ...new Set(norm.map(i => i.category).filter(Boolean))];
      setCategories(cats);
    } catch (err) {
      setError(err.message ?? 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  }, [stallId]);

  useEffect(() => { loadMenu(); }, [loadMenu]);

  // ── Filtering ─────────────────────────────────────────────────────────────
  const filtered = activeCategory === ALL_LABEL
    ? items
    : items.filter(i => i.category === activeCategory);

  // ── Modal helpers ─────────────────────────────────────────────────────────
  const openAdd  = () => { setEditItem(null); setForm(EMPTY_ITEM); setModal(true); };
  const openEdit = (item) => { setEditItem(item); setForm({...item, price: String(item.price)}); setModal(true); };

  // ── Save (add or edit) ────────────────────────────────────────────────────
  const saveItem = async () => {
    if (!form.name.trim() || !form.price) return;
    const payload = {
      name:        form.name.trim(),
      price:       parseInt(form.price, 10),
      category:    form.category,
      is_veg:      form.isVeg,
      available:   form.available,
      description: form.description.trim(),
    };

    setSaving(true);
    try {
      if (editItem) {
        // PATCH /api/stalls/:id/menu/:itemId
        await stallsAPI.updateMenuItem(stallId, editItem.id, payload);
        setItems(prev => prev.map(i =>
          i.id === editItem.id ? normaliseItem({...payload, _id: editItem.id}) : i
        ));
      } else {
        // POST /api/stalls/:id/menu
        const res    = await stallsAPI.addMenuItem(stallId, payload);
        const created = normaliseItem(res.data?.item ?? res.data ?? {...payload, _id: Date.now().toString()});
        setItems(prev => [created, ...prev]);

        // Add category to chips if it's new
        if (!categories.includes(payload.category)) {
          setCategories(prev => [...prev, payload.category]);
        }
      }
      setModal(false);
    } catch (err) {
      // Show error inside modal without closing it
      alert(err.message ?? 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  // ── Toggle availability ───────────────────────────────────────────────────
  const toggleAvailable = async (item) => {
    const next = !item.available;
    // Optimistic update
    setItems(prev => prev.map(i => i.id === item.id ? {...i, available: next} : i));
    try {
      await stallsAPI.updateMenuItem(stallId, item.id, {available: next});
    } catch {
      // Rollback
      setItems(prev => prev.map(i => i.id === item.id ? {...i, available: item.available} : i));
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const deleteItem = async (id) => {
    setItems(prev => prev.filter(i => i.id !== id)); // optimistic
    setDeleteConfirm(null);
    try {
      await stallsAPI.deleteMenuItem(stallId, id);
    } catch {
      // Re-fetch to restore state if delete failed
      loadMenu();
    }
  };

  const availableCount   = items.filter(i => i.available).length;
  const unavailableCount = items.length - availableCount;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={[COLORS.lav700, COLORS.lav600]} style={styles.header}>
        <Text style={styles.headerTitle}>Menu Management</Text>
        <View style={styles.headerStats}>
          <View style={styles.statPill}>
            <Text style={styles.statNum}>{availableCount}</Text>
            <Text style={styles.statLbl}>Available</Text>
          </View>
          <View style={[styles.statPill, {backgroundColor: 'rgba(255,255,255,0.1)'}]}>
            <Text style={styles.statNum}>{unavailableCount}</Text>
            <Text style={styles.statLbl}>Unavailable</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsRow}
        contentContainerStyle={{paddingHorizontal: SPACING.xl, gap: SPACING.sm}}>
        {categories.map(cat => (
          <TouchableOpacity key={cat} onPress={() => setCategory(cat)}
            style={[styles.tab, activeCategory === cat && styles.tabActive]}>
            <Text style={[styles.tabText, activeCategory === cat && styles.tabTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={COLORS.lav500} />
          <Text style={styles.stateText}>Loading menu…</Text>
        </View>
      ) : error ? (
        <View style={styles.centeredState}>
          <Text style={{fontSize: 36}}>⚠️</Text>
          <Text style={styles.stateText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadMenu}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={i => i.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={{fontSize: 40}}>🍽️</Text>
              <Text style={styles.emptyText}>No items in this category</Text>
            </View>
          }
          renderItem={({item}) => (
            <View style={[styles.itemCard, !item.available && styles.itemCardDim]}>
              <View style={styles.itemTop}>
                <VegIndicator isVeg={item.isVeg} />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemDesc} numberOfLines={1}>{item.description}</Text>
                </View>
                <Text style={styles.itemPrice}>₹{item.price}</Text>
              </View>
              <View style={styles.itemBottom}>
                <Tag label={item.category} variant="default" />
                <View style={styles.itemActions}>
                  <Text style={styles.availLabel}>{item.available ? 'Available' : 'Off'}</Text>
                  <Switch
                    value={item.available}
                    onValueChange={() => toggleAvailable(item)}
                    trackColor={{false: COLORS.gray300, true: COLORS.lav300}}
                    thumbColor={item.available ? COLORS.lav600 : COLORS.gray400}
                  />
                  <TouchableOpacity onPress={() => openEdit(item)} style={styles.editBtn}>
                    <Text style={styles.editBtnText}>✏️</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setDeleteConfirm(item.id)} style={styles.delBtn}>
                    <Text style={styles.delBtnText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={openAdd} activeOpacity={0.85}>
        <LinearGradient colors={[COLORS.lav600, COLORS.lav500]} style={styles.fabGrad}>
          <Text style={styles.fabText}>+ Add Item</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Add / Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>{editItem ? 'Edit Item' : 'Add New Item'}</Text>
            <Text style={styles.fieldLabel}>Item Name</Text>
            <TextInput style={styles.input} value={form.name}
              onChangeText={v => setForm(f => ({...f, name: v}))}
              placeholder="e.g. Paneer Tikka" placeholderTextColor={COLORS.gray400} />
            <Text style={styles.fieldLabel}>Price (₹)</Text>
            <TextInput style={styles.input} value={form.price}
              onChangeText={v => setForm(f => ({...f, price: v}))}
              keyboardType="numeric" placeholder="e.g. 150" placeholderTextColor={COLORS.gray400} />
            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput style={[styles.input, {height: 72, textAlignVertical: 'top'}]}
              value={form.description}
              onChangeText={v => setForm(f => ({...f, description: v}))}
              multiline placeholder="Short description..." placeholderTextColor={COLORS.gray400} />
            <Text style={styles.fieldLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: SPACING.lg}}>
              <View style={{flexDirection: 'row', gap: SPACING.sm}}>
                {['Starters', 'Mains', 'Desserts', 'Beverages', 'Sides'].map(cat => (
                  <TouchableOpacity key={cat} onPress={() => setForm(f => ({...f, category: cat}))}
                    style={[styles.catChip, form.category === cat && styles.catChipActive]}>
                    <Text style={[styles.catChipText, form.category === cat && {color: COLORS.white}]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <View style={styles.vegRow}>
              <Text style={styles.fieldLabel}>Veg / Non-Veg</Text>
              <View style={styles.vegToggle}>
                <TouchableOpacity onPress={() => setForm(f => ({...f, isVeg: true}))}
                  style={[styles.vegBtn, form.isVeg && {backgroundColor: COLORS.greenLight, borderColor: COLORS.green}]}>
                  <Text style={{color: form.isVeg ? COLORS.greenDark : COLORS.gray500, fontWeight: '600', fontSize: 13}}>🟢 Veg</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setForm(f => ({...f, isVeg: false}))}
                  style={[styles.vegBtn, !form.isVeg && {backgroundColor: COLORS.redLight, borderColor: COLORS.red}]}>
                  <Text style={{color: !form.isVeg ? COLORS.red : COLORS.gray500, fontWeight: '600', fontSize: 13}}>🔴 Non-Veg</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.modalBtns}>
              <OutlineButton title="Cancel" onPress={() => setModal(false)} style={{flex: 1}} disabled={saving} />
              <PrimaryButton
                title={saving ? 'Saving…' : editItem ? 'Save Changes' : 'Add Item'}
                onPress={saveItem}
                style={{flex: 1}}
                disabled={saving}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirm */}
      <Modal visible={!!deleteConfirm} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, {alignItems: 'center'}]}>
            <Text style={{fontSize: 40, marginBottom: SPACING.md}}>🗑️</Text>
            <Text style={styles.modalTitle}>Delete Item?</Text>
            <Text style={{color: COLORS.textMuted, textAlign: 'center', marginBottom: SPACING.xl}}>
              This item will be permanently removed from your menu.
            </Text>
            <View style={styles.modalBtns}>
              <OutlineButton title="Cancel" onPress={() => setDeleteConfirm(null)} style={{flex: 1}} />
              <TouchableOpacity style={[styles.delConfirmBtn, {flex: 1}]} onPress={() => deleteItem(deleteConfirm)}>
                <Text style={styles.delConfirmText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          {flex: 1, backgroundColor: COLORS.background},
  header:        {paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.xl},
  headerTitle:   {fontSize: FONT_SIZES.h3, fontWeight: '800', color: COLORS.white, marginBottom: SPACING.lg},
  headerStats:   {flexDirection: 'row', gap: SPACING.md},
  statPill:      {backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, alignItems: 'center'},
  statNum:       {fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.white},
  statLbl:       {fontSize: FONT_SIZES.xs, color: 'rgba(255,255,255,0.7)', fontWeight: '500'},
  tabsRow:       {maxHeight: 56, paddingVertical: SPACING.sm},
  tab:           {borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: 8, backgroundColor: COLORS.lav50, borderWidth: 1.5, borderColor: COLORS.lav200},
  tabActive:     {backgroundColor: COLORS.lav600, borderColor: COLORS.lav600},
  tabText:       {fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.lav700},
  tabTextActive: {color: COLORS.white},
  list:          {padding: SPACING.xl, gap: SPACING.md, paddingBottom: 120},
  centeredState: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10},
  stateText:     {fontSize: FONT_SIZES.base, color: COLORS.textMuted, textAlign: 'center', paddingHorizontal: SPACING.xl},
  retryBtn:      {backgroundColor: COLORS.lav600, borderRadius: RADIUS.md, paddingVertical: 10, paddingHorizontal: 24, marginTop: 6},
  retryText:     {color: COLORS.white, fontWeight: '700', fontSize: FONT_SIZES.base},
  empty:         {alignItems: 'center', gap: SPACING.md, paddingTop: 60},
  emptyText:     {fontSize: FONT_SIZES.base, color: COLORS.textMuted},
  itemCard:      {backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, ...SHADOWS.sm},
  itemCardDim:   {opacity: 0.55},
  itemTop:       {flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, marginBottom: SPACING.md},
  itemInfo:      {flex: 1},
  itemName:      {fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.text, marginBottom: 2},
  itemDesc:      {fontSize: FONT_SIZES.sm, color: COLORS.textMuted},
  itemPrice:     {fontSize: FONT_SIZES.lg, fontWeight: '800', color: COLORS.lav700},
  itemBottom:    {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  itemActions:   {flexDirection: 'row', alignItems: 'center', gap: SPACING.sm},
  availLabel:    {fontSize: FONT_SIZES.xs, color: COLORS.textMuted, fontWeight: '500'},
  editBtn:       {width: 32, height: 32, borderRadius: RADIUS.sm, backgroundColor: COLORS.lav50, alignItems: 'center', justifyContent: 'center'},
  editBtnText:   {fontSize: 15},
  delBtn:        {width: 32, height: 32, borderRadius: RADIUS.sm, backgroundColor: COLORS.redLight, alignItems: 'center', justifyContent: 'center'},
  delBtnText:    {fontSize: 15},
  fab:           {position: 'absolute', bottom: 24, right: 24, borderRadius: RADIUS.full, overflow: 'hidden', ...SHADOWS.lg},
  fabGrad:       {paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md},
  fabText:       {color: COLORS.white, fontWeight: '700', fontSize: FONT_SIZES.base},
  modalOverlay:  {flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end'},
  modalBox:      {backgroundColor: COLORS.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: SPACING.xl, paddingBottom: 40},
  modalTitle:    {fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.xl},
  fieldLabel:    {fontSize: FONT_SIZES.xs, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: SPACING.sm},
  input:         {borderWidth: 1.5, borderColor: COLORS.gray200, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: FONT_SIZES.base, color: COLORS.text, marginBottom: SPACING.lg},
  catChip:       {borderRadius: RADIUS.full, paddingHorizontal: SPACING.lg, paddingVertical: 8, backgroundColor: COLORS.lav50, borderWidth: 1.5, borderColor: COLORS.lav200},
  catChipActive: {backgroundColor: COLORS.lav600, borderColor: COLORS.lav600},
  catChipText:   {fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.lav700},
  vegRow:        {marginBottom: SPACING.xl},
  vegToggle:     {flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.sm},
  vegBtn:        {flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.gray200, alignItems: 'center'},
  modalBtns:     {flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.sm},
  delConfirmBtn: {backgroundColor: COLORS.red, borderRadius: RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', justifyContent: 'center'},
  delConfirmText:{color: COLORS.white, fontWeight: '700', fontSize: FONT_SIZES.base},
});

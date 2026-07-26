import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { VerifiedBadge } from '@/components/VerifiedBadge';
import type { Contact, UserType } from '@/types';
import { generateId } from '@/utils/id';
import { getInitials } from '@/utils/gold';

export default function NewChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { contacts, addContact, createChat } = useApp();

  const [mode, setMode] = useState<'list' | 'add'>('list');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [contactType, setContactType] = useState<UserType>('businessman');
  const [search, setSearch] = useState('');

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search),
  );

  async function handleStart(contact: Contact) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const chat = await createChat(contact);
    router.replace(`/chat/${chat.id}`);
  }

  async function handleAdd() {
    if (!name.trim() || !phone.trim()) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const contact = await addContact({
      name: name.trim(),
      phone: phone.trim(),
      type: contactType,
      isVerified: contactType === 'gold_trader',
    });
    await handleStart(contact);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.header }]}>
        <Pressable onPress={() => (mode === 'add' ? setMode('list') : router.back())} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.headerText} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>
          {mode === 'add' ? 'إضافة جهة اتصال' : 'محادثة جديدة'}
        </Text>
        {mode === 'list' && (
          <Pressable onPress={() => setMode('add')} hitSlop={8}>
            <MaterialIcons name="person-add" size={22} color={colors.accent} />
          </Pressable>
        )}
        {mode === 'add' && <View style={{ width: 22 }} />}
      </View>

      {mode === 'list' ? (
        <>
          {/* Search */}
          <View style={[styles.searchContainer, { backgroundColor: colors.header }]}>
            <View style={[styles.searchBar, { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
              <MaterialIcons name="search" size={18} color="rgba(255,255,255,0.5)" />
              <TextInput
                style={styles.searchInput}
                placeholder="ابحث في جهات الاتصال"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={search}
                onChangeText={setSearch}
                textAlign="right"
              />
            </View>
          </View>

          <FlatList
            data={filtered}
            keyExtractor={(c) => c.id}
            renderItem={({ item }) => (
              <Pressable
                style={({ pressed }) => [
                  styles.contactRow,
                  { backgroundColor: pressed ? colors.secondary : colors.card },
                ]}
                onPress={() => handleStart(item)}
              >
                <MaterialIcons name="chevron-left" size={20} color={colors.mutedForeground} />
                <View style={styles.contactInfo}>
                  <View style={styles.contactNameRow}>
                    <Text style={[styles.contactName, { color: colors.foreground }]}>{item.name}</Text>
                    {item.isVerified && <VerifiedBadge size={14} />}
                  </View>
                  <Text style={[styles.contactPhone, { color: colors.mutedForeground }]}>{item.phone}</Text>
                </View>
                <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
                </View>
              </Pressable>
            )}
            ItemSeparatorComponent={() => <View style={[styles.sep, { backgroundColor: colors.border }]} />}
            ListEmptyComponent={
              <View style={styles.empty}>
                <MaterialIcons name="people-outline" size={52} color={colors.mutedForeground} />
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>لا توجد جهات اتصال</Text>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  أضف جهة اتصال جديدة بالضغط على أيقونة الشخص أعلاه
                </Text>
              </View>
            }
            contentContainerStyle={filtered.length === 0 && styles.emptyFlex}
          />
        </>
      ) : (
        <ScrollView contentContainerStyle={styles.addForm} keyboardShouldPersistTaps="handled">
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>الاسم</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
              placeholder="اسم جهة الاتصال"
              placeholderTextColor={colors.mutedForeground}
              value={name}
              onChangeText={setName}
              textAlign="right"
              autoFocus
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>رقم الهاتف</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
              placeholder="رقم الهاتف"
              placeholderTextColor={colors.mutedForeground}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              textAlign="right"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>النوع</Text>
            <View style={styles.typeRow}>
              {(['businessman', 'gold_trader', 'gold_buyer'] as UserType[]).map((t) => (
                <Pressable
                  key={t}
                  style={[
                    styles.typeBtn,
                    {
                      backgroundColor: contactType === t ? colors.accent : colors.secondary,
                      borderColor: contactType === t ? colors.accent : colors.border,
                      flex: 1,
                    },
                  ]}
                  onPress={() => setContactType(t)}
                >
                  <Text style={[styles.typeBtnText, { color: contactType === t ? '#fff' : colors.foreground }]}>
                    {t === 'gold_trader' ? 'تاجر ذهب' : t === 'gold_buyer' ? 'مشتري ذهب' : 'رجل أعمال'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.addBtn,
              {
                backgroundColor: name.trim() && phone.trim() ? colors.accent : colors.muted,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
            onPress={handleAdd}
            disabled={!name.trim() || !phone.trim()}
          >
            <MaterialIcons name="chat" size={20} color="#fff" />
            <Text style={styles.addBtnText}>إضافة وبدء المحادثة</Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  headerTitle: { fontSize: 17, fontFamily: 'Inter_700Bold' },
  searchContainer: { paddingHorizontal: 14, paddingBottom: 12 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
  },
  searchInput: { flex: 1, color: '#fff', fontSize: 14, fontFamily: 'Inter_400Regular' },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  contactInfo: { flex: 1, gap: 2, alignItems: 'flex-end' },
  contactNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  contactName: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  contactPhone: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  sep: { height: StyleSheet.hairlineWidth, marginLeft: 76 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  emptyFlex: { flex: 1 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  emptyText: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 22 },
  addForm: { padding: 20, gap: 16 },
  inputGroup: { gap: 8 },
  inputLabel: { fontSize: 13, fontFamily: 'Inter_500Medium', textAlign: 'right' },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
  },
  typeBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  addBtn: {
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  addBtnText: { color: '#fff', fontSize: 16, fontFamily: 'Inter_700Bold' },
});

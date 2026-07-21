import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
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
import type { GoldKarat } from '@/types';
import { formatCurrency, getInitials, KARAT_LABELS } from '@/utils/gold';

const KARATS: GoldKarat[] = ['18k', '21k', '24k'];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, goldPrices, updateGoldPrices, logout, transactions } = useApp();
  const [editingPrices, setEditingPrices] = useState(false);
  const [prices, setPrices] = useState({
    '18k': String(goldPrices['18k']),
    '21k': String(goldPrices['21k']),
    '24k': String(goldPrices['24k']),
  });

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const myTxCount = transactions.filter((t) => t.status === 'purchased').length;

  async function savePrices() {
    await updateGoldPrices({
      '18k': parseFloat(prices['18k']) || goldPrices['18k'],
      '21k': parseFloat(prices['21k']) || goldPrices['21k'],
      '24k': parseFloat(prices['24k']) || goldPrices['24k'],
    });
    setEditingPrices(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function handleLogout() {
    Alert.alert('تسجيل الخروج', 'هل تريد إعادة ضبط التطبيق؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'تأكيد',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/onboarding');
        },
      },
    ]);
  }

  if (!user) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.header }]}>
        <View style={{ width: 22 }} />
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>الملف الشخصي</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 16 }]}>
        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
          </View>
          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={[styles.userName, { color: colors.foreground }]}>{user.name}</Text>
              {user.isVerified && <VerifiedBadge size={18} showLabel />}
            </View>
            <Text style={[styles.userPhone, { color: colors.mutedForeground }]}>{user.phone}</Text>
            <Text style={[styles.userType, { color: colors.primary }]}>
              {user.type === 'trader' ? 'تاجر ذهب' : 'عميل'}
            </Text>
          </View>

          {/* Stats */}
          <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
            <Stat label="معاملة" value={myTxCount} colors={colors} />
          </View>
        </View>

        {/* Gold Prices */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <Pressable
              onPress={() => {
                if (editingPrices) {
                  savePrices();
                } else {
                  setEditingPrices(true);
                }
              }}
            >
              <Text style={[styles.sectionAction, { color: colors.accent }]}>
                {editingPrices ? 'حفظ' : 'تعديل'}
              </Text>
            </Pressable>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              أسعار الذهب الحالية
            </Text>
          </View>

          {KARATS.map((k) => (
            <View key={k} style={[styles.priceRow, { borderTopColor: colors.border }]}>
              <View style={styles.priceRight}>
                {editingPrices ? (
                  <TextInput
                    style={[styles.priceInput, { borderColor: colors.accent, color: colors.foreground }]}
                    value={prices[k]}
                    onChangeText={(v) => setPrices((p) => ({ ...p, [k]: v }))}
                    keyboardType="decimal-pad"
                    textAlign="right"
                  />
                ) : (
                  <Text style={[styles.priceValue, { color: colors.accent }]}>
                    {formatCurrency(goldPrices[k])}
                  </Text>
                )}
                <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>/ جرام</Text>
              </View>
              <Text style={[styles.karatLabel, { color: colors.foreground }]}>
                {KARAT_LABELS[k]}
              </Text>
            </View>
          ))}
        </View>

        {/* Logout */}
        <Pressable
          style={({ pressed }) => [
            styles.logoutBtn,
            { backgroundColor: colors.destructive + (pressed ? 'dd' : 'ff') },
          ]}
          onPress={handleLogout}
        >
          <MaterialIcons name="logout" size={18} color="#fff" />
          <Text style={styles.logoutText}>إعادة ضبط التطبيق</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function Stat({
  label,
  value,
  colors,
}: {
  label: string;
  value: number;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color: colors.accent }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 14,
  },
  headerTitle: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  headerText: { color: '#fff' },
  scroll: { gap: 16, padding: 16 },
  profileCard: {
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
  },
  profileInfo: { alignItems: 'center', gap: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  userName: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  userPhone: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  userType: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  statsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 4,
  },
  stat: { alignItems: 'center', gap: 2 },
  statValue: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  statLabel: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  section: { borderRadius: 20, overflow: 'hidden' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  sectionTitle: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  sectionAction: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  priceRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  karatLabel: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  priceValue: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  priceLabel: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  priceInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    minWidth: 80,
  },
  logoutBtn: {
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  logoutText: { color: '#fff', fontSize: 15, fontFamily: 'Inter_600SemiBold' },
});

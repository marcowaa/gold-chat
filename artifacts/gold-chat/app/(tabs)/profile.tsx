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

function avatarColor(name: string): string {
  const p = ['#B5860D', '#7B5E2A', '#8B4513', '#A0522D', '#6B4226', '#9B7B3C', '#8B6914'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h + name.charCodeAt(i)) % p.length;
  return p[h];
}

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

  const isTrader = user?.type === 'trader';

  const myTxCount = transactions.filter((t) => t.status === 'purchased').length;
  const totalSales = transactions
    .filter((t) => t.status === 'purchased')
    .reduce((s, t) => s + t.totalPrice, 0);
  const totalProfit = transactions
    .filter((t) => t.status === 'purchased' && t.profit != null)
    .reduce((s, t) => s + (t.profit ?? 0), 0);

  async function savePrices() {
    const p18 = parseFloat(prices['18k']);
    const p21 = parseFloat(prices['21k']);
    const p24 = parseFloat(prices['24k']);
    if (!p18 || !p21 || !p24) {
      Alert.alert('خطأ', 'يرجى إدخال أسعار صحيحة لجميع العيارات.');
      return;
    }
    await updateGoldPrices({ '18k': p18, '21k': p21, '24k': p24 });
    setEditingPrices(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function handleReset() {
    Alert.alert(
      '⚠️ إعادة ضبط التطبيق',
      'سيتم حذف جميع بياناتك المحلية (المحادثات، المعاملات، جهات الاتصال) بشكل نهائي ولا يمكن التراجع عن ذلك.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف كل البيانات',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/onboarding');
          },
        },
      ],
    );
  }

  if (!user) return null;

  const bgColor = avatarColor(user.name);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.header }]}>
        <View style={{ width: 22 }} />
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>الملف الشخصي</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Profile card ──────────────────────────────────────────────── */}
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          <View style={[styles.avatar, { backgroundColor: bgColor }]}>
            <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
          </View>
          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={[styles.userName, { color: colors.foreground }]}>{user.name}</Text>
              {user.isVerified && <VerifiedBadge size={18} showLabel />}
            </View>
            <Text style={[styles.userPhone, { color: colors.mutedForeground }]}>{user.phone}</Text>
            <View style={[styles.typeBadge, { backgroundColor: isTrader ? colors.accent + '22' : colors.secondary }]}>
              <Text style={[styles.userType, { color: isTrader ? colors.accent : colors.foreground }]}>
                {isTrader ? '🏪 تاجر ذهب' : '👤 عميل'}
              </Text>
            </View>
          </View>

          {/* Stats */}
          <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
            <Stat label="معاملة" value={myTxCount} colors={colors} />
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <Stat label="إجمالي المبيعات" value={formatCurrency(totalSales)} isText colors={colors} />
            {isTrader && (
              <>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <Stat label="الأرباح (خاص)" value={formatCurrency(totalProfit)} isText isProfit colors={colors} />
              </>
            )}
          </View>
        </View>

        {/* ── Gold prices — TRADER ONLY ─────────────────────────────────── */}
        {isTrader && (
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
                  <Text style={[styles.priceUnit, { color: colors.mutedForeground }]}>/ جرام</Text>
                </View>
                <Text style={[styles.karatLabel, { color: colors.foreground }]}>
                  {KARAT_LABELS[k]}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Customers: show reference prices (read-only) ──────────────── */}
        {!isTrader && (
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <View style={styles.sectionHeader}>
              <View />
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                أسعار الذهب المرجعية
              </Text>
            </View>
            {KARATS.map((k) => (
              <View key={k} style={[styles.priceRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.priceValue, { color: colors.accent }]}>
                  {formatCurrency(goldPrices[k])}
                </Text>
                <Text style={[styles.karatLabel, { color: colors.foreground }]}>
                  {KARAT_LABELS[k]}
                </Text>
              </View>
            ))}
            <View style={[styles.readOnlyNote, { borderTopColor: colors.border }]}>
              <MaterialIcons name="info-outline" size={13} color={colors.mutedForeground} />
              <Text style={[styles.readOnlyText, { color: colors.mutedForeground }]}>
                الأسعار يحددها التاجر ويمكنك مراجعتها معه
              </Text>
            </View>
          </View>
        )}

        {/* ── About section ─────────────────────────────────────────────── */}
        <View style={[styles.aboutBox, { backgroundColor: colors.card }]}>
          <MaterialIcons name="lock" size={16} color={colors.accent} />
          <Text style={[styles.aboutText, { color: colors.mutedForeground }]}>
            جميع معاملاتك محفوظة دائماً ولا يمكن حذفها — توثيق دائم وآمن
          </Text>
        </View>

        {/* ── Reset (destructive) ───────────────────────────────────────── */}
        <Pressable
          style={({ pressed }) => [
            styles.resetBtn,
            { opacity: pressed ? 0.8 : 1, borderColor: colors.destructive },
          ]}
          onPress={handleReset}
        >
          <MaterialIcons name="delete-forever" size={18} color={colors.destructive} />
          <Text style={[styles.resetBtnText, { color: colors.destructive }]}>
            إعادة ضبط التطبيق
          </Text>
        </Pressable>

        <Text style={[styles.resetWarning, { color: colors.mutedForeground }]}>
          تحذير: هذا الإجراء يحذف كل البيانات المحلية بشكل نهائي
        </Text>
      </ScrollView>
    </View>
  );
}

function Stat({
  label,
  value,
  colors,
  isText = false,
  isProfit = false,
}: {
  label: string;
  value: number | string;
  colors: ReturnType<typeof useColors>;
  isText?: boolean;
  isProfit?: boolean;
}) {
  return (
    <View style={styles.stat}>
      <Text
        style={[
          styles.statValue,
          {
            color: isProfit ? '#22C55E' : colors.accent,
            fontSize: isText ? 13 : 22,
          },
        ]}
      >
        {value}
      </Text>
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
  scroll: { gap: 14, padding: 16 },
  profileCard: {
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 30, fontFamily: 'Inter_700Bold' },
  profileInfo: { alignItems: 'center', gap: 6 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  userName: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  userPhone: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  typeBadge: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  userType: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  statsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 4,
  },
  stat: { alignItems: 'center', gap: 3, flex: 1 },
  statValue: { fontFamily: 'Inter_700Bold' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  statDivider: { width: 1, height: '80%', alignSelf: 'center' },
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
    paddingVertical: 13,
    borderTopWidth: 1,
  },
  priceRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  karatLabel: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  priceValue: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  priceUnit: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  priceInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    minWidth: 90,
  },
  readOnlyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    justifyContent: 'flex-end',
  },
  readOnlyText: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  aboutBox: {
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  aboutText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    flex: 1,
    textAlign: 'right',
    lineHeight: 20,
  },
  resetBtn: {
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
  },
  resetBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  resetWarning: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: -8,
  },
});

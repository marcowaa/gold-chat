import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import {
  formatCurrency,
  formatDate,
  formatWeight,
  getStatusColor,
  getStatusLabel,
  KARAT_LABELS,
} from '@/utils/gold';

export default function TransactionDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, getTransactionById, updateTransactionStatus, sendMessage } = useApp();

  const tx = getTransactionById(id);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;
  const isTrader = user?.type === 'trader';

  if (!tx) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>المعاملة غير موجودة</Text>
      </View>
    );
  }

  const statusColor = getStatusColor(tx.status);

  async function handleReturn() {
    Alert.alert(
      'إرجاع المشغولة',
      'سيتم تسجيل الإرجاع في السجل ويبقى السجل الأصلي محفوظاً دائماً.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تأكيد الإرجاع',
          style: 'destructive',
          onPress: async () => {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await updateTransactionStatus(id, 'returned');
            await sendMessage(
              tx.chatId,
              user!.id,
              user!.name,
              'system',
              `تم تسجيل إرجاع: ${tx.goldType} ${KARAT_LABELS[tx.goldKarat]} — ${formatWeight(tx.weight)}`,
            );
            router.back();
          },
        },
      ],
    );
  }

  async function handleResell() {
    Alert.alert(
      'تسجيل إعادة البيع',
      'سيُضاف سجل جديد بإعادة البيع والسجل الأصلي يبقى محفوظاً.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تأكيد',
          onPress: async () => {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await updateTransactionStatus(id, 'resold');
            await sendMessage(
              tx.chatId,
              user!.id,
              user!.name,
              'system',
              `تم تسجيل إعادة بيع: ${tx.goldType} ${KARAT_LABELS[tx.goldKarat]} — ${formatWeight(tx.weight)}`,
            );
            router.back();
          },
        },
      ],
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* ── Header ─────────────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.header }]}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <MaterialIcons name="arrow-back" size={24} color={colors.headerText} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>تفاصيل المعاملة</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '33' }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>
            {getStatusLabel(tx.status)}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Photo ──────────────────────────────────────────────── */}
        {tx.photoUri && (
          <Image source={{ uri: tx.photoUri }} style={styles.photo} contentFit="cover" />
        )}

        {/* ── Main info card ─────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="local-atm" size={22} color={colors.accent} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              {tx.goldType} · {KARAT_LABELS[tx.goldKarat]}
            </Text>
          </View>

          <Row label="الوزن" value={formatWeight(tx.weight)} colors={colors} />
          <Row label="سعر الجرام" value={formatCurrency(tx.pricePerGram)} colors={colors} />
          <Row label="قيمة الذهب" value={formatCurrency(tx.totalGoldPrice)} colors={colors} />
          {tx.manufacturingCostPerGram > 0 && (
            <Row label="المصنعية الإجمالية" value={formatCurrency(tx.totalManufacturing)} colors={colors} />
          )}

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>الإجمالي</Text>
            <Text style={[styles.totalAmount, { color: colors.accent }]}>
              {formatCurrency(tx.totalPrice)}
            </Text>
          </View>
        </View>

        {/* ── Profit card — TRADER ONLY, never visible to customers ── */}
        {isTrader && tx.profit != null && (
          <View
            style={[
              styles.card,
              { backgroundColor: '#22C55E08', borderColor: '#22C55E33', borderWidth: 1 },
            ]}
          >
            <View style={styles.profitHeader}>
              <MaterialIcons name="lock" size={16} color="#22C55E" />
              <Text style={styles.profitHeaderText}>الربح الصافي (خاص — مخفي عن العميل)</Text>
            </View>
            <View style={styles.profitRow}>
              <Text style={styles.profitNote}>
                {formatCurrency(tx.totalPrice)} − {formatCurrency((tx.traderCostPerGram ?? 0) * tx.weight)}
              </Text>
              <Text style={styles.profitAmount}>+{formatCurrency(tx.profit)}</Text>
            </View>
          </View>
        )}

        {/* ── Parties card ───────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground, marginBottom: 4 }]}>
            أطراف المعاملة
          </Text>
          <Row
            label={isTrader ? 'العميل' : 'التاجر'}
            value={tx.contactName}
            colors={colors}
          />
          <Row label="التاريخ" value={formatDate(tx.timestamp)} colors={colors} />
          {tx.notes && <Row label="ملاحظات" value={tx.notes} colors={colors} />}
        </View>

        {/* ── Immutable record notice ────────────────────────────── */}
        <View style={[styles.lockBox, { backgroundColor: colors.muted }]}>
          <MaterialIcons name="lock" size={15} color={colors.accent} />
          <Text style={[styles.lockText, { color: colors.mutedForeground }]}>
            هذا السجل موثّق ومحفوظ دائماً — لا يمكن حذفه أو تعديله
          </Text>
        </View>

        {/* ── Status change actions — only for 'purchased' status ── */}
        {tx.status === 'purchased' && (
          <View style={styles.actionsRow}>
            <Pressable
              style={({ pressed }) => [
                styles.actionBtn,
                { backgroundColor: colors.destructive, opacity: pressed ? 0.8 : 1, flex: 1 },
              ]}
              onPress={handleReturn}
            >
              <MaterialIcons name="keyboard-return" size={18} color="#fff" />
              <Text style={styles.actionBtnText}>تسجيل إرجاع</Text>
            </Pressable>
            {isTrader && (
              <Pressable
                style={({ pressed }) => [
                  styles.actionBtn,
                  { backgroundColor: '#3B82F6', opacity: pressed ? 0.8 : 1, flex: 1 },
                ]}
                onPress={handleResell}
              >
                <MaterialIcons name="sell" size={18} color="#fff" />
                <Text style={styles.actionBtnText}>إعادة بيع</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Row({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 12,
  },
  headerTitle: { flex: 1, fontSize: 17, fontFamily: 'Inter_700Bold', textAlign: 'right' },
  statusBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  scroll: { gap: 12, padding: 16 },
  photo: { width: '100%', height: 230, borderRadius: 18 },
  card: { borderRadius: 16, padding: 16, gap: 12 },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'flex-end',
    marginBottom: 2,
  },
  cardTitle: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  rowValue: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  divider: { height: 1 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  totalAmount: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  // Profit
  profitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'flex-end',
  },
  profitHeaderText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: '#22C55E',
  },
  profitRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  profitAmount: { fontSize: 28, fontFamily: 'Inter_700Bold', color: '#22C55E' },
  profitNote: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#22C55E88' },
  // Lock box
  lockBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    padding: 12,
    justifyContent: 'center',
  },
  lockText: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  // Actions
  actionsRow: { flexDirection: 'row', gap: 10 },
  actionBtn: {
    borderRadius: 14,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnText: { color: '#fff', fontSize: 14, fontFamily: 'Inter_700Bold' },
});

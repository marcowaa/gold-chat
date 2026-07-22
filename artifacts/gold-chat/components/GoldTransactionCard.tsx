import { MaterialIcons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Transaction, UserType } from '@/types';
import {
  formatCurrency,
  formatShortTime,
  formatShortDate,
  formatWeight,
  getStatusColor,
  getStatusLabel,
  KARAT_LABELS,
} from '@/utils/gold';

interface Props {
  transaction: Transaction;
  isSent: boolean;
  /** The type of the local user — determines what is shown */
  userType: UserType;
  onPress: () => void;
}

export function GoldTransactionCard({ transaction, isSent, userType, onPress }: Props) {
  const colors = useColors();
  const statusColor = getStatusColor(transaction.status);
  const isTrader = userType === 'trader';

  // Label changes based on who documented the transaction
  const docLabel = transaction.currentUserType === 'trader'
    ? 'توثيق بيع'
    : 'توثيق شراء';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: isSent ? colors.sentBubble : colors.card,
          opacity: pressed ? 0.88 : 1,
          alignSelf: isSent ? 'flex-end' : 'flex-start',
        },
      ]}
    >
      {/* ── Card header ─────────────────────────────────────────── */}
      <View style={styles.cardHeader}>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '22' }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>
            {getStatusLabel(transaction.status)}
          </Text>
        </View>
        <View style={styles.docLabelRow}>
          <Text style={[styles.docLabel, { color: isSent ? '#fff' : colors.foreground }]}>
            {docLabel}
          </Text>
          <MaterialIcons name="local-atm" size={16} color={colors.accent} />
        </View>
      </View>

      {/* ── Photo ───────────────────────────────────────────────── */}
      {transaction.photoUri ? (
        <Image source={{ uri: transaction.photoUri }} style={styles.photo} resizeMode="cover" />
      ) : null}

      {/* ── Details grid ────────────────────────────────────────── */}
      <View style={[styles.detailsBox, { backgroundColor: isSent ? 'rgba(0,0,0,0.18)' : colors.muted }]}>
        <DetailRow label="المشغولة" value={transaction.goldType} isSent={isSent} colors={colors} />
        <DetailRow label="العيار" value={KARAT_LABELS[transaction.goldKarat]} isSent={isSent} colors={colors} />
        <DetailRow label="الوزن" value={formatWeight(transaction.weight)} isSent={isSent} colors={colors} />
        <DetailRow label="سعر الجرام" value={formatCurrency(transaction.pricePerGram)} isSent={isSent} colors={colors} />
        {transaction.manufacturingCostPerGram > 0 && (
          <DetailRow
            label="مصنعية/جرام"
            value={formatCurrency(transaction.manufacturingCostPerGram)}
            isSent={isSent}
            colors={colors}
          />
        )}
      </View>

      {/* ── Total ───────────────────────────────────────────────── */}
      <View style={styles.totalRow}>
        <Text style={[styles.totalLabel, { color: isSent ? 'rgba(255,255,255,0.7)' : colors.mutedForeground }]}>
          الإجمالي
        </Text>
        <Text style={[styles.totalAmount, { color: isSent ? '#fff' : colors.accent }]}>
          {formatCurrency(transaction.totalPrice)}
        </Text>
      </View>

      {/* ── Profit — trader-only, never visible to customers ────── */}
      {isTrader && transaction.profit != null && (
        <View style={[styles.profitRow, { backgroundColor: '#22C55E1A' }]}>
          <Text style={styles.profitLabel}>ربحك (خاص 🔒)</Text>
          <Text style={styles.profitAmount}>{formatCurrency(transaction.profit)}</Text>
        </View>
      )}

      {/* ── Timestamp + tap hint ─────────────────────────────────── */}
      <View style={styles.footer}>
        <Text style={[styles.tapHint, { color: isSent ? 'rgba(255,255,255,0.45)' : colors.mutedForeground }]}>
          اضغط للتفاصيل
        </Text>
        <Text style={[styles.timestamp, { color: isSent ? 'rgba(255,255,255,0.55)' : colors.mutedForeground }]}>
          {formatShortDate(transaction.timestamp)}
        </Text>
      </View>
    </Pressable>
  );
}

function DetailRow({
  label,
  value,
  isSent,
  colors,
}: {
  label: string;
  value: string;
  isSent: boolean;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailValue, { color: isSent ? '#fff' : colors.foreground }]}>
        {value}
      </Text>
      <Text style={[styles.detailLabel, { color: isSent ? 'rgba(255,255,255,0.6)' : colors.mutedForeground }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 12,
    maxWidth: 295,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  docLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  docLabel: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  photo: { width: '100%', height: 140, borderRadius: 10 },
  detailsBox: { borderRadius: 10, padding: 10, gap: 5 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  detailValue: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  totalAmount: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  profitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  profitLabel: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#22C55E' },
  profitAmount: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#22C55E' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timestamp: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  tapHint: { fontSize: 10, fontFamily: 'Inter_400Regular' },
});

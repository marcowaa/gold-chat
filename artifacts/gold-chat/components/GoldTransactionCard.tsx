import { MaterialIcons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Transaction } from '@/types';
import {
  formatCurrency,
  formatDate,
  formatWeight,
  getStatusColor,
  getStatusLabel,
  KARAT_LABELS,
} from '@/utils/gold';

interface Props {
  transaction: Transaction;
  isSent: boolean;
  showProfit: boolean;
  onPress: () => void;
}

export function GoldTransactionCard({ transaction, isSent, showProfit, onPress }: Props) {
  const colors = useColors();
  const statusColor = getStatusColor(transaction.status);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: isSent ? colors.sentBubble : colors.card,
          opacity: pressed ? 0.9 : 1,
          alignSelf: isSent ? 'flex-end' : 'flex-start',
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '22' }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>
            {getStatusLabel(transaction.status)}
          </Text>
        </View>
        <View style={styles.goldIcon}>
          <MaterialIcons name="local-atm" size={18} color={colors.accent} />
          <Text style={[styles.goldLabel, { color: isSent ? '#fff' : colors.foreground }]}>
            توثيق شراء ذهب
          </Text>
        </View>
      </View>

      {/* Photo */}
      {transaction.photoUri ? (
        <Image source={{ uri: transaction.photoUri }} style={styles.photo} resizeMode="cover" />
      ) : null}

      {/* Details */}
      <View style={[styles.detailsBox, { backgroundColor: isSent ? 'rgba(0,0,0,0.15)' : colors.muted }]}>
        <DetailRow
          label="نوع المشغولة"
          value={transaction.goldType}
          isSent={isSent}
          colors={colors}
        />
        <DetailRow
          label="العيار"
          value={KARAT_LABELS[transaction.goldKarat]}
          isSent={isSent}
          colors={colors}
        />
        <DetailRow
          label="الوزن"
          value={formatWeight(transaction.weight)}
          isSent={isSent}
          colors={colors}
        />
        <DetailRow
          label="سعر الجرام"
          value={formatCurrency(transaction.pricePerGram)}
          isSent={isSent}
          colors={colors}
        />
        <DetailRow
          label="تكلفة المصنعية"
          value={formatCurrency(transaction.totalManufacturing)}
          isSent={isSent}
          colors={colors}
        />
      </View>

      {/* Total */}
      <View style={styles.totalRow}>
        <Text style={[styles.totalAmount, { color: isSent ? '#fff' : colors.accent }]}>
          {formatCurrency(transaction.totalPrice)}
        </Text>
        <Text style={[styles.totalLabel, { color: isSent ? 'rgba(255,255,255,0.7)' : colors.mutedForeground }]}>
          الإجمالي
        </Text>
      </View>

      {/* Profit - shown only to trader */}
      {showProfit && transaction.profit != null && (
        <View style={[styles.profitRow, { backgroundColor: '#22C55E22' }]}>
          <Text style={[styles.profitAmount, { color: '#22C55E' }]}>
            {formatCurrency(transaction.profit)}
          </Text>
          <Text style={[styles.profitLabel, { color: '#22C55E' }]}>الربح (خاص)</Text>
        </View>
      )}

      <Text style={[styles.timestamp, { color: isSent ? 'rgba(255,255,255,0.5)' : colors.mutedForeground }]}>
        {formatDate(transaction.timestamp)}
      </Text>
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
    padding: 14,
    maxWidth: 290,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goldIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  goldLabel: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  photo: {
    width: '100%',
    height: 130,
    borderRadius: 10,
  },
  detailsBox: {
    borderRadius: 10,
    padding: 10,
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  detailValue: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  totalAmount: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  profitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 8,
    padding: 8,
  },
  profitLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  profitAmount: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  timestamp: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    textAlign: 'right',
  },
});

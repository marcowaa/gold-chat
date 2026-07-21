import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  FlatList,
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
import type { TransactionStatus } from '@/types';
import {
  formatCurrency,
  formatShortDate,
  getStatusColor,
  getStatusLabel,
  KARAT_LABELS,
} from '@/utils/gold';

const FILTERS: { label: string; value: TransactionStatus | 'all' }[] = [
  { label: 'الكل', value: 'all' },
  { label: 'مشترى', value: 'purchased' },
  { label: 'مُرجَع', value: 'returned' },
  { label: 'مُعاد بيعه', value: 'resold' },
];

export default function TransactionsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, transactions } = useApp();
  const [filter, setFilter] = useState<TransactionStatus | 'all'>('all');

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const filtered = transactions
    .filter((t) => filter === 'all' || t.status === filter)
    .sort((a, b) => b.timestamp - a.timestamp);

  const totalSales = transactions
    .filter((t) => t.status === 'purchased')
    .reduce((s, t) => s + t.totalPrice, 0);

  const totalProfit = transactions
    .filter((t) => t.status === 'purchased' && t.profit != null)
    .reduce((s, t) => s + (t.profit ?? 0), 0);

  const isTrader = user?.type === 'trader';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.header }]}>
        <View style={{ width: 22 }} />
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>سجل المعاملات</Text>
        <MaterialIcons name="receipt-long" size={22} color={colors.accent} />
      </View>

      {/* Summary Cards */}
      <View style={[styles.summaryRow, { backgroundColor: colors.header, paddingBottom: 16 }]}>
        <View style={[styles.summaryCard, { backgroundColor: 'rgba(212,175,55,0.12)', borderColor: colors.accent + '44' }]}>
          <Text style={[styles.summaryValue, { color: colors.headerText }]}>
            {formatCurrency(totalSales)}
          </Text>
          <Text style={[styles.summaryLabel, { color: 'rgba(255,255,255,0.6)' }]}>إجمالي المبيعات</Text>
        </View>
        {isTrader && (
          <View style={[styles.summaryCard, { backgroundColor: 'rgba(34,197,94,0.12)', borderColor: '#22C55E44' }]}>
            <Text style={[styles.summaryValue, { color: '#22C55E' }]}>
              {formatCurrency(totalProfit)}
            </Text>
            <Text style={[styles.summaryLabel, { color: 'rgba(255,255,255,0.6)' }]}>إجمالي الأرباح</Text>
          </View>
        )}
      </View>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.filterScroll, { backgroundColor: colors.card }]}
        contentContainerStyle={styles.filterContent}
      >
        {FILTERS.map((f) => (
          <Pressable
            key={f.value}
            style={[
              styles.filterTab,
              filter === f.value && { backgroundColor: colors.accent },
            ]}
            onPress={() => setFilter(f.value)}
          >
            <Text
              style={[
                styles.filterText,
                { color: filter === f.value ? '#fff' : colors.mutedForeground },
              ]}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.row, { backgroundColor: colors.card }]}
            onPress={() => router.push(`/transaction/${item.id}`)}
          >
            {/* Left: status indicator */}
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />

            {/* Content */}
            <View style={styles.rowContent}>
              <View style={styles.rowTop}>
                <Text style={[styles.rowDate, { color: colors.mutedForeground }]}>
                  {formatShortDate(item.timestamp)}
                </Text>
                <Text style={[styles.rowTitle, { color: colors.foreground }]}>
                  {item.goldType} · {KARAT_LABELS[item.goldKarat]}
                </Text>
              </View>
              <View style={styles.rowBottom}>
                <View style={styles.rowMeta}>
                  {isTrader && item.profit != null && (
                    <Text style={[styles.profitText, { color: '#22C55E' }]}>
                      +{formatCurrency(item.profit)}
                    </Text>
                  )}
                  <View style={[styles.statusPill, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusPillText, { color: getStatusColor(item.status) }]}>
                      {getStatusLabel(item.status)}
                    </Text>
                  </View>
                </View>
                <View style={styles.rowAmountBlock}>
                  <Text style={[styles.rowContact, { color: colors.mutedForeground }]}>
                    {item.contactName} · {item.weight} جم
                  </Text>
                  <Text style={[styles.rowAmount, { color: colors.accent }]}>
                    {formatCurrency(item.totalPrice)}
                  </Text>
                </View>
              </View>
            </View>

            <MaterialIcons name="chevron-left" size={18} color={colors.mutedForeground} />
          </Pressable>
        )}
        ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: colors.border }]} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialIcons name="receipt-long" size={52} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>لا توجد معاملات</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              ابدأ محادثة واستخدم حاسبة الذهب لتوثيق أول معاملة
            </Text>
          </View>
        }
        contentContainerStyle={filtered.length === 0 && styles.emptyFlex}
      />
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
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 4,
    alignItems: 'flex-end',
  },
  summaryValue: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  summaryLabel: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  filterScroll: { maxHeight: 52 },
  filterContent: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  filterTab: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: 'transparent',
  },
  filterText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  rowContent: { flex: 1, gap: 6 },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  rowDate: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  rowBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowAmountBlock: { alignItems: 'flex-start', gap: 2 },
  rowContact: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  rowAmount: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  rowMeta: { alignItems: 'flex-end', gap: 4 },
  profitText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  statusPill: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusPillText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 40 },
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
});

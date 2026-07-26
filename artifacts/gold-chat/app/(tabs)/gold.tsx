import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { Colors } from '../../constants/colors';
import { GoldPurchase } from '../../types';
import { formatCurrency, formatShortDate, KARAT_LABELS } from '../../utils/gold';

export default function GoldSavingsScreen() {
  const insets = useSafeAreaInsets();
  const { goldPurchases, goldPrices } = useApp();

  const analytics = useMemo(() => {
    const purchased = goldPurchases.filter(p => p.status === 'purchased');
    const totalInvested = purchased.reduce((s, p) => s + p.totalPaid, 0);
    const totalCurrentValue = purchased.reduce((s, p) => s + p.currentValue, 0);
    const totalProfitLoss = purchased.reduce((s, p) => s + p.profitLoss, 0);
    const totalWeight = purchased.reduce((s, p) => s + p.extractedWeight, 0);
    const profitMargin = totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;

    return {
      totalInvested, totalCurrentValue, totalProfitLoss,
      totalWeight, profitMargin, count: purchased.length,
    };
  }, [goldPurchases]);

  function renderPurchase({ item }: { item: GoldPurchase }) {
    const isProfit = item.profitLoss >= 0;
    return (
      <Pressable
        style={styles.card}
        onPress={() => router.push(`/gold/${item.id}`)}
      >
        {/* Accent bar */}
        <View style={[styles.accentBar, { backgroundColor: isProfit ? Colors.profit : Colors.error }]} />

        <View style={styles.cardBody}>
          {/* Top row */}
          <View style={styles.topRow}>
            <Text style={styles.date}>{formatShortDate(item.createdAt)}</Text>
            <View style={[styles.statusBadge, { backgroundColor: isProfit ? Colors.profitBg : Colors.lossBg }]}>
              <Text style={[styles.statusText, { color: isProfit ? Colors.profit : Colors.error }]}>
                {isProfit ? 'ربح' : 'خسارة'}
              </Text>
            </View>
          </View>

          {/* Info chips */}
          <View style={styles.chipsRow}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{KARAT_LABELS[item.karat]}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{item.extractedWeight}g</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{item.manufacturer}</Text>
            </View>
          </View>

          {/* Amounts */}
          <View style={styles.amountRow}>
            <View style={styles.amountItem}>
              <Text style={styles.amountLabel}>المدفوع</Text>
              <Text style={styles.amountValue}>{formatCurrency(item.totalPaid)}</Text>
            </View>
            <View style={styles.amountItem}>
              <Text style={styles.amountLabel}>القيمة الحالية</Text>
              <Text style={styles.amountValue}>{formatCurrency(item.currentValue)}</Text>
            </View>
            <View style={styles.amountItem}>
              <Text style={styles.amountLabel}>الربح/الخسارة</Text>
              <Text style={[styles.amountValue, { color: isProfit ? Colors.profit : Colors.error }]}>
                {formatCurrency(item.profitLoss)}
              </Text>
              <Text style={[styles.amountPercent, { color: isProfit ? Colors.profit : Colors.error }]}>
                {item.profitLossPercent.toFixed(1)}%
              </Text>
            </View>
          </View>

          {/* Trader hashtag */}
          <View style={styles.traderRow}>
            <MaterialIcons name="tag" size={12} color={Colors.accent} />
            <Text style={styles.traderText}>{item.traderHashtag}</Text>
            {item.traderConfirmed ? (
              <MaterialIcons name="check-circle" size={12} color={Colors.profit} />
            ) : (
              <Text style={styles.pendingText}>بانتظار التأكيد</Text>
            )}
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ width: 40 }} />
        <Text style={styles.headerTitle}>مدخرات ذهبي</Text>
        <Pressable style={styles.addBtn} onPress={() => router.push('/gold-purchase')}>
          <MaterialIcons name="add" size={24} color={Colors.accent} />
        </Pressable>
      </View>

      <FlatList
        data={goldPurchases.filter(p => p.status === 'purchased')}
        keyExtractor={i => i.id}
        renderItem={renderPurchase}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListHeaderComponent={
          <>
            {/* Gold prices */}
            <View style={styles.pricesRow}>
              {(['18k', '21k', '24k'] as const).map(k => (
                <View key={k} style={styles.priceCard}>
                  <Text style={styles.priceKarat}>{KARAT_LABELS[k]}</Text>
                  <Text style={styles.priceValue}>{formatCurrency(goldPrices[k])}</Text>
                  <Text style={styles.priceUnit}>/ غرام</Text>
                </View>
              ))}
            </View>

            {/* Analytics */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.analyticsScroll} style={styles.analyticsRow}>
              <AnalyticsCard label="إجمالي الاستثمار" value={formatCurrency(analytics.totalInvested)} color={Colors.accent} />
              <AnalyticsCard label="القيمة الحالية" value={formatCurrency(analytics.totalCurrentValue)} />
              <AnalyticsCard
                label="صافي الربح/الخسارة"
                value={formatCurrency(analytics.totalProfitLoss)}
                sub={`${analytics.profitMargin.toFixed(1)}%`}
                color={analytics.totalProfitLoss >= 0 ? Colors.profit : Colors.error}
              />
              <AnalyticsCard label="الوزن الكلي" value={`${analytics.totalWeight.toFixed(1)}g`} />
              <AnalyticsCard label="عدد العمليات" value={String(analytics.count)} />
            </ScrollView>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <MaterialIcons name="savings" size={56} color={Colors.accent} />
            </View>
            <Text style={styles.emptyTitle}>لا توجد مشتريات</Text>
            <Text style={styles.emptySubtitle}>
              صوّر الميزان والقطعة الذهبية لتوثيق شرائك
            </Text>
            <Pressable style={styles.emptyBtn} onPress={() => router.push('/gold-purchase')}>
              <MaterialIcons name="camera-alt" size={18} color="#fff" />
              <Text style={styles.emptyBtnText}>توثيق شراء</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

function AnalyticsCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <View style={analyticsStyles.card}>
      <Text style={analyticsStyles.label}>{label}</Text>
      <Text style={[analyticsStyles.value, color ? { color } : {}]}>{value}</Text>
      {sub ? <Text style={[analyticsStyles.sub, color ? { color } : {}]}>{sub}</Text> : null}
    </View>
  );
}

const analyticsStyles = StyleSheet.create({
  card: {
    width: 140, backgroundColor: Colors.surface,
    borderRadius: 16, padding: 14, marginRight: 10,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 6, elevation: 3,
  },
  label: { fontSize: 11, color: Colors.textMuted, marginBottom: 6, textAlign: 'right' },
  value: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, textAlign: 'right' },
  sub: { fontSize: 11, color: Colors.textSecondary, marginTop: 2, textAlign: 'right' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textInverse },
  addBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },

  pricesRow: {
    flexDirection: 'row-reverse',
    paddingHorizontal: 16, paddingVertical: 14, gap: 8,
  },
  priceCard: {
    flex: 1, backgroundColor: Colors.surface,
    borderRadius: 12, padding: 10, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  priceKarat: { fontSize: 12, color: Colors.accent, fontWeight: '700', marginBottom: 4 },
  priceValue: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  priceUnit: { fontSize: 10, color: Colors.textMuted, marginTop: 2 },

  analyticsRow: { backgroundColor: Colors.background, marginBottom: 10 },
  analyticsScroll: { paddingHorizontal: 16, gap: 10 },

  card: {
    flexDirection: 'row-reverse',
    backgroundColor: Colors.surface,
    borderRadius: 14, overflow: 'hidden',
    marginHorizontal: 16, marginVertical: 5,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07, shadowRadius: 4, elevation: 2,
  },
  accentBar: { width: 4 },
  cardBody: { flex: 1, padding: 12 },

  topRow: {
    flexDirection: 'row-reverse', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 8,
  },
  date: { fontSize: 12, color: Colors.textMuted },
  statusBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  statusText: { fontSize: 12, fontWeight: '600' },

  chipsRow: { flexDirection: 'row-reverse', gap: 6, marginBottom: 10 },
  chip: {
    backgroundColor: Colors.surfaceAlt, borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  chipText: { fontSize: 11, color: Colors.textSecondary, fontWeight: '600' },

  amountRow: {
    flexDirection: 'row-reverse',
    backgroundColor: Colors.background,
    borderRadius: 10, padding: 10, marginBottom: 8,
  },
  amountItem: { flex: 1, alignItems: 'center' },
  amountLabel: { fontSize: 10, color: Colors.textMuted, marginBottom: 3 },
  amountValue: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  amountPercent: { fontSize: 10, fontWeight: '600', marginTop: 2 },

  traderRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border, paddingTop: 8,
  },
  traderText: { fontSize: 11, color: Colors.accent, fontWeight: '600' },
  pendingText: { fontSize: 10, color: Colors.textMuted },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyIcon: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: Colors.accentLight,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  emptyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.accent, borderRadius: 24,
    paddingHorizontal: 24, paddingVertical: 12, marginTop: 8,
  },
  emptyBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});

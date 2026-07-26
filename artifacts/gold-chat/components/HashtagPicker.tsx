import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { HashtagAccount } from '../types';
import { getHashtagTotals } from '../utils/hashtag';
import { formatCurrency } from '../utils/gold';

interface Props {
  tag: string;
  accounts: HashtagAccount[];
  onSelectExisting: (account: HashtagAccount) => void;
  onCreateNew: (tag: string) => void;
}

export function HashtagPicker({ tag, accounts, onSelectExisting, onCreateNew }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>#{tag}</Text>
        <Text style={styles.headerSubtitle}>حسابات جارية بهذا الاسم</Text>
      </View>

      {accounts.length > 0 ? (
        accounts.map(account => {
          const totals = getHashtagTotals(account);
          return (
            <Pressable
              key={account.id}
              style={styles.accountCard}
              onPress={() => onSelectExisting(account)}
            >
              <View style={styles.accountInfo}>
                <Text style={styles.accountTag}>#{account.tag}</Text>
                <Text style={styles.accountEntries}>{account.entries.length} معاملة</Text>
              </View>
              <View style={styles.accountBalance}>
                <Text style={[
                  styles.balanceAmount,
                  { color: totals.remaining > 0 ? Colors.error : Colors.profit },
                ]}>
                  {formatCurrency(totals.remaining)}
                </Text>
                <Text style={styles.balanceLabel}>
                  {account.status === 'settled' ? 'مُسدّد' : 'المتبقي'}
                </Text>
              </View>
            </Pressable>
          );
        })
      ) : (
        <View style={styles.emptyRow}>
          <Text style={styles.emptyText}>لا يوجد حساب جاري بهذا الاسم</Text>
        </View>
      )}

      <Pressable style={styles.createBtn} onPress={() => onCreateNew(tag)}>
        <Text style={styles.createBtnText}>+ إنشاء هاشتاق #{tag} جديد</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.accent,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  accountCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: Colors.background,
    borderRadius: 10,
    marginBottom: 6,
  },
  accountInfo: {
    alignItems: 'flex-end',
    gap: 3,
  },
  accountTag: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  accountEntries: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  accountBalance: {
    alignItems: 'flex-end',
  },
  balanceAmount: {
    fontSize: 15,
    fontWeight: '700',
  },
  balanceLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
  },
  emptyRow: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  createBtn: {
    backgroundColor: Colors.accentLight,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  createBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.accentDark,
  },
});

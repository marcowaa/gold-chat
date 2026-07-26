import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { Colors } from '../../constants/colors';
import { formatCurrency } from '../../utils/gold';

export default function ProjectsScreen() {
  const insets = useSafeAreaInsets();
  const { user, workGroups, projects } = useApp();

  const rootGroups = useMemo(
    () => workGroups.filter(g => !g.parentGroupId),
    [workGroups],
  );

  function getProjectForGroup(groupId: string) {
    return projects.find(p => p.workGroupId === groupId);
  }

  function getSubGroups(groupId: string) {
    return workGroups.filter(g => g.parentGroupId === groupId);
  }

  function renderGroup({ item }: { item: typeof workGroups[0] }) {
    const project = getProjectForGroup(item.id);
    const subs = getSubGroups(item.id);
    const remaining = project
      ? project.estimatedCapital - project.totalExpenses + project.totalIncome
      : 0;
    const spendingRate = project && project.estimatedCapital > 0
      ? (project.totalExpenses / project.estimatedCapital) * 100
      : 0;

    return (
      <Pressable
        style={styles.card}
        onPress={() => router.push(`/project/${item.id}`)}
      >
        {/* Header */}
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <MaterialIcons name="domain" size={24} color={Colors.accent} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{item.name}</Text>
            {item.description ? <Text style={styles.cardDesc}>{item.description}</Text> : null}
          </View>
          <MaterialIcons name="chevron-left" size={22} color={Colors.textMuted} />
        </View>

        {/* Capital info */}
        {project && (
          <View style={styles.capitalRow}>
            <View style={styles.capitalItem}>
              <Text style={styles.capitalLabel}>رأس المال</Text>
              <Text style={styles.capitalValue}>{formatCurrency(project.estimatedCapital)}</Text>
            </View>
            <View style={styles.capitalItem}>
              <Text style={styles.capitalLabel}>المصروفات</Text>
              <Text style={[styles.capitalValue, { color: Colors.error }]}>
                {formatCurrency(project.totalExpenses)}
              </Text>
            </View>
            <View style={styles.capitalItem}>
              <Text style={styles.capitalLabel}>المتبقي</Text>
              <Text style={[styles.capitalValue, { color: remaining >= 0 ? Colors.profit : Colors.error }]}>
                {formatCurrency(remaining)}
              </Text>
            </View>
          </View>
        )}

        {/* Progress bar */}
        {project && project.estimatedCapital > 0 && (
          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(spendingRate, 100)}%`,
                    backgroundColor: spendingRate > 80 ? Colors.error : Colors.accent,
                  },
                ]}
              />
            </View>
            <Text style={styles.progressLabel}>{spendingRate.toFixed(0)}% مصروف</Text>
          </View>
        )}

        {/* Sub-groups count + members */}
        <View style={styles.footerRow}>
          {subs.length > 0 && (
            <View style={styles.footerItem}>
              <MaterialIcons name="folder" size={14} color={Colors.textMuted} />
              <Text style={styles.footerText}>{subs.length} مجموعة فرعية</Text>
            </View>
          )}
          <View style={styles.footerItem}>
            <MaterialIcons name="group" size={14} color={Colors.textMuted} />
            <Text style={styles.footerText}>{item.members.length} عضو</Text>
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
        <Text style={styles.headerTitle}>المشاريع</Text>
        <Pressable style={styles.addBtn} onPress={() => router.push('/new-project')}>
          <MaterialIcons name="add" size={24} color={Colors.accent} />
        </Pressable>
      </View>

      {rootGroups.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <MaterialIcons name="business-center" size={56} color={Colors.accent} />
          </View>
          <Text style={styles.emptyTitle}>لا توجد مشاريع</Text>
          <Text style={styles.emptySubtitle}>
            أنشئ مشروعاً جديداً لإدارة مجموعات العمل ورأس المال
          </Text>
          <Pressable style={styles.emptyBtn} onPress={() => router.push('/new-project')}>
            <MaterialIcons name="add" size={18} color="#fff" />
            <Text style={styles.emptyBtnText}>مشروع جديد</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={rootGroups}
          keyExtractor={i => i.id}
          renderItem={renderGroup}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  addBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    marginHorizontal: 16, marginVertical: 6,
    padding: 14,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10, marginBottom: 10,
  },
  cardIcon: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.accentLight,
    alignItems: 'center', justifyContent: 'center',
  },
  cardInfo: { flex: 1, alignItems: 'flex-end' },
  cardName: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  cardDesc: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },

  capitalRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-around',
    backgroundColor: Colors.background,
    borderRadius: 12, padding: 10, marginBottom: 8,
  },
  capitalItem: { alignItems: 'center', gap: 3 },
  capitalLabel: { fontSize: 10, color: Colors.textMuted },
  capitalValue: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },

  progressContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center', gap: 8, marginBottom: 8,
  },
  progressTrack: {
    flex: 1, height: 6, borderRadius: 3,
    backgroundColor: Colors.surfaceAlt, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  progressLabel: { fontSize: 10, color: Colors.textMuted, minWidth: 50 },

  footerRow: {
    flexDirection: 'row-reverse',
    gap: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingTop: 8,
  },
  footerItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 11, color: Colors.textMuted },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyIcon: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: Colors.accentLight,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24 },
  emptyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.accent, borderRadius: 24,
    paddingHorizontal: 24, paddingVertical: 12,
  },
  emptyBtnText: { color: '#0B0F14', fontSize: 15, fontWeight: '700' },
});

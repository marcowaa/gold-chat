import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { Colors } from '../../constants/colors';
import { formatCurrency } from '../../utils/gold';

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { workGroups, projects, createWorkGroup, addGroupMember, updateProjectCapital, user, sendInvitation } = useApp();

  const [showAddSubGroup, setShowAddSubGroup] = useState(false);
  const [newSubGroupName, setNewSubGroupName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberRole, setNewMemberRole] = useState('');
  const [showCapitalEdit, setShowCapitalEdit] = useState(false);
  const [capitalInput, setCapitalInput] = useState('');

  const group = workGroups.find(g => g.id === id);
  const project = projects.find(p => p.workGroupId === id);
  const subGroups = useMemo(
    () => workGroups.filter(g => g.parentGroupId === id),
    [workGroups, id],
  );

  if (!group) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <MaterialIcons name="error-outline" size={48} color={Colors.textMuted} />
        <Text style={styles.notFound}>لم يتم العثور على المشروع</Text>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>العودة</Text>
        </Pressable>
      </View>
    );
  }

  const remaining = project
    ? project.estimatedCapital - project.totalExpenses + project.totalIncome
    : 0;
  const spendingRate = project && project.estimatedCapital > 0
    ? (project.totalExpenses / project.estimatedCapital) * 100
    : 0;

  async function handleCreateSubGroup() {
    if (!newSubGroupName.trim() || !id) return;
    await createWorkGroup(newSubGroupName.trim(), undefined, id);
    setNewSubGroupName('');
    setShowAddSubGroup(false);
  }

  async function handleAddMember() {
    if (!newMemberRole.trim() || !id) return;
    // Generate a temp ID for the invited member
    const memberId = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    await addGroupMember(id, memberId, 'pending', newMemberPhone, newMemberRole.trim());
    if (newMemberPhone.trim()) {
      await sendInvitation(id, group!.name, newMemberPhone.trim(), newMemberRole.trim());
    }
    setNewMemberRole('');
    setNewMemberPhone('');
    setShowAddMember(false);
  }

  async function handleUpdateCapital() {
    const val = parseFloat(capitalInput);
    if (!val || val <= 0 || !project) return;
    await updateProjectCapital(project.id, val);
    setShowCapitalEdit(false);
    setCapitalInput('');
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.headerBack}>
          <MaterialIcons name="arrow-forward-ios" size={20} color={Colors.textInverse} />
        </Pressable>
        <Text style={styles.headerTitle}>{group.name}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Capital dashboard */}
        {project && (
          <View style={styles.capitalCard}>
            <View style={styles.capitalHeader}>
              <Text style={styles.capitalTitle}>رأس المال</Text>
              {!showCapitalEdit && (
                <Pressable onPress={() => { setCapitalInput(String(project.estimatedCapital)); setShowCapitalEdit(true); }}>
                  <Text style={styles.editLink}>تعديل</Text>
                </Pressable>
              )}
            </View>

            {showCapitalEdit ? (
              <View style={styles.capitalEditRow}>
                <TextInput
                  style={styles.capitalInput}
                  value={capitalInput}
                  onChangeText={setCapitalInput}
                  keyboardType="decimal-pad"
                  textAlign="right"
                />
                <Pressable style={styles.saveCapitalBtn} onPress={handleUpdateCapital}>
                  <Text style={styles.saveCapitalText}>حفظ</Text>
                </Pressable>
                <Pressable onPress={() => setShowCapitalEdit(false)}>
                  <Text style={styles.cancelLink}>إلغاء</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <View style={styles.capitalGrid}>
                  <CapitalItem label="رأس المال" value={formatCurrency(project.estimatedCapital)} color={Colors.accent} />
                  <CapitalItem label="المصروفات" value={formatCurrency(project.totalExpenses)} color={Colors.error} />
                  <CapitalItem
                    label="المتبقي"
                    value={formatCurrency(remaining)}
                    color={remaining >= 0 ? Colors.profit : Colors.error}
                  />
                  <CapitalItem label="نسبة الصرف" value={`${spendingRate.toFixed(0)}%`} />
                </View>
                {/* Progress bar */}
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
              </>
            )}
          </View>
        )}

        {/* Sub-groups */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Pressable style={styles.addBtn} onPress={() => setShowAddSubGroup(!showAddSubGroup)}>
              <MaterialIcons name="add" size={18} color={Colors.accent} />
              <Text style={styles.addBtnText}>مجموعة فرعية</Text>
            </Pressable>
            <Text style={styles.sectionTitle}>المجموعات الفرعية ({subGroups.length})</Text>
          </View>

          {showAddSubGroup && (
            <View style={styles.addBox}>
              <TextInput
                style={styles.input}
                value={newSubGroupName}
                onChangeText={setNewSubGroupName}
                placeholder="اسم المجموعة (مثال: الكهرباء)"
                placeholderTextColor={Colors.placeholder}
                textAlign="right"
                autoFocus
              />
              <View style={styles.addActions}>
                <Pressable style={styles.cancelBtn} onPress={() => setShowAddSubGroup(false)}>
                  <Text style={styles.cancelText}>إلغاء</Text>
                </Pressable>
                <Pressable style={styles.confirmBtn} onPress={handleCreateSubGroup}>
                  <Text style={styles.confirmText}>إنشاء</Text>
                </Pressable>
              </View>
            </View>
          )}

          {subGroups.length === 0 ? (
            <Text style={styles.emptyText}>لا توجد مجموعات فرعية</Text>
          ) : (
            subGroups.map(sg => (
              <View key={sg.id} style={styles.subGroupCard}>
                <View style={styles.subGroupIcon}>
                  <MaterialIcons name="folder" size={20} color={Colors.accent} />
                </View>
                <View style={styles.subGroupInfo}>
                  <Text style={styles.subGroupName}>{sg.name}</Text>
                  <Text style={styles.subGroupMembers}>{sg.members.length} عضو</Text>
                </View>
                <MaterialIcons name="chevron-left" size={20} color={Colors.textMuted} />
              </View>
            ))
          )}
        </View>

        {/* Members */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Pressable style={styles.addBtn} onPress={() => setShowAddMember(!showAddMember)}>
              <MaterialIcons name="person-add" size={18} color={Colors.accent} />
              <Text style={styles.addBtnText}>إضافة عضو</Text>
            </Pressable>
            <Text style={styles.sectionTitle}>الأعضاء ({group.members.length})</Text>
          </View>

          {showAddMember && (
            <View style={styles.addBox}>
              <TextInput
                style={styles.input}
                value={newMemberPhone}
                onChangeText={setNewMemberPhone}
                placeholder="رقم هاتف العضو (01xxxxxxxxx)"
                placeholderTextColor={Colors.placeholder}
                keyboardType="phone-pad"
                textAlign="right"
                autoFocus
              />
              <TextInput
                style={styles.input}
                value={newMemberRole}
                onChangeText={setNewMemberRole}
                placeholder="التخصص (مثال: مهندس مدني)"
                placeholderTextColor={Colors.placeholder}
                textAlign="right"
              />
              <View style={styles.addActions}>
                <Pressable style={styles.cancelBtn} onPress={() => setShowAddMember(false)}>
                  <Text style={styles.cancelText}>إلغاء</Text>
                </Pressable>
                <Pressable style={styles.confirmBtn} onPress={handleAddMember}>
                  <Text style={styles.confirmText}>إضافة</Text>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.privacyNote}>
            <MaterialIcons name="lock" size={13} color={Colors.textMuted} />
            <Text style={styles.privacyText}>الأعضاء يظهرون بأسماء مستخدميهم وتخصصاتهم فقط — الاسم الحقيقي مخفي</Text>
          </View>

          {group.members.map(m => (
            <View key={m.id} style={styles.memberCard}>
              <View style={styles.memberAvatar}>
                <MaterialIcons name="person" size={18} color={Colors.textPrimary} />
              </View>
              <View style={styles.memberInfo}>
                <Text style={styles.memberRole}>{m.roleLabel}</Text>
                {m.status === 'accepted' && m.username !== 'pending' && (
                  <Text style={styles.memberUsername}>@{m.username}</Text>
                )}
                {m.phone && m.status !== 'accepted' && (
                  <Text style={styles.memberPhone}>📞 {m.phone}</Text>
                )}
                {m.status === 'invited' && (
                  <View style={styles.memberStatusBadge}>
                    <MaterialIcons name="hourglass-empty" size={10} color={Colors.warning} />
                    <Text style={styles.memberStatusText}>مدعو</Text>
                  </View>
                )}
                {m.status === 'accepted' && (
                  <View style={[styles.memberStatusBadge, { backgroundColor: Colors.successLight }]}>
                    <MaterialIcons name="check" size={10} color={Colors.success} />
                    <Text style={[styles.memberStatusText, { color: Colors.success }]}>قبل الدعوة</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function CapitalItem({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={capItemStyles.container}>
      <Text style={capItemStyles.label}>{label}</Text>
      <Text style={[capItemStyles.value, color ? { color } : {}]}>{value}</Text>
    </View>
  );
}

const capItemStyles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', gap: 4 },
  label: { fontSize: 11, color: Colors.textMuted },
  value: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound: { fontSize: 18, color: Colors.textSecondary, marginTop: 12 },
  backBtn: {
    marginTop: 16, backgroundColor: Colors.accent,
    borderRadius: 20, paddingHorizontal: 24, paddingVertical: 10,
  },
  backBtnText: { color: '#fff', fontWeight: '700' },

  header: {
    flexDirection: 'row-reverse', alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  headerBack: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },

  capitalCard: {
    backgroundColor: Colors.surface, borderRadius: 16,
    padding: 16, margin: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07, shadowRadius: 4, elevation: 2,
  },
  capitalHeader: {
    flexDirection: 'row-reverse', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 12,
  },
  capitalTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  editLink: { fontSize: 14, color: Colors.accent, fontWeight: '600' },
  capitalGrid: {
    flexDirection: 'row-reverse', justifyContent: 'space-around',
    marginBottom: 10,
  },
  progressTrack: {
    height: 8, borderRadius: 4,
    backgroundColor: Colors.surfaceAlt, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4 },

  capitalEditRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  capitalInput: {
    flex: 1, backgroundColor: Colors.inputBg, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 8,
    fontSize: 16, fontWeight: '700', color: Colors.textPrimary,
    borderWidth: 1, borderColor: Colors.accent,
  },
  saveCapitalBtn: {
    backgroundColor: Colors.accent, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  saveCapitalText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  cancelLink: { fontSize: 14, color: Colors.textMuted },

  section: { paddingHorizontal: 16, marginTop: 8 },
  sectionHeader: {
    flexDirection: 'row-reverse', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 10,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  addBtn: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 4,
    backgroundColor: Colors.accentLight, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  addBtnText: { fontSize: 12, color: Colors.accentDark, fontWeight: '600' },

  addBox: {
    backgroundColor: Colors.surface, borderRadius: 12,
    padding: 12, marginBottom: 10, gap: 8,
    borderWidth: 1, borderColor: Colors.border,
  },
  input: {
    backgroundColor: Colors.inputBg, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 15, color: Colors.inputText,
    borderWidth: 1, borderColor: Colors.inputBorder,
  },
  addActions: { flexDirection: 'row-reverse', gap: 8 },
  cancelBtn: {
    flex: 1, backgroundColor: Colors.background, borderRadius: 10,
    paddingVertical: 8, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  cancelText: { fontSize: 13, color: Colors.textSecondary },
  confirmBtn: {
    flex: 1, backgroundColor: Colors.accent, borderRadius: 10,
    paddingVertical: 8, alignItems: 'center',
  },
  confirmText: { fontSize: 13, color: '#fff', fontWeight: '700' },

  emptyText: { fontSize: 13, color: Colors.textMuted, textAlign: 'center', paddingVertical: 12 },

  subGroupCard: {
    flexDirection: 'row-reverse', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    marginBottom: 6, borderWidth: 1, borderColor: Colors.border,
  },
  subGroupIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.accentLight,
    alignItems: 'center', justifyContent: 'center',
  },
  subGroupInfo: { flex: 1, alignItems: 'flex-end', marginRight: 10 },
  subGroupName: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  subGroupMembers: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },

  privacyNote: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 6,
    backgroundColor: Colors.infoLight, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 6, marginBottom: 8,
  },
  privacyText: { fontSize: 11, color: Colors.info },

  memberCard: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surface, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
    marginBottom: 6, borderWidth: 1, borderColor: Colors.border,
  },
  memberAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  memberRole: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  memberInfo: { flex: 1, alignItems: 'flex-end' },
  memberUsername: { fontSize: 12, color: Colors.accent, marginTop: 2, fontFamily: 'Inter_400Regular' },
  memberPhone: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  memberStatusBadge: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 3,
    backgroundColor: Colors.warningLight, borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 1, marginTop: 3,
  },
  memberStatusText: { fontSize: 9, color: Colors.warning, fontWeight: '600' },
});

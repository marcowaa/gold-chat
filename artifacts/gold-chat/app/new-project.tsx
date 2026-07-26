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
import { Colors } from '../constants/colors';
import { formatCurrency, formatShortDate } from '../utils/gold';
import { generateId } from '../utils/id';

const ROLE_PRESETS = [
  'مهندس مدني', 'مهندس معماري', 'كهربائي', 'سباك',
  'نجار', 'حداد', 'نقاش', 'عامل بناء', 'سائق', 'أخرى',
];

export default function NewProjectScreen() {
  const insets = useSafeAreaInsets();
  const { createWorkGroup, createProject, addGroupMember, user } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [capital, setCapital] = useState('');
  const [members, setMembers] = useState<{ roleLabel: string }[]>([
    { roleLabel: 'مهندس مدني' },
  ]);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberRole, setNewMemberRole] = useState('');
  const [loading, setLoading] = useState(false);

  function addMember() {
    if (!newMemberRole.trim()) return;
    setMembers([...members, { roleLabel: newMemberRole.trim() }]);
    setNewMemberRole('');
    setShowAddMember(false);
  }

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('تنبيه', 'يرجى إدخال اسم المشروع');
      return;
    }
    setLoading(true);
    try {
      const group = await createWorkGroup(name.trim(), description.trim() || undefined);
      const capitalNum = parseFloat(capital) || 0;
      if (capitalNum > 0) {
        await createProject(name.trim(), group.id, capitalNum);
      }
      // Add members — use current user's username for anonymity
      for (const m of members) {
        await addGroupMember(group.id, user?.id ?? generateId(), user?.username ?? 'unknown', m.roleLabel);
      }
      Alert.alert('تم', 'تم إنشاء المشروع بنجاح', [
        { text: 'حسناً', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('خطأ', 'حدث خطأ أثناء الإنشاء');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={Colors.textInverse} />
        </Pressable>
        <Text style={styles.headerTitle}>مشروع جديد</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Name */}
        <Text style={styles.fieldLabel}>اسم المشروع</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="مثال: برج التجارة"
          placeholderTextColor={Colors.placeholder}
          textAlign="right"
          autoFocus
        />

        {/* Description */}
        <Text style={styles.fieldLabel}>الوصف (اختياري)</Text>
        <TextInput
          style={[styles.input, { minHeight: 70 }]}
          value={description}
          onChangeText={setDescription}
          placeholder="وصف مختصر للمشروع"
          placeholderTextColor={Colors.placeholder}
          textAlign="right"
          multiline
        />

        {/* Capital */}
        <Text style={styles.fieldLabel}>رأس المال التقديري</Text>
        <TextInput
          style={styles.input}
          value={capital}
          onChangeText={setCapital}
          placeholder="0.00"
          placeholderTextColor={Colors.placeholder}
          keyboardType="decimal-pad"
          textAlign="right"
        />

        {/* Members */}
        <Text style={styles.fieldLabel}>أعضاء المشروع</Text>
        <Text style={styles.hintText}>
          🔒 الأعضاء يظهرون بأسماء تخصصاتهم فقط — الهوية مخفية
        </Text>

        {members.map((m, i) => (
          <View key={i} style={styles.memberRow}>
            <Pressable onPress={() => setMembers(members.filter((_, idx) => idx !== i))}>
              <MaterialIcons name="remove-circle-outline" size={20} color={Colors.error} />
            </Pressable>
            <Text style={styles.memberRole}>{m.roleLabel}</Text>
            <View style={styles.memberAvatar}>
              <MaterialIcons name="person" size={18} color="#fff" />
            </View>
          </View>
        ))}

        {/* Add member */}
        {showAddMember ? (
          <View style={styles.addMemberBox}>
            <View style={styles.rolePresets}>
              {ROLE_PRESETS.map(r => (
                <Pressable
                  key={r}
                  style={[
                    styles.roleChip,
                    newMemberRole === r && styles.roleChipActive,
                  ]}
                  onPress={() => setNewMemberRole(r)}
                >
                  <Text style={[
                    styles.roleChipText,
                    newMemberRole === r && styles.roleChipTextActive,
                  ]}>{r}</Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              style={styles.input}
              value={newMemberRole}
              onChangeText={setNewMemberRole}
              placeholder="أو اكتب تخصصاً مخصصاً"
              placeholderTextColor={Colors.placeholder}
              textAlign="right"
            />
            <View style={styles.addMemberActions}>
              <Pressable style={styles.cancelAddBtn} onPress={() => setShowAddMember(false)}>
                <Text style={styles.cancelAddText}>إلغاء</Text>
              </Pressable>
              <Pressable style={styles.confirmAddBtn} onPress={addMember}>
                <Text style={styles.confirmAddText}>إضافة</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable style={styles.addMemberBtn} onPress={() => setShowAddMember(true)}>
            <MaterialIcons name="person-add" size={18} color={Colors.accent} />
            <Text style={styles.addMemberBtnText}>إضافة عضو</Text>
          </Pressable>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          style={[styles.createBtn, loading && styles.createBtnDisabled]}
          onPress={handleCreate}
          disabled={loading}
        >
          <Text style={styles.createBtnText}>
            {loading ? 'جارٍ الإنشاء...' : 'إنشاء المشروع'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  header: {
    flexDirection: 'row-reverse', alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: Colors.textInverse },

  fieldLabel: {
    fontSize: 14, fontWeight: '700', color: Colors.textPrimary,
    textAlign: 'right', marginBottom: 8, marginTop: 16,
    paddingHorizontal: 16,
  },
  hintText: {
    fontSize: 12, color: Colors.textMuted,
    textAlign: 'right', marginBottom: 10, paddingHorizontal: 16,
  },
  input: {
    backgroundColor: Colors.surface, borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 16, color: Colors.textPrimary,
    borderWidth: 1, borderColor: Colors.border,
    marginHorizontal: 16,
  },

  memberRow: {
    flexDirection: 'row-reverse', alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12,
    marginHorizontal: 16, marginBottom: 6,
    borderWidth: 1, borderColor: Colors.border,
  },
  memberAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  memberRole: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.textPrimary, textAlign: 'right', marginRight: 12 },

  addMemberBtn: {
    flexDirection: 'row-reverse', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    backgroundColor: Colors.accentLight, borderRadius: 12,
    paddingVertical: 12, marginHorizontal: 16, marginTop: 6,
  },
  addMemberBtnText: { fontSize: 14, fontWeight: '600', color: Colors.accentDark },

  addMemberBox: {
    backgroundColor: Colors.surface, borderRadius: 14,
    padding: 14, marginHorizontal: 16, marginTop: 6,
    borderWidth: 1, borderColor: Colors.border,
  },
  rolePresets: {
    flexDirection: 'row-reverse', flexWrap: 'wrap',
    gap: 6, marginBottom: 10,
  },
  roleChip: {
    backgroundColor: Colors.background, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: Colors.border,
  },
  roleChipActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  roleChipText: { fontSize: 12, color: Colors.textSecondary },
  roleChipTextActive: { color: '#fff', fontWeight: '600' },

  addMemberActions: { flexDirection: 'row-reverse', gap: 10, marginTop: 8 },
  cancelAddBtn: {
    flex: 1, backgroundColor: Colors.background, borderRadius: 10,
    paddingVertical: 10, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  cancelAddText: { fontSize: 14, color: Colors.textSecondary },
  confirmAddBtn: {
    flex: 1, backgroundColor: Colors.accent, borderRadius: 10,
    paddingVertical: 10, alignItems: 'center',
  },
  confirmAddText: { fontSize: 14, color: '#fff', fontWeight: '700' },

  footer: {
    paddingHorizontal: 16, paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  createBtn: {
    backgroundColor: Colors.accent, borderRadius: 16,
    paddingVertical: 16, alignItems: 'center',
  },
  createBtnDisabled: { opacity: 0.5 },
  createBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});

import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import {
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
import type { UserType } from '@/types';
import { generateId } from '@/utils/id';

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { setUser } = useApp();

  const [step, setStep] = useState<'type' | 'info'>(('type'));
  const [userType, setUserType] = useState<UserType>('customer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  async function handleContinue() {
    if (step === 'type') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setStep('info');
      return;
    }
    if (!name.trim() || !phone.trim()) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await setUser({
      id: generateId(),
      name: name.trim(),
      phone: phone.trim(),
      type: userType,
      isVerified: userType === 'trader',
      createdAt: Date.now(),
    });
    router.replace('/(tabs)');
  }

  return (
    <LinearGradient colors={['#1A0A00', '#3D2000', '#6B3800']} style={styles.gradient}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo area */}
        <View style={styles.logoArea}>
          <View style={[styles.logoCircle, { borderColor: '#D4AF37' }]}>
            <MaterialIcons name="local-atm" size={52} color="#D4AF37" />
          </View>
          <Text style={styles.appName}>ذهبي</Text>
          <Text style={styles.tagline}>تداول الذهب بثقة وتوثيق</Text>
        </View>

        {step === 'type' ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>كيف تستخدم التطبيق؟</Text>

            <TypeCard
              selected={userType === 'trader'}
              onPress={() => setUserType('trader')}
              icon="store"
              title="تاجر ذهب"
              subtitle="أبيع المشغولات الذهبية وأريد حساباً موثقاً لتوثيق البيع"
              badge="موثق"
              colors={colors}
            />
            <TypeCard
              selected={userType === 'customer'}
              onPress={() => setUserType('customer')}
              icon="person"
              title="عميل"
              subtitle="أشتري الذهب وأريد توثيق مشترياتي وحفظ سجل المعاملات"
              colors={colors}
            />
          </View>
        ) : (
          <View style={styles.section}>
            <Pressable style={styles.backBtn} onPress={() => setStep('type')}>
              <MaterialIcons name="arrow-back" size={20} color="rgba(255,255,255,0.7)" />
              <Text style={styles.backText}>رجوع</Text>
            </Pressable>

            <Text style={styles.sectionTitle}>بياناتك الشخصية</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>الاسم</Text>
              <TextInput
                style={styles.input}
                placeholder="أدخل اسمك"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={name}
                onChangeText={setName}
                textAlign="right"
                autoFocus
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>رقم الهاتف</Text>
              <TextInput
                style={styles.input}
                placeholder="أدخل رقم هاتفك"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                textAlign="right"
              />
            </View>

            {userType === 'trader' && (
              <View style={[styles.traderNote, { borderColor: '#D4AF37' }]}>
                <MaterialIcons name="verified" size={18} color="#D4AF37" />
                <Text style={styles.traderNoteText}>
                  سيحصل حسابك على شارة التاجر الموثق تلقائياً
                </Text>
              </View>
            )}
          </View>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.continueBtn,
            { opacity: pressed ? 0.85 : 1 },
            step === 'info' && (!name.trim() || !phone.trim()) && { opacity: 0.5 },
          ]}
          onPress={handleContinue}
          disabled={step === 'info' && (!name.trim() || !phone.trim())}
        >
          <Text style={styles.continueBtnText}>
            {step === 'type' ? 'التالي' : 'ابدأ التطبيق'}
          </Text>
          <MaterialIcons name="arrow-forward" size={20} color="#1A0A00" />
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
}

function TypeCard({
  selected,
  onPress,
  icon,
  title,
  subtitle,
  badge,
  colors,
}: {
  selected: boolean;
  onPress: () => void;
  icon: string;
  title: string;
  subtitle: string;
  badge?: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Pressable
      style={[
        styles.typeCard,
        selected && styles.typeCardSelected,
      ]}
      onPress={onPress}
    >
      <View style={styles.typeCardContent}>
        <View>
          <View style={styles.typeCardHeader}>
            <Text style={styles.typeCardTitle}>{title}</Text>
            {badge && (
              <View style={styles.typeBadge}>
                <MaterialIcons name="verified" size={12} color="#D4AF37" />
                <Text style={styles.typeBadgeText}>{badge}</Text>
              </View>
            )}
          </View>
          <Text style={styles.typeCardSubtitle}>{subtitle}</Text>
        </View>
        <MaterialIcons
          name={icon as keyof typeof MaterialIcons.glyphMap}
          size={36}
          color={selected ? '#D4AF37' : 'rgba(255,255,255,0.3)'}
        />
      </View>
      {selected && (
        <View style={styles.selectedDot}>
          <MaterialIcons name="check-circle" size={20} color="#D4AF37" />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 24,
    gap: 32,
  },
  logoArea: {
    alignItems: 'center',
    gap: 12,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    backgroundColor: 'rgba(212,175,55,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 40,
    fontFamily: 'Inter_700Bold',
    color: '#D4AF37',
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'Inter_400Regular',
  },
  section: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    textAlign: 'right',
  },
  typeCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 18,
    position: 'relative',
  },
  typeCardSelected: {
    borderColor: '#D4AF37',
    backgroundColor: 'rgba(212,175,55,0.1)',
  },
  typeCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
  },
  typeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
    justifyContent: 'flex-end',
  },
  typeCardTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(212,175,55,0.15)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  typeBadgeText: {
    fontSize: 11,
    color: '#D4AF37',
    fontFamily: 'Inter_600SemiBold',
  },
  typeCardSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    fontFamily: 'Inter_400Regular',
    textAlign: 'right',
    lineHeight: 19,
  },
  selectedDot: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  backText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    textAlign: 'right',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    padding: 16,
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  traderNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    backgroundColor: 'rgba(212,175,55,0.08)',
    justifyContent: 'flex-end',
  },
  traderNoteText: {
    color: '#D4AF37',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    textAlign: 'right',
  },
  continueBtn: {
    backgroundColor: '#D4AF37',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  continueBtnText: {
    color: '#1A0A00',
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
});

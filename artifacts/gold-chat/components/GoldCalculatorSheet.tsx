import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import type { GoldKarat } from '@/types';
import {
  calculateGoldPrice,
  formatCurrency,
  GOLD_TYPES,
  KARAT_LABELS,
} from '@/utils/gold';
import { useApp } from '@/context/AppContext';

interface Props {
  visible: boolean;
  chatId: string;
  onClose: () => void;
}

const KARATS: GoldKarat[] = ['18k', '21k', '24k'];

export function GoldCalculatorSheet({ visible, chatId, onClose }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, goldPrices, getChatById, sendMessage, addTransaction } = useApp();

  const [goldType, setGoldType] = useState(GOLD_TYPES[0]);
  const [karat, setKarat] = useState<GoldKarat>('21k');
  const [weight, setWeight] = useState('');
  const [mfgCost, setMfgCost] = useState('');
  const [traderCost, setTraderCost] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isTrader = user?.type === 'trader';
  const pricePerGram = goldPrices[karat];
  const w = parseFloat(weight) || 0;
  const mfg = parseFloat(mfgCost) || 0;
  const cost = parseFloat(traderCost) || 0;
  const calc = w > 0
    ? calculateGoldPrice({ weight: w, pricePerGram, manufacturingCostPerGram: mfg })
    : null;

  const profit = calc && isTrader && cost > 0
    ? calc.totalPrice - w * cost
    : undefined;

  /** Launch device camera only — no gallery picker */
  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'الكاميرا مطلوبة',
        'يرجى السماح للتطبيق باستخدام الكاميرا من الإعدادات.',
        [{ text: 'حسناً' }],
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }

  async function handleDocument() {
    if (!user || !calc || w <= 0) return;
    setIsLoading(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const chat = getChatById(chatId);
    const contactName = chat?.contactName ?? 'مجهول';
    const contactId = chat?.contactId ?? '';

    const transaction = await addTransaction({
      chatId,
      currentUserId: user.id,
      currentUserName: user.name,
      currentUserType: user.type,
      contactId,
      contactName,
      goldKarat: karat,
      goldType,
      weight: w,
      pricePerGram,
      manufacturingCostPerGram: mfg,
      totalGoldPrice: calc.totalGoldPrice,
      totalManufacturing: calc.totalManufacturing,
      totalPrice: calc.totalPrice,
      traderCostPerGram: cost > 0 ? cost : undefined,
      profit,
      photoUri: photoUri ?? undefined,
      timestamp: Date.now(),
      status: 'purchased',
    });

    const actionLabel = isTrader ? 'بيع' : 'شراء';
    const content = `توثيق ${actionLabel}: ${goldType} ${KARAT_LABELS[karat]} · ${w} جم · ${formatCurrency(calc.totalPrice)}`;
    await sendMessage(chatId, user.id, user.name, 'gold_purchase', content, transaction.id);

    setIsLoading(false);
    resetAndClose();
  }

  function resetAndClose() {
    setGoldType(GOLD_TYPES[0]);
    setKarat('21k');
    setWeight('');
    setMfgCost('');
    setTraderCost('');
    setPhotoUri(null);
    onClose();
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={resetAndClose}
    >
      <View
        style={[
          styles.container,
          { backgroundColor: colors.background, paddingBottom: insets.bottom + 16 },
        ]}
      >
        {/* Handle bar */}
        <View style={[styles.handle, { backgroundColor: colors.border }]} />

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={resetAndClose} hitSlop={10}>
            <MaterialIcons name="close" size={24} color={colors.mutedForeground} />
          </Pressable>
          <Text style={[styles.title, { color: colors.foreground }]}>
            حاسبة الذهب
          </Text>
          <MaterialIcons name="local-atm" size={24} color={colors.accent} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Gold Type chips */}
          <Label colors={colors} text="نوع المشغولة" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {GOLD_TYPES.map((t) => (
              <Pressable
                key={t}
                style={[
                  styles.chip,
                  {
                    backgroundColor: goldType === t ? colors.accent : colors.secondary,
                    borderColor: goldType === t ? colors.accent : colors.border,
                  },
                ]}
                onPress={() => setGoldType(t)}
              >
                <Text style={[styles.chipText, { color: goldType === t ? '#fff' : colors.foreground }]}>
                  {t}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Karat selector */}
          <Label colors={colors} text="العيار" />
          <View style={styles.karatRow}>
            {KARATS.map((k) => (
              <Pressable
                key={k}
                style={[
                  styles.karatBtn,
                  {
                    backgroundColor: karat === k ? colors.accent : colors.secondary,
                    borderColor: karat === k ? colors.accent : colors.border,
                    flex: 1,
                  },
                ]}
                onPress={() => setKarat(k)}
              >
                <Text style={[styles.karatText, { color: karat === k ? '#fff' : colors.foreground }]}>
                  {KARAT_LABELS[k]}
                </Text>
                <Text style={[styles.karatPrice, { color: karat === k ? 'rgba(255,255,255,0.75)' : colors.mutedForeground }]}>
                  {goldPrices[k]} ج.م
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Weight */}
          <Label colors={colors} text="الوزن (بالجرام)" />
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            placeholder="مثال: 4.5"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={setWeight}
            textAlign="right"
          />

          {/* Manufacturing cost */}
          <Label colors={colors} text="تكلفة المصنعية (لكل جرام)" />
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            placeholder="مثال: 200"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="decimal-pad"
            value={mfgCost}
            onChangeText={setMfgCost}
            textAlign="right"
          />

          {/* Trader-only: private cost field */}
          {isTrader && (
            <>
              <View style={styles.privateLabel}>
                <MaterialIcons name="lock" size={14} color="#22C55E" />
                <Text style={[styles.label, { color: '#22C55E', marginTop: 0, marginBottom: 0 }]}>
                  تكلفتك (لكل جرام) — سرية لا تُشارك
                </Text>
              </View>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: '#22C55E0A',
                    borderColor: '#22C55E44',
                    color: colors.foreground,
                  },
                ]}
                placeholder="لحساب ربحك الخاص فقط"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="decimal-pad"
                value={traderCost}
                onChangeText={setTraderCost}
                textAlign="right"
              />
            </>
          )}

          {/* Photo — camera only */}
          <Label colors={colors} text="صورة المشغولة على الميزان (اختياري)" />
          {photoUri ? (
            <Pressable
              onPress={() =>
                Alert.alert('إزالة الصورة', 'هل تريد إزالة الصورة؟', [
                  { text: 'إلغاء', style: 'cancel' },
                  { text: 'إزالة', style: 'destructive', onPress: () => setPhotoUri(null) },
                ])
              }
            >
              <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" />
              <View style={styles.removePhotoOverlay}>
                <MaterialIcons name="close" size={20} color="#fff" />
              </View>
            </Pressable>
          ) : (
            <Pressable
              style={[styles.cameraBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
              onPress={takePhoto}
            >
              <MaterialIcons name="camera-alt" size={28} color={colors.primary} />
              <Text style={[styles.cameraBtnText, { color: colors.foreground }]}>
                التقط صورة بالكاميرا
              </Text>
              <Text style={[styles.cameraBtnSub, { color: colors.mutedForeground }]}>
                صوّر المشغولة على الميزان
              </Text>
            </Pressable>
          )}

          {/* Live price breakdown */}
          {calc && (
            <View style={[styles.priceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <PriceRow label="قيمة الذهب" value={formatCurrency(calc.totalGoldPrice)} colors={colors} />
              <PriceRow label="المصنعية" value={formatCurrency(calc.totalManufacturing)} colors={colors} />
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <PriceRow label="الإجمالي" value={formatCurrency(calc.totalPrice)} colors={colors} isTotal />
              {profit != null && (
                <PriceRow label="ربحك الصافي (سري)" value={formatCurrency(profit)} colors={colors} isProfit />
              )}
            </View>
          )}

          {/* Document button */}
          <Pressable
            style={[
              styles.documentBtn,
              { backgroundColor: w > 0 ? colors.accent : colors.muted },
            ]}
            onPress={handleDocument}
            disabled={w <= 0 || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <MaterialIcons name="verified" size={20} color="#fff" />
                <Text style={styles.documentBtnText}>
                  {isTrader ? 'توثيق البيع' : 'توثيق الشراء'}
                </Text>
              </>
            )}
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

function Label({
  colors,
  text,
}: {
  colors: ReturnType<typeof useColors>;
  text: string;
}) {
  return (
    <Text style={[styles.label, { color: colors.mutedForeground }]}>{text}</Text>
  );
}

function PriceRow({
  label,
  value,
  colors,
  isTotal = false,
  isProfit = false,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
  isTotal?: boolean;
  isProfit?: boolean;
}) {
  return (
    <View style={styles.priceRow}>
      <Text
        style={[
          styles.priceValue,
          {
            color: isProfit ? '#22C55E' : isTotal ? colors.accent : colors.foreground,
            fontSize: isTotal ? 18 : 14,
            fontFamily: isTotal ? 'Inter_700Bold' : 'Inter_600SemiBold',
          },
        ]}
      >
        {value}
      </Text>
      <Text
        style={[
          styles.priceLabel,
          {
            color: isProfit ? '#22C55E' : isTotal ? colors.foreground : colors.mutedForeground,
            fontFamily: isTotal ? 'Inter_600SemiBold' : 'Inter_400Regular',
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 12 },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  title: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  scroll: { padding: 20, gap: 8, paddingBottom: 40 },
  label: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    textAlign: 'right',
    marginTop: 8,
    marginBottom: 4,
  },
  privateLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 5,
    marginTop: 8,
    marginBottom: 4,
  },
  chipScroll: { flexDirection: 'row', marginBottom: 4 },
  chip: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginRight: 8,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  karatRow: { flexDirection: 'row', gap: 8 },
  karatBtn: {
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  karatText: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  karatPrice: { fontSize: 11, fontFamily: 'Inter_400Regular', marginTop: 2 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    marginBottom: 4,
  },
  cameraBtn: {
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingVertical: 24,
    alignItems: 'center',
    gap: 6,
  },
  cameraBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  cameraBtnSub: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  photo: { width: '100%', height: 200, borderRadius: 14 },
  removePhotoOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 12,
    padding: 5,
  },
  priceCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
    marginTop: 8,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: { fontSize: 14 },
  priceValue: { fontSize: 14 },
  divider: { height: 1, marginVertical: 2 },
  documentBtn: {
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  documentBtnText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
});

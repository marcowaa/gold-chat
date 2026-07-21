import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GoldCalculatorSheet } from '@/components/GoldCalculatorSheet';
import { GoldTransactionCard } from '@/components/GoldTransactionCard';
import { MessageBubble } from '@/components/MessageBubble';
import { VerifiedBadge } from '@/components/VerifiedBadge';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import type { Message } from '@/types';

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, messages, getChatById, getTransactionById, sendMessage } = useApp();
  const [text, setText] = useState('');
  const [showCalc, setShowCalc] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const chat = getChatById(id);
  const chatMessages = messages[id] ?? [];

  async function handleSend() {
    if (!text.trim() || !user || !chat) return;
    const content = text.trim();
    setText('');
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await sendMessage(id, user.id, user.name, 'text', content);
  }

  function renderItem({ item }: { item: Message }) {
    const isSent = item.senderId === user?.id;
    if (item.type === 'gold_purchase' && item.transactionId) {
      const tx = getTransactionById(item.transactionId);
      if (tx) {
        return (
          <View style={[styles.msgWrapper, isSent ? styles.sent : styles.received]}>
            <GoldTransactionCard
              transaction={tx}
              isSent={isSent}
              showProfit={user?.type === 'trader'}
              onPress={() => router.push(`/transaction/${tx.id}`)}
            />
          </View>
        );
      }
    }
    return <MessageBubble message={item} isSent={isSent} />;
  }

  if (!chat) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>المحادثة غير موجودة</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.chatBg }]}>
      {/* Custom Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.header,
            paddingTop: Platform.OS === 'web' ? 67 : insets.top,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={colors.headerText} />
        </Pressable>

        <View style={styles.headerContact}>
          <View style={styles.headerNameRow}>
            <Text style={[styles.headerName, { color: colors.headerText }]} numberOfLines={1}>
              {chat.contactName}
            </Text>
            {chat.contactVerified && <VerifiedBadge size={14} />}
          </View>
          <Text style={[styles.headerSub, { color: 'rgba(255,255,255,0.55)' }]}>
            {chat.contactType === 'trader' ? 'تاجر ذهب' : 'عميل'}
          </Text>
        </View>

        <Pressable
          onPress={() => {
            setShowCalc(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
          hitSlop={8}
        >
          <MaterialIcons name="local-atm" size={24} color={colors.accent} />
        </Pressable>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <FlatList
          data={chatMessages}
          keyExtractor={(m) => m.id}
          renderItem={renderItem}
          inverted
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <MaterialIcons name="local-atm" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyChatText, { color: colors.mutedForeground }]}>
                ابدأ المحادثة أو استخدم{'\n'}حاسبة الذهب لتوثيق معاملة
              </Text>
            </View>
          }
        />

        {/* Input */}
        <View
          style={[
            styles.inputContainer,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 8,
            },
          ]}
        >
          <Pressable
            style={[styles.calcBtn, { backgroundColor: colors.accent }]}
            onPress={() => {
              setShowCalc(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }}
          >
            <MaterialIcons name="add" size={22} color="#fff" />
          </Pressable>

          <TextInput
            ref={inputRef}
            style={[styles.textInput, { backgroundColor: colors.secondary, color: colors.foreground }]}
            placeholder="اكتب رسالة..."
            placeholderTextColor={colors.mutedForeground}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={1000}
            textAlign="right"
          />

          <Pressable
            style={[styles.sendBtn, { backgroundColor: text.trim() ? colors.accent : colors.muted }]}
            onPress={handleSend}
            disabled={!text.trim()}
          >
            <MaterialIcons name="send" size={20} color={text.trim() ? '#fff' : colors.mutedForeground} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <GoldCalculatorSheet
        visible={showCalc}
        chatId={id}
        onClose={() => setShowCalc(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 10,
  },
  headerContact: { flex: 1, alignItems: 'flex-end', gap: 1 },
  headerNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  headerName: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  headerSub: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  messageList: {
    paddingHorizontal: 8,
    paddingVertical: 12,
    gap: 6,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  msgWrapper: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  sent: { alignItems: 'flex-end' },
  received: { alignItems: 'flex-start' },
  emptyChat: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 60,
    transform: [{ scaleY: -1 }],
  },
  emptyChatText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 8,
    paddingHorizontal: 10,
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  calcBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    maxHeight: 100,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

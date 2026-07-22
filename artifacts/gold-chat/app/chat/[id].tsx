import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import type { Message } from '@/types';
import { dayKey, formatDaySeparator, getInitials } from '@/utils/gold';

// ── List item types ────────────────────────────────────────────────────────────
type ListItem =
  | { kind: 'msg'; message: Message }
  | { kind: 'date'; label: string; id: string };

/** Build the FlatList data with date separators injected.
 *  msgs must be sorted newest-first (index 0 = bottom in inverted list).
 *  Separators appear ABOVE each day's messages in the inverted list. */
function buildListItems(msgs: Message[]): ListItem[] {
  const items: ListItem[] = [];
  for (let i = 0; i < msgs.length; i++) {
    items.push({ kind: 'msg', message: msgs[i] });
    const currDay = dayKey(msgs[i].timestamp);
    const nextDay = msgs[i + 1] ? dayKey(msgs[i + 1].timestamp) : null;
    if (currDay !== nextDay) {
      items.push({
        kind: 'date',
        label: formatDaySeparator(msgs[i].timestamp),
        id: `sep-${msgs[i].id}`,
      });
    }
  }
  return items;
}

/** Colored circle with initials — same palette as ChatListItem */
function avatarColor(name: string): string {
  const p = ['#B5860D', '#7B5E2A', '#8B4513', '#A0522D', '#6B4226', '#9B7B3C', '#8B6914'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h + name.charCodeAt(i)) % p.length;
  return p[h];
}

// ── Component ──────────────────────────────────────────────────────────────────
export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    user,
    messages,
    getChatById,
    getTransactionById,
    sendMessage,
    markChatRead,
  } = useApp();

  const [text, setText] = useState('');
  const [showCalc, setShowCalc] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const chat = getChatById(id);
  const chatMessages = messages[id] ?? [];

  // Mark this chat as read when the screen mounts
  useEffect(() => {
    if (id) markChatRead(id);
  }, [id]);

  // Gold calculator is only valid for trader↔customer pairs
  const canDocumentGold =
    (user?.type === 'customer' && chat?.contactType === 'trader') ||
    (user?.type === 'trader' && chat?.contactType === 'customer');

  const listItems = useMemo(() => buildListItems(chatMessages), [chatMessages]);

  async function handleSend() {
    if (!text.trim() || !user || !chat) return;
    const content = text.trim();
    setText('');
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await sendMessage(id, user.id, user.name, 'text', content);
  }

  function renderItem({ item }: { item: ListItem }) {
    // Date separator pill
    if (item.kind === 'date') {
      return (
        <View style={styles.dateSepContainer}>
          <View style={[styles.dateSepPill, { backgroundColor: 'rgba(61,43,31,0.14)' }]}>
            <Text style={[styles.dateSepText, { color: colors.mutedForeground }]}>
              {item.label}
            </Text>
          </View>
        </View>
      );
    }

    // Regular message
    const msg = item.message;
    const isSent = msg.senderId === user?.id;

    if (msg.type === 'gold_purchase' && msg.transactionId) {
      const tx = getTransactionById(msg.transactionId);
      if (tx) {
        return (
          <View style={[styles.msgWrapper, isSent ? styles.sent : styles.received]}>
            <GoldTransactionCard
              transaction={tx}
              isSent={isSent}
              userType={user?.type ?? 'customer'}
              onPress={() => router.push(`/transaction/${tx.id}`)}
            />
          </View>
        );
      }
    }

    return <MessageBubble message={msg} isSent={isSent} />;
  }

  if (!chat) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>المحادثة غير موجودة</Text>
      </View>
    );
  }

  const contactInitials = getInitials(chat.contactName);
  const contactColor = avatarColor(chat.contactName);

  return (
    <View style={[styles.container, { backgroundColor: colors.chatBg }]}>
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.header,
            paddingTop: Platform.OS === 'web' ? 67 : insets.top,
          },
        ]}
      >
        {/* Back */}
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={colors.headerText} />
        </Pressable>

        {/* Avatar + name */}
        <Pressable style={styles.headerMid} onPress={() => {}}>
          <View style={[styles.headerAvatar, { backgroundColor: contactColor }]}>
            <Text style={styles.headerAvatarText}>{contactInitials}</Text>
          </View>
          <View style={styles.headerInfo}>
            <View style={styles.headerNameRow}>
              <Text style={[styles.headerName, { color: colors.headerText }]} numberOfLines={1}>
                {chat.contactName}
              </Text>
              {chat.contactVerified && (
                <MaterialIcons name="verified" size={14} color={colors.accent} />
              )}
            </View>
            <Text style={[styles.headerSub, { color: 'rgba(255,255,255,0.55)' }]}>
              {chat.contactType === 'trader' ? '🏪 تاجر ذهب موثّق' : '👤 عميل'}
            </Text>
          </View>
        </Pressable>

        {/* Gold calculator icon — only for valid role pairs */}
        {canDocumentGold ? (
          <Pressable
            onPress={() => {
              setShowCalc(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }}
            hitSlop={10}
            style={styles.headerAction}
          >
            <MaterialIcons name="local-atm" size={24} color={colors.accent} />
          </Pressable>
        ) : (
          <View style={styles.headerAction} />
        )}
      </View>

      {/* ── Messages + Input ───────────────────────────────────────────── */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <FlatList
          data={listItems}
          keyExtractor={(item) => item.kind === 'msg' ? item.message.id : item.id}
          renderItem={renderItem}
          inverted
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Text style={styles.emptyChatEmoji}>💬</Text>
              <Text style={[styles.emptyChatTitle, { color: colors.mutedForeground }]}>
                ابدأ المحادثة
              </Text>
              {canDocumentGold && (
                <Text style={[styles.emptyChatSub, { color: colors.mutedForeground }]}>
                  {user?.type === 'trader'
                    ? 'اضغط على أيقونة الذهب 🪙 لتوثيق بيعة'
                    : 'اضغط على أيقونة الذهب 🪙 لتوثيق مشترياتك'}
                </Text>
              )}
            </View>
          }
        />

        {/* ── Input bar ────────────────────────────────────────────────── */}
        <View
          style={[
            styles.inputBar,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 6,
            },
          ]}
        >
          {/* Gold calculator shortcut — only for valid pairs */}
          {canDocumentGold && (
            <Pressable
              style={[styles.attachBtn, { backgroundColor: colors.accent + '22' }]}
              onPress={() => {
                setShowCalc(true);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }}
            >
              <MaterialIcons name="add" size={22} color={colors.accent} />
            </Pressable>
          )}

          <TextInput
            ref={inputRef}
            style={[
              styles.textInput,
              { backgroundColor: colors.secondary, color: colors.foreground },
            ]}
            placeholder="اكتب رسالة..."
            placeholderTextColor={colors.mutedForeground}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={1000}
            textAlign="right"
          />

          {/* Send / mic toggle */}
          {text.trim() ? (
            <Pressable
              style={[styles.sendBtn, { backgroundColor: colors.accent }]}
              onPress={handleSend}
            >
              <MaterialIcons name="send" size={20} color="#fff" />
            </Pressable>
          ) : (
            <Pressable
              style={[styles.sendBtn, { backgroundColor: colors.secondary }]}
              onPress={() => {}}
              disabled
            >
              <MaterialIcons name="mic" size={20} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>

      {/* ── Gold Calculator Modal ──────────────────────────────────────── */}
      {canDocumentGold && (
        <GoldCalculatorSheet
          visible={showCalc}
          chatId={id}
          onClose={() => setShowCalc(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingBottom: 10,
    gap: 8,
  },
  backBtn: { padding: 4 },
  headerMid: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarText: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  headerInfo: { flex: 1 },
  headerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerName: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  headerSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 1,
  },
  headerAction: { width: 36, alignItems: 'center' },

  // Messages
  messageList: {
    paddingHorizontal: 4,
    paddingVertical: 10,
    gap: 2,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  msgWrapper: { paddingHorizontal: 8, paddingVertical: 2 },
  sent: { alignItems: 'flex-end' },
  received: { alignItems: 'flex-start' },

  // Date separator
  dateSepContainer: {
    alignItems: 'center',
    paddingVertical: 10,
    // transform: [{ scaleY: -1 }],  ← not needed; FlatList handles inverted internally
  },
  dateSepPill: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  dateSepText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },

  // Empty state
  emptyChat: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 60,
    transform: [{ scaleY: -1 }],
  },
  emptyChatEmoji: { fontSize: 40 },
  emptyChatTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  emptyChatSub: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 30,
  },

  // Input bar
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 8,
    paddingHorizontal: 10,
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  attachBtn: {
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
    maxHeight: 110,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

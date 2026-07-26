import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { HashtagPicker } from '@/components/HashtagPicker';
import { HashtagTable } from '@/components/HashtagTable';
import { InvoiceMessage } from '@/components/InvoiceMessage';
import { MessageBubble } from '@/components/MessageBubble';
import { useApp } from '@/context/AppContext';
import { Colors } from '../../constants/colors';
import { HashtagAccount, Message } from '../../types';
import { dayKey, formatDaySeparator, formatShortTime } from '../../utils/gold';
import { parseHashtag, isHashtagInput } from '../../utils/hashtag';

type ListItem =
  | { kind: 'message'; message: Message }
  | { kind: 'separator'; key: string; label: string };

function buildListItems(messages: Message[]): ListItem[] {
  const sorted = [...messages].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  const items: ListItem[] = [];
  let lastDay: string | null = null;
  for (const msg of sorted) {
    const dk = dayKey(msg.timestamp);
    if (dk !== lastDay) {
      items.push({ kind: 'separator', key: `sep-${dk}`, label: formatDaySeparator(msg.timestamp) });
      lastDay = dk;
    }
    items.push({ kind: 'message', message: msg });
  }
  return items;
}

const QUICK_REPLIES = ['كم السعر؟', 'متاح؟', 'شكراً', 'تمام', 'بكرة إن شاء الله'];

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const {
    user, chats, messages, transactions, sendMessage, markChatRead,
    hashtags, createHashtag, getChatHashtags, addHashtagEntry,
    settleHashtag, addHashtagComment, addEntryComment,
  } = useApp();
  const [text, setText] = useState('');
  const [showCalc, setShowCalc] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [hashtagSuggestions, setHashtagSuggestions] = useState<HashtagAccount[] | null>(null);
  const [hashtagQuery, setHashtagQuery] = useState('');
  const [selectedHashtag, setSelectedHashtag] = useState<HashtagAccount | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const chat = chats.find(c => c.id === id);
  const chatMessages = useMemo(() => (messages[id] ?? []), [messages, id]);
  const listItems = useMemo(() => buildListItems(chatMessages), [chatMessages]);
  const chatHashtags = useMemo(() => getChatHashtags(id), [getChatHashtags, id]);

  useEffect(() => {
    if (id) markChatRead(id);
  }, [id, markChatRead]);

  // Detect hashtag input
  useEffect(() => {
    if (isHashtagInput(text)) {
      const tag = parseHashtag(text);
      if (tag) {
        setHashtagQuery(tag);
        const matching = chatHashtags.filter(h => h.tag === tag);
        setHashtagSuggestions(matching);
      } else {
        setHashtagQuery(text.replace('#', ''));
        setHashtagSuggestions([]);
      }
    } else {
      setHashtagSuggestions(null);
      setHashtagQuery('');
    }
  }, [text, chatHashtags]);

  const showCalculator =
    user?.type === 'gold_buyer' && chat?.contactType === 'gold_trader' ||
    user?.type === 'gold_trader' && chat?.contactType === 'gold_buyer';

  const handleSend = useCallback(async () => {
    const t = text.trim();
    if (!t || !id) return;

    // If it's a hashtag, send as hashtag message
    if (isHashtagInput(t)) {
      const tag = parseHashtag(t);
      if (tag) {
        // Check if there's already an active account for this tag
        const existing = chatHashtags.find(h => h.tag === tag);
        if (existing) {
          await sendMessage(id, t, 'hashtag', existing.id);
          setSelectedHashtag(existing);
        } else {
          const newAccount = await createHashtag(id, tag);
          await sendMessage(id, t, 'hashtag', newAccount.id);
          setSelectedHashtag(newAccount);
        }
        setText('');
        setHashtagSuggestions(null);
        return;
      }
    }

    await sendMessage(id, t);
    setText('');
  }, [text, id, sendMessage, chatHashtags, createHashtag]);

  function handleSelectHashtag(account: HashtagAccount) {
    setSelectedHashtag(account);
    setText('');
    setHashtagSuggestions(null);
  }

  async function handleCreateHashtag(tag: string) {
    if (!id) return;
    const account = await createHashtag(id, tag);
    await sendMessage(id, `#${tag}`, 'hashtag', account.id);
    setSelectedHashtag(account);
    setText('');
    setHashtagSuggestions(null);
  }

  function getAvatarColor(name: string) {
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return Colors.avatarPalette[Math.abs(hash) % Colors.avatarPalette.length];
  }

  function renderItem({ item }: { item: ListItem }) {
    if (item.kind === 'separator') {
      return (
        <View style={styles.separatorRow}>
          <View style={styles.separatorChip}>
            <Text style={styles.separatorText}>{item.label}</Text>
          </View>
        </View>
      );
    }
    const msg = item.message;
    const isSent = msg.senderId === user?.id;

    if (msg.type === 'hashtag' && msg.hashtagId) {
      const ha = hashtags.find(h => h.id === msg.hashtagId);
      if (ha) {
        return (
          <View style={[styles.txRow, isSent ? styles.txRowSent : styles.txRowReceived]}>
            <Pressable
              style={styles.hashtagBubble}
              onPress={() => setSelectedHashtag(ha)}
            >
              <View style={styles.hashtagHeader}>
                <MaterialIcons name="tag" size={16} color={Colors.accent} />
                <Text style={styles.hashtagTitle}>#{ha.tag}</Text>
              </View>
              <Text style={styles.hashtagHint}>اضغط لعرض الحساب الجاري</Text>
              <View style={styles.metaRow}>
                {isSent && <MaterialIcons name="done" size={13} color="rgba(255,255,255,0.6)" />}
                <Text style={styles.timeText}>{formatShortTime(msg.timestamp)}</Text>
              </View>
            </Pressable>
          </View>
        );
      }
    }

    if (msg.type === 'invoice' && msg.hashtagId) {
      const ha = hashtags.find(h => h.id === msg.hashtagId);
      if (ha) {
        const entry = ha.entries[ha.entries.length - 1];
        if (entry) {
          return (
            <InvoiceMessage
              entry={entry}
              isSent={isSent}
              onPress={() => setSelectedHashtag(ha)}
            />
          );
        }
      }
    }

    if (msg.type === 'gold_purchase' && msg.transactionId) {
      const tx = transactions.find(t => t.id === msg.transactionId);
      if (tx && user) {
        return (
          <View style={[styles.txRow, isSent ? styles.txRowSent : styles.txRowReceived]}>
            <GoldTransactionCard
              transaction={tx}
              isSent={isSent}
              userType={user.type}
              onPress={() => router.push(`/transaction/${tx.id}`)}
            />
          </View>
        );
      }
    }

    return <MessageBubble message={msg} isSent={isSent} />;
  }

  const avatarColor = getAvatarColor(chat?.contactName ?? '');
  const initials = (chat?.contactName ?? '?').slice(0, 2).toUpperCase();

  // Get fresh hashtag data for selected
  const currentSelectedHashtag = selectedHashtag
    ? hashtags.find(h => h.id === selectedHashtag.id) ?? selectedHashtag
    : null;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.headerBack} onPress={() => router.back()}>
          <MaterialIcons name="arrow-forward-ios" size={20} color={Colors.textInverse} />
        </Pressable>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{chat?.contactName ?? ''}</Text>
          {chat?.contactVerified && (
            <View style={styles.verifiedRow}>
              <MaterialIcons name="verified" size={12} color={Colors.accent} />
              <Text style={styles.verifiedText}>موثق</Text>
            </View>
          )}
        </View>
        <View style={[styles.headerAvatar, { backgroundColor: avatarColor }]}>
          <Text style={styles.headerAvatarText}>{initials}</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={listItems}
          keyExtractor={item => item.kind === 'separator' ? item.key : item.message.id}
          renderItem={renderItem}
          inverted
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          style={styles.list}
        />

        {/* Hashtag suggestions */}
        {hashtagSuggestions && (
          <HashtagPicker
            tag={hashtagQuery}
            accounts={hashtagSuggestions}
            onSelectExisting={handleSelectHashtag}
            onCreateNew={handleCreateHashtag}
          />
        )}

        {/* Quick replies */}
        {inputFocused && !hashtagSuggestions && (
          <View style={styles.quickReplies}>
            {QUICK_REPLIES.map(r => (
              <Pressable key={r} style={styles.quickChip} onPress={() => setText(r)}>
                <Text style={styles.quickChipText}>{r}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Input bar */}
        <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
          <Pressable style={styles.sendBtn} onPress={text.trim() ? handleSend : undefined}>
            <MaterialIcons name={text.trim() ? 'send' : 'mic'} size={22} color="#fff" />
          </Pressable>
          <TextInput
            style={styles.input}
            placeholder="اكتب رسالة... أو #هاشتاق"
            placeholderTextColor={Colors.placeholder}
            value={text}
            onChangeText={setText}
            multiline
            textAlign="right"
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            onSubmitEditing={handleSend}
            blurOnSubmit={false}
          />
          {showCalculator && (
            <Pressable style={styles.calcBtn} onPress={() => setShowCalc(true)}>
              <MaterialIcons name="calculate" size={22} color={Colors.accent} />
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>

      {/* Hashtag Table Modal */}
      {currentSelectedHashtag && (
        <HashtagTable
          account={currentSelectedHashtag}
          contactName={chat?.contactName ?? ''}
          currentUserId={user?.id ?? ''}
          visible={!!currentSelectedHashtag}
          onClose={() => setSelectedHashtag(null)}
          onAddInvoice={async (description, amount) => {
            await addHashtagEntry(currentSelectedHashtag.id, 'invoice', description, amount, 'debit');
            await sendMessage(id, `فاتورة: ${description} - ${amount} ج.م`, 'invoice', currentSelectedHashtag.id);
          }}
          onAddPayment={async (amount) => {
            await addHashtagEntry(currentSelectedHashtag.id, 'payment', 'دفعة', amount, 'credit');
            await sendMessage(id, `دفعة: ${amount} ج.م`, 'invoice', currentSelectedHashtag.id);
          }}
          onSettleFull={async () => {
            await settleHashtag(currentSelectedHashtag.id);
            await sendMessage(id, 'تم تسديد الحساب بالكامل ✓', 'system');
          }}
          onAddComment={async (commentText) => {
            await addHashtagComment(currentSelectedHashtag.id, commentText);
          }}
          onAddEntryComment={async (entryId, commentText) => {
            await addEntryComment(currentSelectedHashtag.id, entryId, commentText);
          }}
        />
      )}

      <GoldCalculatorSheet visible={showCalc} chatId={id} onClose={() => setShowCalc(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0E8D8' },

  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  headerBack: { padding: 4 },
  headerAvatar: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center',
  },
  headerAvatarText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  headerInfo: { flex: 1, alignItems: 'flex-end' },
  headerName: { fontSize: 16, fontWeight: '700', color: Colors.textInverse },
  verifiedRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 3, marginTop: 1 },
  verifiedText: { fontSize: 11, color: Colors.accent },

  list: { flex: 1 },
  listContent: { paddingVertical: 12 },

  separatorRow: { alignItems: 'center', marginVertical: 10 },
  separatorChip: {
    backgroundColor: 'rgba(61,43,31,0.15)',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4,
  },
  separatorText: { fontSize: 12, color: Colors.primary, fontWeight: '500' },

  txRow: { paddingHorizontal: 12, marginVertical: 3 },
  txRowSent: { alignItems: 'flex-end' },
  txRowReceived: { alignItems: 'flex-start' },

  hashtagBubble: {
    maxWidth: '80%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 2,
    borderColor: Colors.accentLight,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  hashtagHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  hashtagTitle: { fontSize: 16, fontWeight: '700', color: Colors.accent },
  hashtagHint: { fontSize: 12, color: Colors.textMuted, textAlign: 'right', marginBottom: 6 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 3,
    marginTop: 2,
  },
  timeText: { fontSize: 11, color: Colors.textMuted },

  quickReplies: {
    flexDirection: 'row-reverse',
    paddingHorizontal: 12, paddingVertical: 8, gap: 8,
    backgroundColor: Colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  quickChip: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: Colors.border,
  },
  quickChipText: { fontSize: 13, color: Colors.textPrimary },

  inputBar: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    backgroundColor: Colors.surface,
    paddingHorizontal: 10, paddingTop: 8, gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  calcBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: Colors.accentLight,
    alignItems: 'center', justifyContent: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: Colors.inputBg,
    borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10,
    fontSize: 15, color: Colors.inputText, maxHeight: 120,
    borderWidth: 1, borderColor: Colors.inputBorder,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: Colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
});

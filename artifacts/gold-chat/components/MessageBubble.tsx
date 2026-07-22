import { MaterialIcons } from '@expo/vector-icons';
import { Alert, Clipboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Message } from '@/types';
import { formatShortTime } from '@/utils/gold';

interface Props {
  message: Message;
  isSent: boolean;
}

export function MessageBubble({ message, isSent }: Props) {
  const colors = useColors();

  function handleLongPress() {
    if (message.type === 'system') return;
    Alert.alert(
      'خيارات الرسالة',
      undefined,
      [
        {
          text: 'نسخ النص',
          onPress: () => {
            Clipboard.setString(message.content);
          },
        },
        { text: 'إلغاء', style: 'cancel' },
      ],
      { cancelable: true },
    );
  }

  // ── System messages ──────────────────────────────────────────────────────
  if (message.type === 'system') {
    return (
      <View style={styles.systemContainer}>
        <View style={[styles.systemPill, { backgroundColor: 'rgba(61,43,31,0.12)' }]}>
          <Text style={[styles.systemText, { color: colors.mutedForeground }]}>
            {message.content}
          </Text>
        </View>
      </View>
    );
  }

  // ── Regular text messages ─────────────────────────────────────────────────
  return (
    <Pressable
      onLongPress={handleLongPress}
      delayLongPress={350}
      style={[styles.wrapper, isSent ? styles.wrapperSent : styles.wrapperReceived]}
    >
      {/* Bubble */}
      <View
        style={[
          styles.bubble,
          isSent
            ? [styles.bubbleSent, { backgroundColor: colors.sentBubble }]
            : [styles.bubbleReceived, { backgroundColor: colors.receivedBubble }],
        ]}
      >
        <Text
          style={[
            styles.text,
            { color: isSent ? colors.sentBubbleText : colors.receivedBubbleText },
          ]}
        >
          {message.content}
        </Text>

        {/* Time + ticks row */}
        <View style={styles.metaRow}>
          {/* Delivery ticks — only for sent messages */}
          {isSent && (
            <TickIcon status={message.status ?? 'sent'} />
          )}
          <Text
            style={[
              styles.time,
              { color: isSent ? 'rgba(255,255,255,0.65)' : colors.mutedForeground },
            ]}
          >
            {formatShortTime(message.timestamp)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

/** WhatsApp-style delivery tick icon */
function TickIcon({ status }: { status: Message['status'] }) {
  if (status === 'read') {
    return (
      <View style={styles.ticksRow}>
        <MaterialIcons name="done-all" size={14} color="#5BC8F5" />
      </View>
    );
  }
  if (status === 'delivered') {
    return (
      <View style={styles.ticksRow}>
        <MaterialIcons name="done-all" size={14} color="rgba(255,255,255,0.65)" />
      </View>
    );
  }
  // sent
  return (
    <View style={styles.ticksRow}>
      <MaterialIcons name="done" size={14} color="rgba(255,255,255,0.65)" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  wrapperSent: {
    alignItems: 'flex-end',
  },
  wrapperReceived: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  bubbleSent: {
    borderBottomRightRadius: 4,
  },
  bubbleReceived: {
    borderBottomLeftRadius: 4,
  },
  text: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
    textAlign: 'right',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 3,
    marginTop: 4,
  },
  time: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  ticksRow: {
    flexDirection: 'row',
  },
  // System message styles
  systemContainer: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  systemPill: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  systemText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
});

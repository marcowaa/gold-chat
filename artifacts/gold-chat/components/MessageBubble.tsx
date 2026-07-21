import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Message } from '@/types';
import { formatShortDate } from '@/utils/gold';

interface Props {
  message: Message;
  isSent: boolean;
}

export function MessageBubble({ message, isSent }: Props) {
  const colors = useColors();

  if (message.type === 'system') {
    return (
      <View style={styles.systemContainer}>
        <Text style={[styles.systemText, { color: colors.mutedForeground }]}>
          {message.content}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, isSent ? styles.wrapperSent : styles.wrapperReceived]}>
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
        <Text
          style={[
            styles.time,
            { color: isSent ? 'rgba(255,255,255,0.6)' : colors.mutedForeground },
          ]}
        >
          {formatShortDate(message.timestamp)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  wrapperSent: {
    alignItems: 'flex-end',
  },
  wrapperReceived: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 3,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 4,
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
  time: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    alignSelf: 'flex-end',
  },
  systemContainer: {
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  systemText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
});

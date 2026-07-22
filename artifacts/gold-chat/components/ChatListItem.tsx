import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Chat } from '@/types';
import { formatShortDate, getInitials } from '@/utils/gold';
import { VerifiedBadge } from './VerifiedBadge';

interface Props {
  chat: Chat;
  onPress: () => void;
}

/** Deterministic avatar color from contact name */
function avatarColor(name: string): string {
  const palette = ['#B5860D', '#7B5E2A', '#8B4513', '#A0522D', '#6B4226', '#9B7B3C', '#8B6914'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash + name.charCodeAt(i)) % palette.length;
  return palette[hash];
}

export function ChatListItem({ chat, onPress }: Props) {
  const colors = useColors();
  const initials = getInitials(chat.contactName);
  const bgColor = avatarColor(chat.contactName);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: pressed ? colors.secondary : colors.card },
      ]}
      onPress={onPress}
    >
      {/* Avatar */}
      <View style={[styles.avatarWrap, { backgroundColor: bgColor }]}>
        <Text style={styles.initials}>{initials}</Text>
        {chat.contactVerified && (
          <View style={[styles.verifiedDot, { backgroundColor: colors.background }]}>
            <MaterialIcons name="verified" size={13} color={colors.accent} />
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Top row: name + time */}
        <View style={styles.topRow}>
          <Text style={[styles.time, { color: colors.mutedForeground }]}>
            {chat.lastMessageTime ? formatShortDate(chat.lastMessageTime) : ''}
          </Text>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
              {chat.contactName}
            </Text>
            {chat.contactVerified && <VerifiedBadge size={14} />}
          </View>
        </View>

        {/* Bottom row: last message + unread badge */}
        <View style={styles.bottomRow}>
          <View style={styles.rightSide}>
            {/* Unread badge */}
            {chat.unreadCount > 0 && (
              <View style={[styles.unreadBadge, { backgroundColor: colors.accent }]}>
                <Text style={styles.unreadText}>
                  {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
                </Text>
              </View>
            )}
          </View>

          {/* Last message preview */}
          <View style={styles.lastMsgRow}>
            {/* Delivery tick for sent messages */}
            {chat.lastMessageStatus === 'read' ? (
              <MaterialIcons name="done-all" size={14} color={colors.accent} />
            ) : chat.lastMessageStatus === 'delivered' ? (
              <MaterialIcons name="done-all" size={14} color={colors.mutedForeground} />
            ) : chat.lastMessageStatus === 'sent' ? (
              <MaterialIcons name="done" size={14} color={colors.mutedForeground} />
            ) : null}
            <Text
              style={[
                styles.lastMessage,
                { color: colors.mutedForeground },
                chat.unreadCount > 0 && {
                  color: colors.foreground,
                  fontFamily: 'Inter_600SemiBold',
                },
              ]}
              numberOfLines={1}
            >
              {chat.lastMessage ?? 'ابدأ المحادثة'}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 12,
  },
  avatarWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  verifiedDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    borderRadius: 9,
    padding: 1,
  },
  content: { flex: 1, gap: 5 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    flex: 1,
    textAlign: 'right',
  },
  time: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginLeft: 6,
    flexShrink: 0,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMsgRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  lastMessage: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    flex: 1,
    textAlign: 'right',
  },
  rightSide: {
    alignItems: 'flex-start',
    marginLeft: 6,
  },
  unreadBadge: {
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
  },
});

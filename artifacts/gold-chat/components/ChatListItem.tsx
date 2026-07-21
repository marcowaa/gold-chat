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

export function ChatListItem({ chat, onPress }: Props) {
  const colors = useColors();
  const initials = getInitials(chat.contactName);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: pressed ? colors.secondary : colors.card },
      ]}
      onPress={onPress}
    >
      <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
        <Text style={styles.initials}>{initials}</Text>
        {chat.contactVerified && (
          <View style={[styles.badge, { backgroundColor: colors.background }]}>
            <MaterialIcons name="verified" size={12} color={colors.accent} />
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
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

        <View style={styles.footer}>
          {chat.unreadCount > 0 && (
            <View style={[styles.unreadBadge, { backgroundColor: colors.accent }]}>
              <Text style={styles.unreadText}>{chat.unreadCount}</Text>
            </View>
          )}
          <Text
            style={[
              styles.lastMessage,
              { color: colors.mutedForeground },
              chat.unreadCount > 0 && { color: colors.foreground, fontFamily: 'Inter_600SemiBold' },
            ]}
            numberOfLines={1}
          >
            {chat.lastMessage ?? 'ابدأ المحادثة'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
  },
  badge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderRadius: 8,
    padding: 1,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  header: {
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
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    flex: 1,
    textAlign: 'right',
  },
  unreadBadge: {
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    marginLeft: 8,
  },
  unreadText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
  },
});

import {
  HashtagAccount,
  HashtagEntry,
  HashtagEntryDirection,
  HashtagEntryType,
  Comment,
} from '@/types';
import { generateId } from './id';
import { calculateHashtagTotals } from './gold';

// ============================================================================
// Parse hashtag from text
// ============================================================================

export function parseHashtag(text: string): string | null {
  const match = text.match(/#([\u0600-\u06FF\w]+)/);
  return match ? match[1] : null;
}

export function isHashtagInput(text: string): boolean {
  return text.trim().startsWith('#');
}

// ============================================================================
// Hashtag account operations
// ============================================================================

export function createHashtagAccount(
  chatId: string,
  tag: string,
  creatorId: string,
): HashtagAccount {
  return {
    id: generateId(),
    chatId,
    tag,
    creatorId,
    createdAt: Date.now(),
    entries: [],
    comments: [],
    status: 'active',
  };
}

export function addHashtagEntry(
  account: HashtagAccount,
  type: HashtagEntryType,
  description: string,
  amount: number,
  direction: HashtagEntryDirection,
  createdBy: string,
  photoUri?: string,
): HashtagAccount {
  const entry: HashtagEntry = {
    id: generateId(),
    hashtagId: account.id,
    type,
    description,
    amount,
    direction,
    createdBy,
    createdAt: Date.now(),
    comments: [],
    photoUri,
  };
  return { ...account, entries: [...account.entries, entry] };
}

export function addHashtagComment<T extends { comments: Comment[] }>(
  target: T,
  text: string,
  createdBy: string,
): T {
  const comment: Comment = {
    id: generateId(),
    text,
    createdBy,
    createdAt: Date.now(),
  };
  return { ...target, comments: [...target.comments, comment] };
}

export function settleHashtagAccount(account: HashtagAccount): HashtagAccount {
  return { ...account, status: 'settled' };
}

// ============================================================================
// Hashtag account queries
// ============================================================================

export function getHashtagTotals(account: HashtagAccount) {
  return calculateHashtagTotals(account.entries);
}

export function getAccountHashtagsForChat(
  hashtags: HashtagAccount[],
  chatId: string,
): HashtagAccount[] {
  return hashtags.filter(h => h.chatId === chatId);
}

export function getHashtagsByTag(
  hashtags: HashtagAccount[],
  chatId: string,
  tag: string,
): HashtagAccount[] {
  return hashtags.filter(h => h.chatId === chatId && h.tag === tag);
}

export function getUniqueTags(hashtags: HashtagAccount[], chatId: string): string[] {
  const tags = hashtags
    .filter(h => h.chatId === chatId)
    .map(h => h.tag);
  return [...new Set(tags)];
}

// ============================================================================
// Entry helpers
// ============================================================================

export function getEntryLabel(entry: HashtagEntry): string {
  return entry.type === 'invoice' ? 'فاتورة' : 'دفعة';
}

export function getEntryDirectionLabel(direction: HashtagEntryDirection): string {
  return direction === 'debit' ? 'مدين' : 'دائن';
}

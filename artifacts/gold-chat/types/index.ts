// ============================================================================
// User & Contact Types
// ============================================================================

export type UserType = 'businessman' | 'gold_trader' | 'gold_buyer';
export type GoldKarat = '18k' | '21k' | '24k';
export type TransactionStatus = 'purchased' | 'returned' | 'resold';
export type MessageType = 'text' | 'hashtag' | 'invoice' | 'payment' | 'system' | 'gold_purchase' | 'transaction' | 'day-separator';
export type MessageStatus = 'sent' | 'delivered' | 'read';
export type HashtagStatus = 'active' | 'settled';
export type HashtagEntryType = 'invoice' | 'payment';
export type HashtagEntryDirection = 'debit' | 'credit';
export type ProjectType = 'construction' | 'finishing' | 'contracting' | 'other';

// ============================================================================
// User
// ============================================================================

export interface User {
  id: string;
  name: string;
  phone: string;
  username: string;          // @username (Telegram-style) — used in groups only
  type: UserType;
  isVerified: boolean;
  createdAt: number;
}

// ============================================================================
// Contact
// ============================================================================

export interface Contact {
  id: string;
  name: string;
  phone: string;
  username?: string;         // optional — only if contact has an account
  type: UserType;
  isVerified: boolean;
  /** whether this contact was imported from phone contacts */
  fromPhoneBook?: boolean;
}

// ============================================================================
// Chat
// ============================================================================

export interface Chat {
  id: string;
  contactId: string;
  contactName: string;
  contactType: UserType;
  contactVerified: boolean;
  lastMessage?: string;
  lastMessageTime?: number;
  lastMessageStatus?: MessageStatus;
  lastMessageSenderId?: string;
  /** @deprecated alias for lastMessageSenderId */
  lastMessageSender?: string;
  unreadCount: number;
  createdAt: number;
}

// ============================================================================
// Message
// ============================================================================

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  type: MessageType;
  content: string;
  transactionId?: string;
  hashtagId?: string;
  timestamp: number;
  status?: MessageStatus;
  /** @deprecated alias for content */
  text?: string;
  /** @deprecated alias for timestamp */
  createdAt?: number;
}

// ============================================================================
// Transaction (gold — kept for existing gold flow)
// ============================================================================

export interface Transaction {
  id: string;
  chatId: string;
  currentUserId: string;
  currentUserName: string;
  currentUserType: UserType;
  contactId: string;
  contactName: string;
  goldKarat: GoldKarat;
  goldType: string;
  weight: number;
  pricePerGram: number;
  manufacturingCostPerGram: number;
  totalGoldPrice: number;
  totalManufacturing: number;
  totalPrice: number;
  traderCostPerGram?: number;
  profit?: number;
  photoUri?: string;
  timestamp: number;
  status: TransactionStatus;
  originalTransactionId?: string;
  notes?: string;
  // ---- backward-compat aliases used by old screens ----
  /** @deprecated alias for goldKarat */
  karat?: string;
  /** @deprecated alias for timestamp */
  createdAt?: number;
  /** @deprecated alias for manufacturingCostPerGram total */
  mfgCost?: number;
}

// ============================================================================
// Comment — reusable for hashtags, entries, invoices
// ============================================================================

export interface Comment {
  id: string;
  text: string;
  createdBy: string;
  createdAt: number;
}

// ============================================================================
// Chat Account — حسبات متعددة لكل محادثة
// ============================================================================

export interface ChatAccount {
  id: string;
  chatId: string;
  name: string;              // اسم الحساب (مثال: "حساب الرمل"، "حساب الأسمنت")
  creatorId: string;
  createdAt: number;
  hashtags: HashtagAccount[];
  comments: Comment[];
  status: 'active' | 'settled';
}

// ============================================================================
// Hashtag System
// ============================================================================

export interface HashtagEntry {
  id: string;
  hashtagId: string;
  type: HashtagEntryType;
  description: string;
  amount: number;
  direction: HashtagEntryDirection;
  createdBy: string;
  createdAt: number;
  comments: Comment[];
  photoUri?: string;
  /** which account(s) this entry belongs to */
  accountIds?: string[];
}

export interface HashtagAccount {
  id: string;
  chatId: string;
  accountId: string;         // يربط الهاشتاج بحساب معين
  tag: string;
  creatorId: string;
  createdAt: number;
  entries: HashtagEntry[];
  comments: Comment[];
  status: HashtagStatus;
}

// ============================================================================
// Work Groups & Projects
// ============================================================================

export interface GroupMember {
  id: string;
  userId: string;
  username: string;          // displayed in groups (NOT real name)
  roleLabel: string;        // "مهندس مدني"، "كهربائي"
  addedAt: number;
}

export interface WorkGroup {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  parentGroupId?: string;
  members: GroupMember[];
  createdAt: number;
}

export interface Project {
  id: string;
  name: string;
  workGroupId: string;
  type: ProjectType;
  estimatedCapital: number;
  totalExpenses: number;
  totalIncome: number;
  createdAt: number;
}

// ============================================================================
// Gold Savings (مدخرات ذهبي)
// ============================================================================

export interface GoldManufacturer {
  id: string;
  name: string;
  defaultManufacturingCost: number;
  createdAt: number;
}

export interface GoldPurchase {
  id: string;
  buyerId: string;
  traderHashtag: string;
  traderConfirmed: boolean;
  photoUri: string;
  extractedWeight: number;
  manuallyEdited: boolean;
  karat: GoldKarat;
  pricePerGram: number;
  currentPricePerGram: number;
  manufacturer: string;
  manufacturingCost: number;
  stampDuty: number;
  totalPaid: number;
  currentValue: number;
  profitLoss: number;
  profitLossPercent: number;
  status: 'purchased' | 'returned';
  createdAt: number;
}

// ============================================================================
// Gold Prices
// ============================================================================

export interface GoldPrices {
  '18k': number;
  '21k': number;
  '24k': number;
  updatedAt: number;
  [key: string]: number | undefined;
}

export type UserType = 'trader' | 'customer';
export type GoldKarat = '18k' | '21k' | '24k';
export type TransactionStatus = 'purchased' | 'returned' | 'resold';
export type MessageType = 'text' | 'gold_purchase' | 'system';
export type MessageStatus = 'sent' | 'delivered' | 'read';

export interface User {
  id: string;
  name: string;
  phone: string;
  type: UserType;
  isVerified: boolean;
  createdAt: number;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  type: UserType;
  isVerified: boolean;
}

export interface Chat {
  id: string;
  contactId: string;
  contactName: string;
  contactType: UserType;
  contactVerified: boolean;
  lastMessage?: string;
  lastMessageTime?: number;
  lastMessageStatus?: MessageStatus;
  unreadCount: number;
  createdAt: number;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  type: MessageType;
  content: string;
  transactionId?: string;
  timestamp: number;
  /** Only present on messages sent by the local user */
  status?: MessageStatus;
}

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
  /** Trader-only private field — never shared */
  traderCostPerGram?: number;
  /** Trader-only private field — never shared */
  profit?: number;
  photoUri?: string;
  timestamp: number;
  status: TransactionStatus;
  originalTransactionId?: string;
  notes?: string;
}

export interface GoldPrices {
  '18k': number;
  '21k': number;
  '24k': number;
  updatedAt: number;
}

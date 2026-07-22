import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Chat, Contact, GoldPrices, Message, Transaction, User } from '@/types';
import { DEFAULT_GOLD_PRICES } from '@/utils/gold';
import { generateId } from '@/utils/id';
import { getItem, setItem, StorageKeys } from '@/utils/storage';

interface AppContextType {
  user: User | null;
  contacts: Contact[];
  chats: Chat[];
  messages: Record<string, Message[]>;
  transactions: Transaction[];
  goldPrices: GoldPrices;
  isLoading: boolean;
  setUser: (user: User) => Promise<void>;
  logout: () => Promise<void>;
  addContact: (contact: Omit<Contact, 'id'>) => Promise<Contact>;
  createChat: (contact: Contact) => Promise<Chat>;
  sendMessage: (
    chatId: string,
    senderId: string,
    senderName: string,
    type: Message['type'],
    content: string,
    transactionId?: string,
  ) => Promise<Message>;
  addTransaction: (transactionData: Omit<Transaction, 'id'>) => Promise<Transaction>;
  updateTransactionStatus: (transactionId: string, status: Transaction['status']) => Promise<void>;
  updateGoldPrices: (prices: Partial<GoldPrices>) => Promise<void>;
  markChatRead: (chatId: string) => Promise<void>;
  getChatById: (chatId: string) => Chat | undefined;
  getTransactionById: (id: string) => Transaction | undefined;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goldPrices, setGoldPricesState] = useState<GoldPrices>(DEFAULT_GOLD_PRICES);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [u, c, ch, m, t, gp] = await Promise.all([
        getItem<User>(StorageKeys.USER),
        getItem<Contact[]>(StorageKeys.CONTACTS),
        getItem<Chat[]>(StorageKeys.CHATS),
        getItem<Record<string, Message[]>>(StorageKeys.MESSAGES),
        getItem<Transaction[]>(StorageKeys.TRANSACTIONS),
        getItem<GoldPrices>(StorageKeys.GOLD_PRICES),
      ]);
      if (u) setUserState(u);
      if (c) setContacts(c);
      if (ch) setChats(ch);
      if (m) setMessages(m);
      if (t) setTransactions(t);
      if (gp) setGoldPricesState(gp);
      setIsLoading(false);
    }
    load();
  }, []);

  const setUser = useCallback(async (newUser: User) => {
    setUserState(newUser);
    await setItem(StorageKeys.USER, newUser);
  }, []);

  const logout = useCallback(async () => {
    setUserState(null);
    setContacts([]);
    setChats([]);
    setMessages({});
    setTransactions([]);
    setGoldPricesState(DEFAULT_GOLD_PRICES);
    await Promise.all([
      setItem(StorageKeys.USER, null),
      setItem(StorageKeys.CONTACTS, []),
      setItem(StorageKeys.CHATS, []),
      setItem(StorageKeys.MESSAGES, {}),
      setItem(StorageKeys.TRANSACTIONS, []),
    ]);
  }, []);

  const addContact = useCallback(
    async (contact: Omit<Contact, 'id'>): Promise<Contact> => {
      const newContact: Contact = { ...contact, id: generateId() };
      const updated = [...contacts, newContact];
      setContacts(updated);
      await setItem(StorageKeys.CONTACTS, updated);
      return newContact;
    },
    [contacts],
  );

  const createChat = useCallback(
    async (contact: Contact): Promise<Chat> => {
      const existing = chats.find((c) => c.contactId === contact.id);
      if (existing) return existing;
      const newChat: Chat = {
        id: generateId(),
        contactId: contact.id,
        contactName: contact.name,
        contactType: contact.type,
        contactVerified: contact.isVerified,
        unreadCount: 0,
        createdAt: Date.now(),
      };
      const updated = [newChat, ...chats];
      setChats(updated);
      await setItem(StorageKeys.CHATS, updated);
      return newChat;
    },
    [chats],
  );

  const sendMessage = useCallback(
    async (
      chatId: string,
      senderId: string,
      senderName: string,
      type: Message['type'],
      content: string,
      transactionId?: string,
    ): Promise<Message> => {
      const msg: Message = {
        id: generateId(),
        chatId,
        senderId,
        senderName,
        type,
        content,
        transactionId,
        timestamp: Date.now(),
        status: 'sent',
      };
      const chatMsgs = messages[chatId] ?? [];
      const updatedMessages = {
        ...messages,
        [chatId]: [msg, ...chatMsgs],
      };
      setMessages(updatedMessages);
      await setItem(StorageKeys.MESSAGES, updatedMessages);

      const updatedChats = chats
        .map((c) =>
          c.id === chatId
            ? {
                ...c,
                lastMessage: content,
                lastMessageTime: msg.timestamp,
                lastMessageStatus: 'sent' as const,
              }
            : c,
        )
        .sort((a, b) => (b.lastMessageTime ?? 0) - (a.lastMessageTime ?? 0));
      setChats(updatedChats);
      await setItem(StorageKeys.CHATS, updatedChats);
      return msg;
    },
    [messages, chats],
  );

  const addTransaction = useCallback(
    async (transactionData: Omit<Transaction, 'id'>): Promise<Transaction> => {
      const transaction: Transaction = { ...transactionData, id: generateId() };
      const updated = [...transactions, transaction];
      setTransactions(updated);
      await setItem(StorageKeys.TRANSACTIONS, updated);
      return transaction;
    },
    [transactions],
  );

  const updateTransactionStatus = useCallback(
    async (transactionId: string, status: Transaction['status']) => {
      const updated = transactions.map((t) =>
        t.id === transactionId ? { ...t, status } : t,
      );
      setTransactions(updated);
      await setItem(StorageKeys.TRANSACTIONS, updated);
    },
    [transactions],
  );

  const updateGoldPrices = useCallback(
    async (prices: Partial<GoldPrices>) => {
      const updated = { ...goldPrices, ...prices, updatedAt: Date.now() };
      setGoldPricesState(updated);
      await setItem(StorageKeys.GOLD_PRICES, updated);
    },
    [goldPrices],
  );

  const markChatRead = useCallback(
    async (chatId: string) => {
      const updatedChats = chats.map((c) =>
        c.id === chatId ? { ...c, unreadCount: 0 } : c,
      );
      setChats(updatedChats);
      await setItem(StorageKeys.CHATS, updatedChats);
    },
    [chats],
  );

  const getChatById = useCallback(
    (chatId: string) => chats.find((c) => c.id === chatId),
    [chats],
  );

  const getTransactionById = useCallback(
    (id: string) => transactions.find((t) => t.id === id),
    [transactions],
  );

  return (
    <AppContext.Provider
      value={{
        user,
        contacts,
        chats,
        messages,
        transactions,
        goldPrices,
        isLoading,
        setUser,
        logout,
        addContact,
        createChat,
        sendMessage,
        addTransaction,
        updateTransactionStatus,
        updateGoldPrices,
        markChatRead,
        getChatById,
        getTransactionById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

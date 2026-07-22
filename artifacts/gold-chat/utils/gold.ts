import { GoldKarat, GoldPrices, TransactionStatus } from '@/types';

export const DEFAULT_GOLD_PRICES: GoldPrices = {
  '18k': 3200,
  '21k': 3750,
  '24k': 4300,
  updatedAt: Date.now(),
};

export const GOLD_TYPES = [
  'خاتم', 'سوار', 'قلادة', 'أقراط', 'دبلة', 'تعليقة', 'حلقة', 'كوليه', 'غوايش', 'أخرى',
];

export const KARAT_LABELS: Record<GoldKarat, string> = {
  '18k': 'عيار 18',
  '21k': 'عيار 21',
  '24k': 'عيار 24',
};

export function calculateGoldPrice(params: {
  weight: number;
  pricePerGram: number;
  manufacturingCostPerGram: number;
}) {
  const { weight, pricePerGram, manufacturingCostPerGram } = params;
  const totalGoldPrice = weight * pricePerGram;
  const totalManufacturing = weight * manufacturingCostPerGram;
  const totalPrice = totalGoldPrice + totalManufacturing;
  return { totalGoldPrice, totalManufacturing, totalPrice };
}

export function formatCurrency(amount: number): string {
  return `${amount.toLocaleString('ar-EG', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ج.م`;
}

export function formatWeight(weight: number): string {
  return `${weight} جم`;
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) {
    return date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'أمس';
  } else if (diffDays < 7) {
    return date.toLocaleDateString('ar-EG', { weekday: 'long' });
  }
  return date.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' });
}

export function getStatusLabel(status: TransactionStatus): string {
  switch (status) {
    case 'purchased': return 'مشترى';
    case 'returned': return 'مُرجَع';
    case 'resold': return 'مُعاد بيعه';
  }
}

export function getStatusColor(status: TransactionStatus): string {
  switch (status) {
    case 'purchased': return '#22C55E';
    case 'returned': return '#EF4444';
    case 'resold': return '#3B82F6';
  }
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('');
}

/** HH:MM only — used inside message bubbles */
export function formatShortTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Label for date separators inside the chat */
export function formatDaySeparator(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / 86_400_000);
  if (diffDays === 0) return 'اليوم';
  if (diffDays === 1) return 'أمس';
  if (diffDays < 7) return date.toLocaleDateString('ar-EG', { weekday: 'long' });
  return date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Key string YYYY-MM-DD for grouping messages by day */
export function dayKey(timestamp: number): string {
  const d = new Date(timestamp);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

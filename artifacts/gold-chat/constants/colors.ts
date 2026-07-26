// constants/colors.ts
export const Colors = {
  // Base
  background: '#FAF7F2',        // warm off-white main bg
  surface: '#FFFFFF',           // cards, bubbles
  surfaceAlt: '#F5EFE6',        // slight warm tint

  // Brand
  primary: '#3D2B1F',           // dark espresso brown (headers, tab bar)
  accent: '#C9A84C',            // refined gold
  accentLight: '#F0E0A8',       // light gold tint
  accentDark: '#9E7A28',        // deep gold for pressed states

  // Chat bubbles
  sentBubble: '#C9A84C',
  sentBubbleText: '#FFFFFF',
  receivedBubble: '#FFFFFF',
  receivedBubbleText: '#1A1A1A',
  systemMessage: '#EDE0C4',     // day separator bg

  // Text hierarchy
  textPrimary: '#1A1A1A',
  textSecondary: '#6B6B6B',
  textMuted: '#9E9E9E',
  textInverse: '#FFFFFF',

  // Status
  success: '#2E7D32',
  successLight: '#E8F5E9',
  warning: '#E65100',
  warningLight: '#FFF3E0',
  error: '#C62828',
  errorLight: '#FFEBEE',
  info: '#1565C0',
  infoLight: '#E3F2FD',

  // Transaction status colors
  purchased: '#1565C0',
  purchasedBg: '#E3F2FD',
  returned: '#E65100',
  returnedBg: '#FFF3E0',
  resold: '#2E7D32',
  resoldBg: '#E8F5E9',

  // UI elements
  border: '#E8DDD0',
  borderLight: '#F0EAE2',
  divider: '#EDE0C4',
  shadow: '#3D2B1F',

  // Tab bar
  tabBar: '#3D2B1F',
  tabBarActive: '#C9A84C',
  tabBarInactive: '#8C6B52',

  // Input
  inputBg: '#F5EFE6',
  inputBorder: '#DDD0C0',
  inputText: '#1A1A1A',
  placeholder: '#A89580',

  // Avatar colors (deterministic palette)
  avatarPalette: [
    '#8B4513', '#A0522D', '#CD853F', '#D2691E',
    '#6B4226', '#9E6B3A', '#7B5B3A', '#5C3317',
    '#B8860B', '#DAA520', '#C19A6B', '#8B7355',
  ],

  // Profit/financial
  profit: '#2E7D32',
  profitBg: '#E8F5E9',
  loss: '#C62828',
  lossBg: '#FFEBEE',
  neutral: '#5D4037',
  neutralBg: '#EFEBE9',

  // Aliases for old template code (new-chat, +not-found)
  header: '#3D2B1F',
  headerText: '#FFFFFF',
  foreground: '#1A1A1A',
  secondary: '#F5EFE6',
  card: '#FFFFFF',
  muted: '#9E9E9E',
  mutedForeground: '#9E9E9E',
};

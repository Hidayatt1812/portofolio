// Palette mirrors mht-three.vercel.app — dark gray + blue accent
export const Colors = {
  // Primary blue (Tailwind blue-600)
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  primaryDark: '#1D4ED8',
  secondary: '#0EA5E9',
  accent: '#06B6D4',
  gold: '#F59E0B',
  success: '#10B981',
  danger: '#EF4444',

  // Backgrounds (Tailwind gray-950 → gray-800)
  background: '#030712',   // ~gray-950
  surface: '#111827',      // gray-900
  card: '#1F2937',         // gray-800
  cardBorder: '#374151',   // gray-700
  overlay: 'rgba(37,99,235,0.10)',

  // Text (Tailwind gray scale)
  textPrimary: '#F3F4F6',   // gray-100
  textSecondary: '#D1D5DB', // gray-300
  textMuted: '#9CA3AF',     // gray-400
  textDim: '#6B7280',       // gray-500

  // Tab bar
  tabBar: '#0B0F1A',
  tabBarBorder: '#1F2937',

  // Accent colors per skill category / project
  blue: '#2563EB',
  cyan: '#06B6D4',
  emerald: '#10B981',
  amber: '#F59E0B',
  rose: '#F43F5E',
  violet: '#7C3AED',
  orange: '#F97316',

  // Legacy compat for useThemeColor hook
  light: {
    text: '#F3F4F6',
    background: '#030712',
    tint: '#2563EB',
    icon: '#9CA3AF',
    tabIconDefault: '#6B7280',
    tabIconSelected: '#2563EB',
  },
  dark: {
    text: '#F3F4F6',
    background: '#030712',
    tint: '#2563EB',
    icon: '#9CA3AF',
    tabIconDefault: '#6B7280',
    tabIconSelected: '#2563EB',
  },
};

// Inter font family constants — use these in StyleSheet for explicit weight control
export const Fonts = {
  thin: 'Inter_300Light',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
  black: 'Inter_900Black',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
};

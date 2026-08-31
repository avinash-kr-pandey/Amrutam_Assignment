export const lightTheme = {
  primary: '#185E4E',
  primaryLight: '#D2E8E3',
  secondary: '#E8A34F',
  background: '#F7F9F8',
  surface: '#FFFFFF',
  text: '#1F2937',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  info: '#3B82F6',
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
};

export const darkTheme = {
  primary: '#34D399',
  primaryLight: '#185E4E',
  secondary: '#F59E0B',
  background: '#121212',
  surface: '#1E1E1E',
  text: '#F9FAFB',
  textSecondary: '#9CA3AF',
  border: '#374151',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  info: '#3B82F6',
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
};

export type ThemeColors = typeof lightTheme;
export type ThemeMode = 'light' | 'dark';
export type Theme = {
  dark: boolean;
  colors: ThemeColors;
};
export const themes = {
  light: { dark: false, colors: lightTheme },
  dark: { dark: true, colors: darkTheme },
};
export type AppTheme = Theme;

export const theme = {
  colors: {
    background: '#f8fafc',
    backgroundDark: '#0f172a',
    surface: '#ffffff',
    surfaceElevated: '#ffffff',
    surfaceMuted: '#f8fafc',
    border: '#e2e8f0',
    borderLight: '#f1f5f9',
    primary: '#667eea',
    primaryDark: '#5a6acf',
    primaryLight: '#818cf8',
    secondary: '#f093fb',
    accent: '#4facfe',
    success: '#10b981',
    successLight: '#34d399',
    warning: '#f59e0b',
    warningLight: '#fbbf24',
    info: '#3b82f6',
    infoLight: '#60a5fa',
    purple: '#8b5cf6',
    purpleLight: '#a78bfa',
    textPrimary: '#0f172a',
    textSecondary: '#475569',
    textTertiary: '#94a3b8',
    textInverse: '#ffffff',
    danger: '#ef4444',
    dangerLight: '#f87171',
  },
  gradients: {
    primary: ['#667eea', '#764ba2'],
    secondary: ['#f093fb', '#f5576c'],
    success: ['#11998e', '#38ef7d'],
    warning: ['#ffecd2', '#fcb69f'],
    info: ['#4facfe', '#00f2fe'],
    purple: ['#a8edea', '#fed6e3'],
    sunset: ['#ff9a9e', '#fecfef'],
    ocean: ['#667eea', '#764ba2'],
    forest: ['#134e5e', '#71b280'],
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
  },
  shadow: {
    card: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    raised: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 12,
      elevation: 6,
    }
  }
} as const;

export type AppTheme = typeof theme;




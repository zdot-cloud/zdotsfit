export type TabOrbKey = 'home' | 'train' | 'track' | 'eat' | 'stats';

export interface ThemePalette {
  mode: 'dark' | 'light';
  bg: string;
  bgSubtle: string;
  surface: string;
  surfaceElevated: string;
  surfacePressed: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  emerald: string;
  emeraldSoft: string;
  sky: string;
  skySoft: string;
  amber: string;
  amberSoft: string;
  rose: string;
  roseSoft: string;
  violet: string;
  violetSoft: string;
  // Floating Liquid Frosted Nav tokens (matched to liquid_frosted_floating_bottom_nav.html)
  glassNavBg: string;
  glassNavBorder: string;
  glassNavTopRim: string;
  glassNavShadow: string;
  liquidIndicatorBg: string;
  liquidIndicatorBorder: string;
  navActiveText: string;
  navInactiveText: string;
  blurTint: 'dark' | 'light';
  blurIntensity: number;
  orbs: Record<TabOrbKey, [string, string, string]>;
}

export const DARK_PALETTE: ThemePalette = {
  mode: 'dark',
  bg: '#000000',
  bgSubtle: '#050507',
  surface: 'rgba(255, 255, 255, 0.036)',
  surfaceElevated: 'rgba(255, 255, 255, 0.062)',
  surfacePressed: 'rgba(255, 255, 255, 0.095)',
  border: 'rgba(255, 255, 255, 0.088)',
  borderStrong: 'rgba(255, 255, 255, 0.15)',
  textPrimary: '#F4F4F5',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',
  accent: '#818CF8',
  accentSoft: 'rgba(99, 102, 241, 0.16)',
  accentBorder: 'rgba(129, 140, 248, 0.28)',
  emerald: '#34D399',
  emeraldSoft: 'rgba(16, 185, 129, 0.15)',
  sky: '#38BDF8',
  skySoft: 'rgba(14, 165, 233, 0.15)',
  amber: '#FBBF24',
  amberSoft: 'rgba(245, 158, 11, 0.15)',
  rose: '#FB7185',
  roseSoft: 'rgba(244, 63, 94, 0.15)',
  violet: '#A78BFA',
  violetSoft: 'rgba(139, 92, 246, 0.16)',
  glassNavBg: 'rgba(10, 10, 12, 0.80)',
  glassNavBorder: 'rgba(255, 255, 255, 0.11)',
  glassNavTopRim: 'rgba(255, 255, 255, 0.16)',
  glassNavShadow: '#000000',
  liquidIndicatorBg: 'rgba(255, 255, 255, 0.14)',
  liquidIndicatorBorder: 'rgba(255, 255, 255, 0.15)',
  navActiveText: '#FFFFFF',
  navInactiveText: '#9CA3AF',
  blurTint: 'dark',
  blurIntensity: 48,
  orbs: {
    home: ['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.10)', 'rgba(14, 165, 233, 0.06)'],
    train: ['rgba(16, 185, 129, 0.14)', 'rgba(20, 184, 166, 0.09)', 'rgba(99, 102, 241, 0.05)'],
    track: ['rgba(14, 165, 233, 0.15)', 'rgba(20, 184, 166, 0.09)', 'rgba(56, 189, 248, 0.05)'],
    eat: ['rgba(245, 158, 11, 0.14)', 'rgba(244, 63, 94, 0.09)', 'rgba(251, 191, 36, 0.05)'],
    stats: ['rgba(217, 70, 239, 0.14)', 'rgba(99, 102, 241, 0.10)', 'rgba(139, 92, 246, 0.06)'],
  },
};

export const LIGHT_PALETTE: ThemePalette = {
  mode: 'light',
  bg: '#F4F5F8',
  bgSubtle: '#ECEEF3',
  surface: 'rgba(255, 255, 255, 0.72)',
  surfaceElevated: 'rgba(255, 255, 255, 0.88)',
  surfacePressed: 'rgba(15, 23, 42, 0.06)',
  border: 'rgba(15, 23, 42, 0.075)',
  borderStrong: 'rgba(15, 23, 42, 0.14)',
  textPrimary: '#09090B',
  textSecondary: '#52525B',
  textMuted: '#71717A',
  accent: '#4F46E5',
  accentSoft: 'rgba(79, 70, 229, 0.10)',
  accentBorder: 'rgba(79, 70, 229, 0.20)',
  emerald: '#059669',
  emeraldSoft: 'rgba(5, 150, 105, 0.11)',
  sky: '#0284C7',
  skySoft: 'rgba(2, 132, 199, 0.11)',
  amber: '#D97706',
  amberSoft: 'rgba(217, 119, 6, 0.11)',
  rose: '#E11D48',
  roseSoft: 'rgba(225, 29, 72, 0.10)',
  violet: '#7C3AED',
  violetSoft: 'rgba(124, 58, 237, 0.10)',
  glassNavBg: 'rgba(255, 255, 255, 0.76)',
  glassNavBorder: 'rgba(15, 23, 42, 0.09)',
  glassNavTopRim: 'rgba(255, 255, 255, 0.95)',
  glassNavShadow: '#0F172A',
  liquidIndicatorBg: 'rgba(15, 23, 42, 0.085)',
  liquidIndicatorBorder: 'rgba(15, 23, 42, 0.08)',
  navActiveText: '#09090B',
  navInactiveText: '#71717A',
  blurTint: 'light',
  blurIntensity: 55,
  orbs: {
    home: ['rgba(99, 102, 241, 0.14)', 'rgba(139, 92, 246, 0.11)', 'rgba(14, 165, 233, 0.09)'],
    train: ['rgba(16, 185, 129, 0.14)', 'rgba(20, 184, 166, 0.11)', 'rgba(99, 102, 241, 0.08)'],
    track: ['rgba(14, 165, 233, 0.15)', 'rgba(20, 184, 166, 0.11)', 'rgba(56, 189, 248, 0.09)'],
    eat: ['rgba(245, 158, 11, 0.13)', 'rgba(244, 63, 94, 0.10)', 'rgba(251, 191, 36, 0.08)'],
    stats: ['rgba(217, 70, 239, 0.13)', 'rgba(99, 102, 241, 0.12)', 'rgba(139, 92, 246, 0.09)'],
  },
};

export const RADIUS = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 28,
  pill: 9999,
};

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
  xl: 28,
};

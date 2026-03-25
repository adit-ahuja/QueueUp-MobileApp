// QueueUp — Design Tokens
// Lavender theme matching the HTML reference designs

export const COLORS = {
  // Lavender ramp
  lav50:  '#F5F3FF',
  lav100: '#EDE9FE',
  lav200: '#DDD6FE',
  lav300: '#C4B5FD',
  lav400: '#A78BFA',
  lav500: '#8B5CF6',
  lav600: '#7C3AED',
  lav700: '#6D28D9',
  lav800: '#5B21B6',
  lav900: '#4C1D95',

  // Semantic
  green:       '#10B981',
  greenLight:  '#D1FAE5',
  greenDark:   '#065F46',
  orange:      '#F59E0B',
  orangeLight: '#FEF3C7',
  orangeDark:  '#92400E',
  red:         '#EF4444',
  redLight:    '#FEE2E2',

  // Grays
  gray50:  '#F8F7FF',
  gray100: '#F1EFFD',
  gray200: '#E4E1F8',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray700: '#374151',

  // Base
  text:       '#1C1B2E',
  textMuted:  '#6B7280',
  white:      '#FFFFFF',
  background: '#F8F7FF',
};

export const FONTS = {
  regular:  'System',
  medium:   'System',
  semibold: 'System',
  bold:     'System',
};

export const FONT_SIZES = {
  xs:   11,
  sm:   12,
  base: 14,
  md:   15,
  lg:   16,
  xl:   18,
  xxl:  20,
  h3:   22,
  h2:   26,
  h1:   30,
};

export const SPACING = {
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  20,
  xxl: 28,
  xxxl:40,
};

export const RADIUS = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  24,
  full: 999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#8B5CF6',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  md: {
    shadowColor: '#8B5CF6',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  lg: {
    shadowColor: '#8B5CF6',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
};

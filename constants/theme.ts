/**
 * PowPlan Theme Configuration
 * 
 * Design principles:
 * - Mobile-first, outdoor-friendly
 * - Large, touch-friendly elements
 * - High contrast for visibility
 * - Battery-efficient (minimal animations)
 * - Snow/cold weather inspired palette
 */

export const theme = {
  colors: {
    // Primary brand color - Cool sky blue (inspired by mountain skies)
    primary: '#4A90E2',
    primaryDark: '#357ABD',
    primaryLight: '#6BA3E8',
    
    // Background colors - Frosty whites and cool grays (snow-inspired)
    background: '#FAFBFC', // Very light cool gray-white (fresh snow)
    backgroundSecondary: '#F5F7FA', // Light cool gray (snow shadow)
    backgroundTertiary: '#E8ECF1', // Cool gray (mountain shadow)
    backgroundElevated: '#FFFFFF', // Pure white for cards/elevated surfaces
    
    // Text colors - Deep cool grays (not pure black for softer feel)
    text: '#1A1F2E', // Deep cool gray (almost black but softer)
    textSecondary: '#6B7280', // Medium cool gray
    textTertiary: '#9CA3AF', // Light cool gray
    
    // Accent colors - Cool tones
    accent: '#60A5FA', // Light cool blue
    accentLight: '#DBEAFE', // Very light blue (frost)
    
    // Status colors - Adjusted to work with cool palette
    success: '#10B981', // Cool green (like evergreen trees)
    warning: '#F59E0B', // Warm amber (for contrast)
    error: '#EF4444', // Cool red
    info: '#4A90E2', // Same as primary
    
    // Status badges (for map markers)
    statusMoving: '#10B981', // Cool green
    statusStopped: '#F59E0B', // Warm amber
    statusLift: '#60A5FA', // Cool blue
    
    // Borders and dividers - Very subtle cool grays
    border: '#E5E7EB', // Subtle cool gray border
    borderLight: '#F3F4F6', // Very light border
    divider: '#D1D5DB', // Slightly more visible divider
    
    // Overlay
    overlay: 'rgba(26, 31, 46, 0.5)', // Dark cool overlay
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  typography: {
    // Large, readable fonts for outdoor use
    h1: {
      fontSize: 36,
      fontWeight: '700' as const,
      lineHeight: 44,
    },
    h2: {
      fontSize: 32,
      fontWeight: '700' as const,
      lineHeight: 40,
    },
    h3: {
      fontSize: 28,
      fontWeight: '600' as const,
      lineHeight: 36,
    },
    h4: {
      fontSize: 24,
      fontWeight: '600' as const,
      lineHeight: 32,
    },
    body: {
      fontSize: 16,
      fontWeight: '400' as const,
      lineHeight: 24,
    },
    bodyLarge: {
      fontSize: 18,
      fontWeight: '400' as const,
      lineHeight: 26,
    },
    caption: {
      fontSize: 14,
      fontWeight: '400' as const,
      lineHeight: 20,
    },
    button: {
      fontSize: 17,
      fontWeight: '600' as const,
      lineHeight: 22,
    },
  },
  
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  
  shadows: {
    // Minimal shadows for battery efficiency - cool toned shadows
    sm: {
      shadowColor: '#1A1F2E',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#1A1F2E',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#1A1F2E',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 8,
    },
  },
  
  // Gradients (for subtle depth)
  gradients: {
    // Subtle cool gradient for backgrounds
    backgroundSubtle: ['#FAFBFC', '#F5F7FA'],
    // Card elevation gradient
    cardElevation: ['#FFFFFF', '#FAFBFC'],
  },
  
  // Touch targets - minimum 44x44pt for iOS accessibility
  touchTarget: {
    minHeight: 44,
    minWidth: 44,
  },
  
  // Animation durations (kept short for battery efficiency)
  animation: {
    fast: 150,
    normal: 250,
    slow: 350,
  },
} as const;

export type Theme = typeof theme;

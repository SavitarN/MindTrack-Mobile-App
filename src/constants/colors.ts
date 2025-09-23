// src/constants/colors.ts
export const Colors = {
  // === Primary Branding === (Calming Green-based)
  primary: '#27A567', // Keep your trusted green - represents growth, balance
  primaryLight: '#5CC288', // Softer green for light backgrounds
  primaryDark: '#1F8C4D', // Deeper green for pressed states

  // === Secondary Branding === (Serene Blue-based)
  secondary: '#4A90E2', // Calming blue - trust, stability, peace
  secondaryLight: '#7BB0F0', // Light blue for accents
  secondaryDark: '#357ABD', // Dark blue for contrast

  // === Backgrounds & Surfaces === (Soft, Warm Neutrals)
  background: '#F8F9FA', // Warmer off-white for comfort
  surface: '#FFFFFF', // Pure white for cards
  surfaceElevated: '#FDFDFD', // Slightly off-white for elevated surfaces
  overlay: 'rgba(0,0,0,0.05)', // Light overlay

  // === Text Colors === (Soft, Accessible Contrast)
  textPrimary: '#2D3748', // Softer near-black for better readability
  textSecondary: '#718096', // Medium gray for secondary text
  textTertiary: '#A0AEC0', // Light gray for disabled/tertiary
  textInverse: '#FFFFFF', // White text on colored backgrounds

  // === Emotional Spectrum (Psychology-Optimized) ===
  moodHappy: '#FFB347', // Warm, uplifting orange-yellow
  moodCalm: '#06D6A0', // Keep your calm teal - serenity
  moodSad: '#6B8EAF', // Soft, understanding blue-gray
  moodAnxious: '#FF6B6B', // Compassionate red-orange
  moodStressed: '#9C6FDE', // Spiritual purple for tension release
  moodNeutral: '#A8A8A8', // Neutral gray
  moodGrateful: '#FF9F1C', // Warm amber for gratitude
  moodEnergetic: '#4ECDC4', // Refreshing teal for energy

  // === Functional Colors ===
  success: '#27A567', // Green for positive actions
  warning: '#FFB347', // Amber for cautions
  error: '#FF6B6B', // Soft red for errors
  info: '#4A90E2', // Blue for information

  // === Gradients (Softer, More Therapeutic) ===
  gradientPrimary: ['#27A567', '#4ECDC4'], // Growth to refreshment
  gradientSecondary: ['#4A90E2', '#9C6FDE'], // Calm to spiritual
  gradientBackground: ['#F8F9FA', '#EDF2F7'], // Subtle background gradient

  // Mood-specific gradients
  gradientHappy: ['#FFB347', '#FFD166'], // Warm sunrise
  gradientCalm: ['#06D6A0', '#4ECDC4'], // Ocean calm
  gradientSad: ['#6B8EAF', '#A8BDD3'], // Gentle rain
  gradientAnxious: ['#FF6B6B', '#FF9F1C'], // Compassionate warmth
  gradientStressed: ['#9C6FDE', '#C2A5F9'], // Spiritual release
  gradientNeutral: ['#A8A8A8', '#D1D1D1'], // Balanced gray

  // === UI Components ===
  border: '#E2E8F0', // Softer border color
  borderLight: '#EDF2F7', // Very light borders
  shadow: 'rgba(0,0,0,0.08)', // Softer shadows for depth
  shadowLight: 'rgba(0,0,0,0.04)', // Subtle shadows

  // === Buttons ===
  buttonPrimary: '#27A567',
  buttonPrimaryText: '#FFFFFF',
  buttonPrimaryPressed: '#1F8C4D',

  buttonSecondary: '#4A90E2', // Now using calming blue
  buttonSecondaryText: '#FFFFFF',
  buttonSecondaryPressed: '#357ABD',

  buttonTertiary: '#F8F9FA', // For subtle actions
  buttonTertiaryText: '#2D3748',
  buttonTertiaryPressed: '#EDF2F7',

  // === Special UI Elements ===
  streak: '#FFB347', // Warm amber for motivation
  reward: '#FF9F1C', // Golden reward highlights
  notification: '#FF6B6B', // Compassionate red for alerts
  progress: '#4ECDC4', // Refreshing teal for progress bars

  // === Meditation/Sleep Specific ===
  meditationTitle: '#2D3748', // Softer dark for readability
  meditationSubtitle: '#718096',
  meditationBackground: '#4A90E2', // Calming blue background
  playButtonBackground: 'rgba(255,255,255,0.2)', // Lighter overlay

  // === Accessibility Enhancements ===
  focusRing: '#27A567', // For focus indicators
  highContrastText: '#1A202C', // WCAG AAA compliant
  highContrastBackground: '#FFFFFF',

  // === Psychological Safety Colors ===
  safetyGreen: '#27A567', // Security, growth
  trustBlue: '#4A90E2', // Trust, reliability
  compassionCoral: '#FF6B6B', // Empathy, understanding
  hopeYellow: '#FFB347', // Optimism, warmth
};

// Additional color utilities
export const ColorUtils = {
  // Opacity helpers
  withOpacity: (color: string, opacity: number) => {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  },

  // Dark mode ready colors (for future implementation)
  dark: {
    background: '#1A202C',
    surface: '#2D3748',
    textPrimary: '#F7FAFC',
    textSecondary: '#E2E8F0',
  },
};

export default Colors;

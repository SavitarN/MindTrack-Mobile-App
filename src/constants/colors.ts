// src/constants/colors.ts
export const Colors = {
  // === Primary Branding ===
  primary: '#27A567', // Main green – core brand, primary actions
  primaryLight: '#5CC288', // Hover / card accents
  primaryDark: '#1F8C4D', // Pressed states / headers
  card: '#1e1e1e',
  // === Accent / Secondary ===
  accent: '#F6A560', // Uplifting orange – highlights, streaks
  accentLight: '#F9C29B', // Charts / subtle accents
  accentDark: '#D68242', // Pressed / hover

  // === Backgrounds & Surfaces ===
  background: '#F5F7FA', // App background
  surface: '#FFFFFF', // Cards, modals, inputs
  overlay: 'rgba(0,0,0,0.05)', // Light overlay for popups

  // === Text ===
  textPrimary: '#1F1F1F', // Main text
  textSecondary: '#6B6B6B', // Subtitles / hints
  textTertiary: '#9E9E9E', // Disabled text

  // === Borders & Shadows ===
  border: '#E0E0E0',
  shadow: 'rgba(0,0,0,0.1)',

  // === Mood Colors ===
  moodHappy: '#FFD166',
  moodCalm: '#06D6A0',
  moodSad: '#118AB2',
  moodStressed: '#EF476F',
  moodNeutral: '#A8A8A8',
  moodAnxious: '#FF9F1C',

  // === Gradients (for cards / backgrounds) ===
  gradientHappy: ['#FFD166', '#FFEDB5'],
  gradientCalm: ['#06D6A0', '#3EB489'],
  gradientSad: ['#118AB2', '#62B6CB'],
  gradientStressed: ['#EF476F', '#FF7B95'],

  // === Buttons ===
  buttonPrimary: '#27A567', // Default primary button bg
  buttonPrimaryText: '#FFFFFF', // Text/icon color on primary button
  buttonPrimaryPressed: '#1F8C4D', // Darker green when pressed

  buttonSecondary: '#F6A560', // Secondary button bg
  buttonSecondaryText: '#FFFFFF', // Text/icon color on secondary button
  buttonSecondaryPressed: '#D68242', // Darker orange when pressed

  // === Special UI Elements ===
  streak: '#FFD369', // Golden streak indicator
  reward: '#FFB800', // Reward badge or sticker highlights
  notification: '#EF476F', // Alerts / urgent actions

  meditationTitle: '#FFFFFF', // Text over image
  meditationDuration: '#E0E0E0', // Subtle duration text
  playButtonBackground: 'rgba(0,0,0,0.4)', // Semi-dark circle for play btn
};

export const moodBackgrounds: Record<string, string[]> = {
  happy: ['#FFF5BA', '#FFD97D'], // soft sunshine yellow → mellow orange
  sad: ['#A3CEF1', '#6BAEDC'], // calm sky blue → medium blue
  angry: ['#F7B7A3', '#F28C8C'], // muted coral → soft red (less aggressive)
  relaxed: ['#D6EAF8', '#EAF2F8'], // very soft blue → pale blue-gray
  anxious: ['#FFE3E3', '#FFD6D6'], // soft pink tones for anxious/tense mood
  default: ['#C8D6E5', '#EAEAEA'], // neutral soft gray-blue → gentle neutral
};

export const moods = [
  { key: 'happy', emoji: '😄' },
  { key: 'sad', emoji: '😢' },
  { key: 'angry', emoji: '😡' },
  { key: 'relaxed', emoji: '😌' },
  { key: 'anxious', emoji: '😰' },
];

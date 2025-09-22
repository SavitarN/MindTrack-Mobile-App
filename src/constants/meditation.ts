import { ImageSourcePropType } from 'react-native';

export interface MeditationData {
  id: string;
  title: string;
  duration: string;
  image: ImageSourcePropType;
  audioFile: string;
}

export const meditationData: MeditationData[] = [
  {
    id: '1',
    title: 'Deep Breathing',
    duration: '10 min',
    image: require('../../assets/meditation-1.jpg'),
    audioFile: 'breathing.mp3',
  },
  {
    id: '2',
    title: 'Body Scan',
    duration: '15 min',
    image: require('../../assets/meditation-2.jpg'),
    audioFile: 'bodyscan.mp3',
  },
  {
    id: '3',
    title: 'Sleep Story',
    duration: '20 min',
    image: require('../../assets/meditation-3.jpg'),
    audioFile: 'story.mp3',
  },
];

// Circle config for sleep progress
export const radius = 40;
export const strokeWidth = 8;
export const circumference = 2 * Math.PI * radius;
export const diameter = radius * 2 + strokeWidth;
export const maxHours = 12;

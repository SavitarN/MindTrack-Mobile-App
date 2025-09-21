import { ImageSourcePropType } from 'react-native';

export interface MeditationData {
  id: string;
  title: string;
  duration: string;
  image: ImageSourcePropType;
}

export const meditationData: MeditationData[] = [
  {
    id: '1',
    title: 'Deep Breathing',
    duration: '10 min',
    image: require('../../assets/meditation-1.jpg'),
  },
  {
    id: '2',
    title: 'Body Scan',
    duration: '15 min',
    image: require('../../assets/meditation-2.jpg'),
  },
  {
    id: '3',
    title: 'Sleep Story',
    duration: '20 min',
    image: require('../../assets/meditation-3.jpg'),
  },
];

// Circle config for sleep progress
export const radius = 40;
export const strokeWidth = 8;
export const circumference = 2 * Math.PI * radius;
export const diameter = radius * 2 + strokeWidth;
export const maxHours = 12;

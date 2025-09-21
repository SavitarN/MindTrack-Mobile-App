export type Sticker = {
  id: string;
  name: string;
  requiredStreak: number; // streak needed to unlock
  image: any; // local Lottie or PNG
};

export const stickers: Sticker[] = [
  {
    id: 'happy_sun',
    name: 'Happy Sun',
    requiredStreak: 1,
    image: require('../../assets/happysun.png'),
  },
  {
    id: 'calm_cloud',
    name: 'Calm Cloud',
    requiredStreak: 2,
    image: require('../../assets/calmCloud.jpg'),
  },
  {
    id: 'motivational_star',
    name: 'Motivational Star',
    requiredStreak: 3,
    image: require('../../assets/star.jpg'),
  },
  {
    id: 'mastery_badge',
    name: 'Mastery Badge',
    requiredStreak: 7,
    image: require('../../assets/motivation_badge.png'),
  },
];

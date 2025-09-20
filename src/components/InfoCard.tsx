import React from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withDelay,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface InfoCardProps {
  text: string;
  color: string;
  index: number;
}

export const InfoCard: React.FC<InfoCardProps> = ({ text, color, index }) => {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withDelay(index * 200, withTiming(1, { duration: 500 })),
    transform: [
      {
        scale: withDelay(
          index * 200,
          withTiming(1, { duration: 500, easing: Easing.out(Easing.exp) }),
        ),
      },
    ],
  }));

  return (
    <Animated.View
      style={[styles.card, { backgroundColor: color }, animatedStyle]}
    >
      <Text style={styles.text}>{text}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: 18,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  text: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    textAlign: 'center',
  },
});

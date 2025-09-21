import React, { useEffect } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withSpring,
} from 'react-native-reanimated';

interface InfoCardProps {
  text: string;
  color: string;
  index: number; // used for stagger delay
}

export const InfoCard: React.FC<InfoCardProps> = ({ text, color, index }) => {
  const anim = useSharedValue(0);

  useEffect(() => {
    anim.value = withDelay(
      index * 150, // stagger by index
      withSpring(1, { damping: 10, stiffness: 120 }),
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: anim.value,
    transform: [{ translateY: (1 - anim.value) * 20 }, { scale: anim.value }],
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

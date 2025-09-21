import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import LottieView from 'lottie-react-native';
import { Sticker } from '../constants/stickers';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

interface Props {
  sticker: Sticker;
  onAnimationComplete: () => void;
}

export const RewardAnimation: React.FC<Props> = ({
  sticker,
  onAnimationComplete,
}) => {
  const scale = useSharedValue(0);
  const textScale = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const textStyle = useAnimatedStyle(() => ({
    transform: [{ scale: textScale.value }],
  }));
  React.useEffect(() => {
    scale.value = withSpring(1, { damping: 8, stiffness: 100 });
    textScale.value = withSpring(1, { damping: 8, stiffness: 100 });
    const timer = setTimeout(() => {
      onAnimationComplete();
    }, 2000); // show sticker for 2 seconds
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={styles.overlay}>
      <Animated.Image
        source={sticker.image} // require('...') or { uri: ... }
        style={[styles.lottie, animatedStyle]}
      />
      <Animated.Text style={[styles.text, textStyle]}>
        You unlocked {sticker.name}!
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)', // semi-transparent
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  lottie: {
    width: 200,
    height: 200,
  },
  text: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 10,
    textAlign: 'center',
  },
});

export default RewardAnimation;

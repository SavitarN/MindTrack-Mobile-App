import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { stickers } from '../constants/stickers';
import { Image, StyleSheet, Text } from 'react-native';
import { Colors } from '../constants/colors';
const StickerReward: React.FC<{
  stickerId: string | null;
  rewardAnim: any;
}> = ({ stickerId, rewardAnim }) => {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(rewardAnim.value, { duration: 400 }),
    transform: [
      { translateY: withTiming(rewardAnim.value ? 0 : 20) },
      { scale: withTiming(rewardAnim.value ? 1.2 : 1) },
    ],
  }));

  const sticker = stickers.find(s => s.id === stickerId);
  if (!sticker) return null;

  return (
    <Animated.View style={[styles.rewardCard, animatedStyle]}>
      <Text style={styles.rewardText}>Sticker Unlocked! {sticker.name}</Text>
      <Image
        source={sticker.image}
        style={styles.stickerImage}
        resizeMode="contain"
      />
    </Animated.View>
  );
};
const styles = StyleSheet.create({
  rewardCard: {
    backgroundColor: Colors.accent,
    padding: 14,
    borderRadius: 16,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  rewardText: {
    color: Colors.surface,
    fontWeight: 'bold',
    fontSize: 16,
  },
  stickerImage: {
    width: 80,
    height: 80,
    marginTop: 10,
  },
});

export default StickerReward;

import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { stickers } from '../constants/stickers';
import { Image, StyleSheet, Text, View } from 'react-native';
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
    <Animated.View style={[styles.container, animatedStyle]}>
      <View style={styles.stickerWrapper}>
        <Image
          source={sticker.image}
          style={styles.stickerImage}
          resizeMode="contain"
        />
      </View>
      <Text style={styles.rewardText}>Sticker Unlocked! {sticker.name}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 20,
  },
  stickerWrapper: {
    padding: 8,
    borderRadius: 100,
    backgroundColor: Colors.surface,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  stickerImage: {
    width: 100,
    height: 100,
  },
  rewardText: {
    marginTop: 10,
    color: Colors.textPrimary,
    fontWeight: '700',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default StickerReward;

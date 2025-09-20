import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Colors } from '../constants/colors';
const ProgressBar: React.FC<{ streakCount: number; nextSticker: any }> = ({
  streakCount,
  nextSticker,
}) => {
  const progress = Math.min(streakCount / nextSticker.requiredStreak, 1);
  return (
    <View style={styles.progressWrapper}>
      <View style={styles.progressContainer}>
        <Animated.View
          style={[styles.progressFill, { width: `${progress * 100}%` }]}
        />
      </View>
      <Text style={styles.progressText}>
        {streakCount}/{nextSticker.requiredStreak} days to unlock{' '}
        {nextSticker.name}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  progressWrapper: {
    marginBottom: 18,
  },
  progressContainer: {
    height: 12,
    width: '100%',
    backgroundColor: Colors.border,
    borderRadius: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 6,
  },
  progressText: {
    textAlign: 'center',
    marginTop: 6,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
});

export default ProgressBar;

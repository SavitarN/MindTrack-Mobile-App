import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { AnimatedStyle } from 'react-native-reanimated';
import { Colors } from '../constants/colors';

interface Props {
  tag: string;
  emoji: string;
  selected: boolean;
  onPress: () => void;
  animatedStyle?: AnimatedStyle;
}

const MoodTagButton: React.FC<Props> = ({
  tag,
  emoji,
  selected,
  onPress,
  animatedStyle,
}) => (
  <Animated.View style={[animatedStyle, styles.wrapper]}>
    <TouchableOpacity
      onPress={onPress}
      style={[styles.moodTag, selected && styles.selected]}
    >
      <Text style={styles.emoji}>{emoji}</Text>
    </TouchableOpacity>
    <Text style={styles.label}>{tag}</Text>
  </Animated.View>
);

const styles = StyleSheet.create({
  wrapper: { marginHorizontal: 10 },
  moodTag: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.surface + '30',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    transform: [{ scale: 1.15 }],
    borderColor: Colors.surface + '60',
  },
  emoji: { fontSize: 28, color: Colors.textSecondary },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default MoodTagButton;

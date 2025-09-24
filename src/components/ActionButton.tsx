import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Animated, { AnimatedStyle } from 'react-native-reanimated';
import { Colors } from '../constants/colors';

interface Props {
  onPress: () => void;
  text: string;
  iconName: string;
  disabled?: boolean;
  animatedStyle?: AnimatedStyle;
}

const ActionButton: React.FC<Props> = ({
  onPress,
  text,
  iconName,
  disabled,
  animatedStyle,
}) => (
  <Animated.View style={animatedStyle}>
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, disabled && styles.disabled]}
    >
      <Icon name={iconName} size={22} color={Colors.textPrimary} />
      <Text style={styles.text}>{text}</Text>
    </Pressable>
  </Animated.View>
);

const styles = StyleSheet.create({
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'gray',
  },
  disabled: { opacity: 0.6 },
  text: {
    color: Colors.textSecondary,
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
});

export default ActionButton;

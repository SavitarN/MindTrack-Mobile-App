import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Animated, { AnimatedStyle } from 'react-native-reanimated';
import { Colors } from '../constants/colors';

interface Props {
  message: string;
  animatedStyle?: AnimatedStyle;
}

const SuccessMessage: React.FC<Props> = ({ message, animatedStyle }) => (
  <Animated.View style={[styles.container, animatedStyle]}>
    <Icon name="checkmark-circle" size={28} color={Colors.surface} />
    <Text style={styles.text}>{message}</Text>
  </Animated.View>
);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 25,
  },
  text: {
    color: Colors.surface,
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 10,
  },
});

export default SuccessMessage;

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Icon from 'react-native-vector-icons/Feather';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { Colors } from '../constants/colors';
import {
  radius,
  strokeWidth,
  circumference,
  diameter,
  maxHours,
} from '../constants/meditation';

interface SleepCardProps {
  log: { bed: string; wake: string; hours: number } | null;
  streak: number;
  onPressLog: () => void;
}

export const SleepCard: React.FC<SleepCardProps> = ({
  log,
  streak,
  onPressLog,
}) => {
  const progress = log ? Math.min(log.hours / maxHours, 1) : 0;

  return (
    <Animated.View
      entering={ZoomIn.duration(800).delay(100)}
      style={styles.card}
    >
      <Text style={styles.title}>Tonight's Sleep</Text>

      <View style={styles.inner}>
        <View style={styles.circleContainer}>
          <Svg width={diameter} height={diameter}>
            {/* Background Circle */}
            <Circle
              cx={radius + strokeWidth / 2}
              cy={radius + strokeWidth / 2}
              r={radius}
              stroke={Colors.borderLight} // subtle gray for background circle
              strokeWidth={strokeWidth}
            />
            {/* Progress Circle */}
            <Circle
              cx={radius + strokeWidth / 2}
              cy={radius + strokeWidth / 2}
              r={radius}
              stroke={Colors.primary} // green progress
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference - progress * circumference}
              strokeLinecap="round"
              rotation="-90"
              origin={`${radius + strokeWidth / 2}, ${
                radius + strokeWidth / 2
              }`}
            />
          </Svg>
          <Text style={[styles.hours, { color: Colors.textPrimary }]}>
            {log?.hours.toFixed(1) ?? 0}h
          </Text>

          <Text style={styles.hours}>{log?.hours.toFixed(1) ?? 0}h</Text>
        </View>

        <View style={{ marginLeft: 20 }}>
          <Text style={styles.logText}>Bedtime: {log?.bed ?? '-'}</Text>
          <Text style={styles.logText}>Wake: {log?.wake ?? '-'}</Text>
          <Text style={styles.streakText}>🔥 {streak}-night streak</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.logButton}
        onPress={onPressLog}
        disabled={!!log}
      >
        {!log && <Icon name="plus" size={22} color="#fff" />}
        <Text style={styles.logButtonText}>
          {log ? 'Already Logged' : 'Log Sleep'}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface, // card background for clarity
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: Colors.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
    marginBottom: 30,
  },
  title: {
    color: Colors.textPrimary, // strong readable heading
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circleContainer: {
    width: diameter,
    height: diameter,
    justifyContent: 'center',
    alignItems: 'center',
    padding: strokeWidth / 2,
  },
  hours: {
    color: Colors.primary, // progress indicator color
    fontSize: 18,
    fontWeight: '700',
    position: 'absolute',
  },
  logText: {
    color: Colors.textSecondary, // lighter secondary text
    fontSize: 15,
    marginBottom: 4,
  },
  streakText: {
    color: Colors.streak, // amber for streak motivation
    fontSize: 15,
    marginTop: 6,
    fontWeight: '600',
  },
  logButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary, // main action color
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignSelf: 'flex-end',
    marginTop: 16,
  },
  logButtonText: {
    color: Colors.surface, // text on primary button
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 16,
  },
});

export default SleepCard;

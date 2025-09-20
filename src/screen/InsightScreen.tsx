import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { RootState } from '../store';
import { Colors } from '../constants/colors';

import { generateInsightText } from '../../utils/textAnalysis';
import LottieView from 'lottie-react-native';
import popupAnimation from '../../assets/lottie/bird.json';
const InsightScreen: React.FC = () => {
  const { entries } = useSelector((state: RootState) => state.journal);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [insightText, setInsightText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  // Animation for insight appearance
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.5);
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(opacity.value, { duration: 400 }),
    transform: [
      { scale: withSpring(scale.value, { damping: 12, stiffness: 100 }) },
      { translateY: withSpring(scale.value === 1 ? 0 : -20) }, // float up effect
    ],
  }));

  const moods = ['happy', 'sad', 'angry', 'stressed', 'calm'];

  const generateInsight = () => {
    console.log('clicked');
    if (!selectedMood) {
      setInsightText('Please select a mood to generate insight.');
      setShowAnimation(true);
      opacity.value = withTiming(1);
      scale.value = withTiming(1);
      return;
    }

    const filtered = entries.filter(e => e.mood === selectedMood);
    if (!filtered.length) {
      setInsightText(`No entries for mood "${selectedMood}"`);

      return;
    }

    try {
      const aiInsight = generateInsightText(filtered, selectedMood);
      setInsightText(aiInsight);
      setShowAnimation(true);
      opacity.value = withTiming(1);
      scale.value = withTiming(1);
    } catch (err) {
      console.error(err);
      setInsightText('Could not generate AI insight. Try again later.');
    } finally {
      setLoading(false);
      opacity.value = 1;
    }
  };

  // Reset animation when mood changes
  useEffect(() => {
    opacity.value = 0;
    scale.value = 0.5;
  }, [selectedMood]);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Select Mood</Text>

      <View style={styles.moodOptions}>
        {moods.map(m => (
          <Pressable
            key={m}
            onPress={() => setSelectedMood(m)}
            style={[
              styles.moodButton,
              selectedMood === m && styles.moodButtonSelected,
            ]}
          >
            <Text
              style={[styles.moodText, selectedMood === m && { color: '#fff' }]}
            >
              {m}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={generateInsight} style={styles.button}>
        <Text style={styles.buttonText}>Generate Insight</Text>
      </Pressable>

      {insightText && showAnimation && (
        <View style={styles.animationContainer}>
          {/* Card floating above */}
          <Animated.View style={[styles.insightResult, animatedStyle]}>
            <ScrollView style={{ maxHeight: 300 }}>
              <Text style={styles.insightResultText}>{insightText}</Text>
            </ScrollView>
          </Animated.View>

          {/* Bird Lottie below */}
          <LottieView
            source={popupAnimation}
            autoPlay
            loop={false}
            style={styles.birdAnimation}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.background,
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  moodOptions: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  moodButton: {
    padding: 12,
    margin: 5,
    borderRadius: 25,
    backgroundColor: '#ccc',
  },
  moodButtonSelected: {
    backgroundColor: '#6A82FB',
  },
  moodText: {
    color: '#000',
    fontWeight: '600',
    textAlign: 'center',
  },
  button: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: Colors.surface,
    fontWeight: 'bold',
    fontSize: 16,
  },
  insightResult: {
    marginBottom: 30,
    padding: 20,
    backgroundColor: '#e0f7fa',
    borderRadius: 18,
    zIndex: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#a0d8f1',
  },
  insightResultText: {
    fontSize: 16,
    color: '#333',
  },
  animationContainer: {
    alignItems: 'center',
    marginTop: 20,
    position: 'relative',
  },
  birdAnimation: {
    width: 200,
    height: 150,

    zIndex: 1, // ensure card floats above
  },
});

export default InsightScreen;

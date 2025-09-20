import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { RootState } from '../store';
import { Colors } from '../constants/colors';
import { analyzeText } from '../../utils/textAnalysis';
import { generateInsightText } from '../../utils/textAnalysis';
const InsightScreen: React.FC = () => {
  const { entries } = useSelector((state: RootState) => state.journal);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [insightText, setInsightText] = useState<string | null>(null);

  // Animation for insight appearance
  const opacity = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(opacity.value, { duration: 400 }),
  }));

  const moods = ['happy', 'sad', 'angry', 'stressed', 'calm'];

  const generateInsight = () => {
    if (!selectedMood) {
      setInsightText('Please select a mood to generate insight.');
      opacity.value = 1;
      return;
    }

    const filtered = entries.filter(e => e.mood === selectedMood);
    if (!filtered.length) {
      setInsightText(`No entries for mood "${selectedMood}"`);
      opacity.value = 1;
      return;
    }

    // Pass only entryText array to analyzeText

    const insight = generateInsightText(
      filtered.map(e => ({ entryText: e.entryText })),
      selectedMood,
    );

    setInsightText(insight);
    opacity.value = 1;
  };

  // Reset animation when mood changes
  useEffect(() => {
    opacity.value = 0;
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

      {insightText && (
        <Animated.View style={[styles.insightResult, animatedStyle]}>
          <ScrollView style={{ maxHeight: 300 }}>
            <Text style={styles.insightResultText}>{insightText}</Text>
          </ScrollView>
        </Animated.View>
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
    marginTop: 10,
    padding: 15,
    backgroundColor: '#e0f7fa',
    borderRadius: 14,
  },
  insightResultText: {
    fontSize: 16,
    color: '#333',
  },
});

export default InsightScreen;

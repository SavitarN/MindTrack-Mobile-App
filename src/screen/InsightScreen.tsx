import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { Colors } from '../constants/colors';
import { analyzeText } from '../../utils/textAnalysis';

const InsightScreen: React.FC = () => {
  const { entries } = useSelector((state: RootState) => state.journal);
  console.log(entries);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [insightText, setInsightText] = useState<string | null>(null);

  const generateInsight = () => {
    if (!selectedMood) {
      Alert.alert('Please select a mood');
      return;
    }

    const filtered = entries.filter(e => e.mood === selectedMood);

    if (!filtered.length) {
      setInsightText(`No entries for mood "${selectedMood}"`);
      return;
    }

    const { topWords, summary } = analyzeText(filtered);

    setInsightText(
      `Insight for "${selectedMood}":\nSummary: ${summary}\nTop words: ${topWords.join(
        ', ',
      )}`,
    );
  };
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Select Mood</Text>
      <View style={styles.moodOptions}>
        {['happy', 'sad', 'angry', 'stressed', 'calm'].map(m => (
          <Pressable
            key={m}
            onPress={() => setSelectedMood(m)}
            style={[
              styles.moodButton,
              selectedMood === m && styles.moodButtonSelected,
            ]}
          >
            <Text style={styles.moodText}>{m}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={generateInsight} style={[styles.button]}>
        <Text style={styles.buttonText}>Generate Insight</Text>
      </Pressable>

      {insightText && (
        <View style={styles.insightResult}>
          <Text style={styles.insightResultText}>{insightText}</Text>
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
    color: '#fff',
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

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import LottieView from 'lottie-react-native';
import journalAnimation from '../../assets/lottie/journal.json';
import { addJournalEntry, JournalEntry } from '../store/JournalSlice';
import { InfoCard } from '../components/InfoCard';
import { Prompt } from '../components/Prompt';
import { infoCardContent } from '../constants/InfoCardsContent';
import { microPrompts } from '../constants/microprompt';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '../constants/colors';

const JournalScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { entries = [], loading } = useSelector(
    (state: RootState) => state.journal,
  );

  const [entryText, setEntryText] = useState('');
  const [currentPrompt, setCurrentPrompt] = useState(
    microPrompts[Math.floor(Math.random() * microPrompts.length)],
  );

  const rewardAnim = useSharedValue(0);

  // useEffect(() => {
  //   dispatch(fetchJournalEntries());
  // }, []);

  const handleSubmit = async () => {
    if (!entryText.trim()) {
      Alert.alert('Please write something!');
      return;
    }

    try {
      await dispatch(addJournalEntry({ entryText })).unwrap();
      setEntryText('');

      rewardAnim.value = 1;
      setTimeout(() => (rewardAnim.value = 0), 1500);

      setCurrentPrompt(
        microPrompts[Math.floor(Math.random() * microPrompts.length)],
      );
    } catch (err) {
      console.log(err);
      Alert.alert('Error saving journal');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Top Lottie Animation */}
      <LottieView
        source={journalAnimation}
        autoPlay
        loop
        style={styles.lottie}
      />

      {/* Info Cards */}
      {infoCardContent.map((card, index) => (
        <InfoCard
          key={index}
          text={card.text}
          color={card.color}
          index={index}
        />
      ))}

      {/* Micro-prompt */}
      <View style={styles.promptContainer}>
        <Text style={styles.promptText}>{currentPrompt}</Text>
      </View>

      {/* Journal Input */}
      <TextInput
        placeholder="Write your journal..."
        value={entryText}
        onChangeText={setEntryText}
        style={[styles.input, { minHeight: 120 }]}
        multiline
      />

      {/* Save Button */}
      <Pressable
        onPress={handleSubmit}
        style={({ pressed }) => [
          styles.submitButton,
          { opacity: pressed ? 0.7 : 1, backgroundColor: Colors.primary },
        ]}
      >
        <Text style={styles.submitText}>
          {loading ? 'Saving...' : 'Save Journal'}
        </Text>
      </Pressable>

      {/* Reward Animation */}
      <Animated.View
        style={[
          styles.rewardCard,
          useAnimatedStyle(() => ({
            opacity: withTiming(rewardAnim.value, { duration: 400 }),
            transform: [{ translateY: withTiming(rewardAnim.value ? 0 : 20) }],
          })),
        ]}
      >
        <Text style={styles.rewardText}> Journal Saved! Keep going!</Text>
      </Animated.View>

      {/* Previous entries */}
      {entries.map((e: JournalEntry) => (
        <View key={e.id} style={styles.entryCard}>
          <Text style={styles.entryText}>{e.entryText}</Text>
          <Text style={styles.entryDate}>
            {e.createdAt.toLocaleDateString()}
          </Text>
        </View>
      ))}
      {/* <Pressable
        onPress={() => navigation.navigate('Insight')}
        style={({ pressed }) => [
          styles.submitButton,
          { opacity: pressed ? 0.7 : 1, backgroundColor: Colors.primary },
        ]}
      >
        <Text style={styles.submitText}>Show Insight</Text>
      </Pressable> */}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 50,
    backgroundColor: Colors.background,
  },
  lottie: {
    width: 300,
    height: 300,
    alignSelf: 'center',
    marginBottom: 15,
  },
  infoCard: {
    padding: 18,
    borderRadius: 18,
    marginBottom: 15,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  infoText: {
    color: Colors.surface,
    fontWeight: '700',
    fontSize: 16,
    textAlign: 'center',
  },
  promptContainer: {
    backgroundColor: Colors.accentLight,
    padding: 14,
    borderRadius: 14,
    marginVertical: 18,
  },
  promptText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 15,
    marginBottom: 18,
    backgroundColor: Colors.surface,
    textAlignVertical: 'top',
    color: Colors.textPrimary,
  },
  submitButton: {
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 25,
  },
  submitText: {
    color: Colors.surface,
    fontWeight: 'bold',
    fontSize: 16,
  },
  rewardCard: {
    backgroundColor: Colors.accent,
    padding: 14,
    borderRadius: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  rewardText: {
    color: Colors.surface,
    fontWeight: 'bold',
    fontSize: 16,
  },
  entryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 20,
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    elevation: 3,
  },
  entryText: {
    fontSize: 16,
    marginBottom: 6,
    color: Colors.textPrimary,
  },
  entryDate: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'right',
  },
  insightContainer: {
    marginVertical: 20,
    padding: 15,
    backgroundColor: '#f0f4f8',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  insightHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
    textAlign: 'center',
  },
  moodOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  moodButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 25,
    backgroundColor: '#ccc',
    margin: 5,
  },
  moodButtonSelected: {
    backgroundColor: '#6A82FB',
  },
  moodText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default JournalScreen;

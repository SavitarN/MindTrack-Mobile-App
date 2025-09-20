import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import LottieView from 'lottie-react-native';
import journalAnimation from '../../assets/lottie/journal.json';
import {
  addJournalEntry,
  fetchJournalEntries,
  fetchUserStreak,
  JournalEntry,
} from '../store/JournalSlice';
import { InfoCard } from '../components/InfoCard';
import { infoCardContent } from '../constants/InfoCardsContent';
import { microPrompts } from '../constants/microprompt';
import { stickers } from '../constants/stickers';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../constants/colors';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

const JournalScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    entries = [],
    loading,
    streak,
    stickersUnlocked,
  } = useSelector((state: RootState) => state.journal);

  console.log('streak', streak);
  const [entryText, setEntryText] = useState('');
  const [newSticker, setNewSticker] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState(
    microPrompts[Math.floor(Math.random() * microPrompts.length)],
  );
  const prevStickers = useRef(stickersUnlocked);

  const rewardAnim = useSharedValue(0);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Reward animation styles
  const animatedReward = useAnimatedStyle(() => ({
    opacity: withTiming(rewardAnim.value, { duration: 400 }),
    transform: [
      { translateY: withTiming(rewardAnim.value ? 0 : 20) },
      { scale: withTiming(rewardAnim.value ? 1.2 : 1) },
    ],
  }));

  const handleSubmit = async () => {
    if (!entryText.trim()) {
      Alert.alert('Please write something!');
      return;
    }

    try {
      const result = await dispatch(addJournalEntry({ entryText })).unwrap();
      setEntryText('');
      // console.log(result.streak, result.entry, stickersUnlocked);

      // // Trigger reward animation
      // rewardAnim.value = 1;
      // setTimeout(() => (rewardAnim.value = 0), 1500);

      // setCurrentPrompt(
      //   microPrompts[Math.floor(Math.random() * microPrompts.length)],
      // );
    } catch (err) {
      console.log(err);
      Alert.alert('Error saving journal');
    }
  };
  // Next sticker progress
  const nextSticker = stickers.find(
    s =>
      !stickersUnlocked.includes(s.id) && streak.streakCount < s.requiredStreak,
  );
  console.log('nextSticker', nextSticker);
  const progress = nextSticker
    ? Math.min(streak.streakCount / nextSticker.requiredStreak, 1)
    : 1;

  useEffect(() => {
    dispatch(fetchJournalEntries());
    dispatch(fetchUserStreak());
  }, []);

  useEffect(() => {
    if (prevStickers.current.length < stickersUnlocked.length) {
      const unlockedSticker = stickersUnlocked.at(-1) ?? null;
      console.log('New Sticker unlocked', unlockedSticker);

      // Trigger animation
      setNewSticker(unlockedSticker);
      rewardAnim.value = 1; // animate
      setTimeout(() => (rewardAnim.value = 0), 3000);

      prevStickers.current = stickersUnlocked; // update ref
    }
  }, [stickersUnlocked]);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Top Lottie */}
      <LottieView
        source={journalAnimation}
        autoPlay
        loop
        style={styles.lottie}
      />

      {/* Info Cards */}
      {infoCardContent.map((card, index) => (
        <InfoCard
          key={card.text}
          text={card.text}
          color={card.color}
          index={index}
        />
      ))}

      {/* Micro Prompt */}
      <View style={styles.promptContainer}>
        <Text style={styles.promptText}>{currentPrompt}</Text>
      </View>

      {/* Sticker Progress */}
      {nextSticker && (
        <View style={styles.progressWrapper}>
          <View style={styles.progressContainer}>
            <Animated.View
              style={[styles.progressFill, { width: `${progress * 100}%` }]}
            />
          </View>
          <Text style={styles.progressText}>
            {streak.streakCount}/{nextSticker.requiredStreak} days to unlock
            {nextSticker.name}
          </Text>
        </View>
      )}

      {newSticker && (
        <Animated.View style={[styles.rewardCard, animatedReward]}>
          <Text style={styles.rewardText}>
            Sticker Unlocked! {stickers.find(s => s.id === newSticker)?.name}
          </Text>
          <Image
            source={stickers.find(s => s.id === newSticker)?.image}
            style={{ width: 80, height: 80, marginTop: 10 }}
            resizeMode="contain"
          />
        </Animated.View>
      )}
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
        <Text style={styles.submitText}>{loading ? 'Saving...' : 'Save'}</Text>
      </Pressable>

      <Pressable
        onPress={() => navigation.navigate('Insight')}
        style={({ pressed }) => [
          styles.insightButton,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Text style={styles.insightButtonText}>View Insight</Text>
      </Pressable>

      {/* Reward Animation */}
      <Animated.View style={[styles.rewardCard, animatedReward]}>
        <Text style={styles.rewardText}>Journal Saved! Keep going!</Text>
      </Animated.View>

      {/* Previous Entries */}
      {entries.map((e: JournalEntry) => (
        <View key={e.id} style={styles.entryCard}>
          <Text style={styles.entryText}>{e.entryText}</Text>
          <Text style={styles.entryDate}>
            {e.createdAt.toLocaleDateString()}
          </Text>
        </View>
      ))}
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
  unlockedStickerWrapper: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  stickerEmoji: {
    fontSize: 28,
    marginRight: 8,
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
  insightButton: {
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 25,
    backgroundColor: Colors.primary,
  },
  insightButtonText: {
    color: Colors.surface,
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default JournalScreen;

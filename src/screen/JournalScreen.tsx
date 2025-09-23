import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import LinearGradient from 'react-native-linear-gradient';
import LottieView from 'lottie-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  fetchJournalEntries,
  fetchJournalStreak,
  addJournalEntry,
} from '../store/JournalSlice';
import { microPrompts } from '../constants/microprompt';
import { stickers } from '../constants/stickers';
import { Colors } from '../constants/colors';
import { RootStackParamList } from '../navigation/AppNavigator';
import journalAnimation from '../../assets/lottie/journal.json';

import InfoCarousel from '../components/InfoCarosel';
import MicroPrompt from '../components/MicroPrompt';
import ProgressBar from '../components/ProgressBar';
import StickerReward from '../components/StickerReward';
import JournalModal from '../components/JournalModal';
import JournalEntryList from '../components/JournalEntryList';

const JournalScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const {
    entries = [],
    streak,
    stickersUnlocked,
  } = useSelector((state: RootState) => state.journal);

  const [entryText, setEntryText] = useState('');
  const [currentPrompt, setCurrentPrompt] = useState(
    microPrompts[Math.floor(Math.random() * microPrompts.length)],
  );
  const [showJournal, setShowJournal] = useState(false);
  const [newSticker, setNewSticker] = useState<string | null>(null);
  const [journalsavemessage, setJournalSaveMessage] = useState(false);

  const prevStickers = useRef<string[]>(stickersUnlocked);

  // Fetch entries & streak
  useEffect(() => {
    dispatch(fetchJournalEntries());
    dispatch(fetchJournalStreak());
  }, [dispatch]);

  useEffect(() => {
    if (prevStickers.current.length < stickersUnlocked.length) {
      setNewSticker(stickersUnlocked.at(-1) ?? null);
      prevStickers.current = stickersUnlocked;
    }
  }, [stickersUnlocked]);

  const handleSave = async () => {
    if (!entryText.trim()) return;
    try {
      await dispatch(addJournalEntry({ entryText })).unwrap();
      setEntryText('');
      setJournalSaveMessage(true);

      setTimeout(() => setJournalSaveMessage(false), 1500);
      setCurrentPrompt(
        microPrompts[Math.floor(Math.random() * microPrompts.length)],
      );
    } catch (err) {
      console.log(err);
    }
  };

  const nextSticker = stickers.find(
    s =>
      !stickersUnlocked.includes(s.id) && streak.streakCount < s.requiredStreak,
  );

  return (
    <LinearGradient
      colors={[Colors.primary + '20', Colors.background]}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* Animation */}
        <LottieView
          source={journalAnimation}
          autoPlay
          loop
          style={{
            width: 250,
            height: 250,
            alignSelf: 'center',
            marginBottom: 10,
          }}
        />

        {/* Info */}
        <View style={{ marginBottom: 24 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: '700',
              color: Colors.textPrimary,
              marginBottom: 12,
              textAlign: 'center',
            }}
          >
            Why Journaling Matters
          </Text>
          <InfoCarousel />
        </View>

        {/* Micro Prompt */}
        <View style={{ marginBottom: 24 }}>
          <MicroPrompt text={currentPrompt} />
        </View>

        {/* Progress */}
        {nextSticker && (
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: '700',
                color: Colors.textPrimary,
                marginBottom: 12,
                textAlign: 'center',
              }}
            >
              Your Progress
            </Text>
            <ProgressBar
              streakCount={streak.streakCount}
              nextSticker={nextSticker}
            />
          </View>
        )}

        {/* Sticker Reward */}
        {newSticker && (
          <StickerReward stickerId={newSticker} rewardAnim={{ value: 1 }} />
        )}

        {/* Journal Modal */}
        <JournalModal
          entryText={entryText}
          setEntryText={setEntryText}
          onSave={handleSave}
          onToggleEntries={() => setShowJournal(prev => !prev)}
          showJournal={showJournal}
          onNavigateInsight={() => navigation.navigate('Insight')}
          journalsavemessage={journalsavemessage}
        />

        {/* Journal Entries */}
        {showJournal && <JournalEntryList entries={entries} />}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = {
  gradientContainer: {
    flex: 1,
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  lottie: {
    width: 250,
    height: 250,
    alignSelf: 'center',
    marginBottom: 10,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
};

export default JournalScreen;

import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import LottieView from 'lottie-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  fetchJournalEntries,
  fetchJournalStreak,
  addJournalEntry,
  editJournalEntry,
  deleteJournalEntry,
  JournalEntry,
} from '../store/JournalSlice';
import { microPrompts } from '../constants/microprompt';
import { stickers } from '../constants/stickers';
import { Colors } from '../constants/colors';
import { AppDispatch, RootState } from '../store';
import { RootStackParamList } from '../navigation/AppNavigator';

import InfoCarousel from '../components/InfoCarosel';
import MicroPrompt from '../components/MicroPrompt';
import ProgressBar from '../components/ProgressBar';
import StickerReward from '../components/StickerReward';
import JournalModal from '../components/JournalModal';
import JournalEntryList from '../components/JournalEntryList';

import journalAnimation from '../../assets/lottie/journal.json';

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
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [saving, setSaving] = useState(false);
  const prevStickers = useRef<string[]>(stickersUnlocked);
  const nextSticker = stickers.find(s => s.requiredStreak > streak.streakCount);
  const handleSave = async () => {
    if (!entryText.trim()) return;
    setSaving(true);
    try {
      if (editingEntry) {
        await dispatch(
          editJournalEntry({ id: editingEntry.id!, newText: entryText }),
        ).unwrap();
        setEditingEntry(null);
      } else {
        await dispatch(addJournalEntry({ entryText })).unwrap();
      }
      setEntryText('');
      setJournalSaveMessage(true);
      setTimeout(() => setJournalSaveMessage(false), 1500);
      setCurrentPrompt(
        microPrompts[Math.floor(Math.random() * microPrompts.length)],
      );
    } catch (err) {
      console.log('Save error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setEntryText(entry.entryText);
    setShowJournal(false);
  };

  const handleDelete = (id?: string) => {
    if (!id) return;
    Alert.alert('Delete Entry', 'Are you sure you want to delete this entry?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => dispatch(deleteJournalEntry(id)),
      },
    ]);
  };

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

  useEffect(() => {
    if (newSticker) {
      const timer = setTimeout(() => setNewSticker(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [newSticker]);

  return (
    <LinearGradient
      colors={[Colors.primary + '20', Colors.background]}
      style={styles.gradientContainer}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <LottieView
          source={journalAnimation}
          autoPlay
          loop
          style={styles.lottie}
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why Journaling Matters</Text>
          <InfoCarousel />
        </View>

        <View style={styles.section}>
          <MicroPrompt text={currentPrompt} />
        </View>

        {nextSticker && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Progress</Text>
            <ProgressBar
              streakCount={streak.streakCount}
              nextSticker={nextSticker}
            />
          </View>
        )}

        {newSticker && (
          <StickerReward stickerId={newSticker} rewardAnim={{ value: 1 }} />
        )}

        <JournalModal
          entryText={entryText}
          setEntryText={setEntryText}
          onSave={handleSave}
          onToggleEntries={() => setShowJournal(prev => !prev)}
          showJournal={showJournal}
          onNavigateInsight={() => navigation.navigate('Insight')}
          journalsavemessage={journalsavemessage}
          saving={saving}
        />

        {showJournal && (
          <JournalEntryList
            entries={entries}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientContainer: { flex: 1 },
  scrollContainer: { padding: 20, paddingBottom: 40 },
  lottie: {
    width: 250,
    height: 250,
    alignSelf: 'center',
    marginBottom: 30,
  },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
});

export default JournalScreen;

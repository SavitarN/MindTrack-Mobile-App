import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '../constants/colors';

type Props = {
  entryText: string;
  setEntryText: (text: string) => void;
  onSave: () => void;
  onToggleEntries: () => void;
  showJournal: boolean;
  onNavigateInsight: () => void;
  journalsavemessage: boolean;
  saving: boolean;
};

const JournalModal: React.FC<Props> = ({
  entryText,
  setEntryText,
  onSave,
  onToggleEntries,
  showJournal,
  onNavigateInsight,
  journalsavemessage,
  saving,
}) => {
  const rewardAnim = useSharedValue(journalsavemessage ? 1 : 0);

  const animatedReward = useAnimatedStyle(() => ({
    opacity: withTiming(rewardAnim.value, { duration: 400 }),
    transform: [{ translateY: withTiming(rewardAnim.value ? 0 : 20) }],
  }));

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Write Your Journal</Text>

      <TextInput
        placeholder="Write your thoughts..."
        placeholderTextColor={Colors.textSecondary}
        value={entryText}
        onChangeText={setEntryText}
        style={styles.input}
        multiline
      />

      <View style={styles.buttonRow}>
        <Text
          style={[styles.button, saving && { opacity: 0.7 }]}
          onPress={onSave}
        >
          {saving ? <ActivityIndicator color={Colors.surface} /> : 'Save'}
        </Text>
        <Text style={styles.buttonSecondary} onPress={onToggleEntries}>
          {showJournal ? 'Hide Entries' : 'View Entries'}
        </Text>
        <Text style={styles.buttonSecondary} onPress={onNavigateInsight}>
          Insights
        </Text>
      </View>

      {journalsavemessage && (
        <Animated.View style={[styles.rewardCard, animatedReward]}>
          <Text style={styles.rewardText}>Journal Saved! </Text>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: 18,
    minHeight: 120,
    backgroundColor: Colors.surfaceElevated,
    textAlignVertical: 'top',
    fontSize: 16,
    color: Colors.textPrimary,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 14,
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    backgroundColor: Colors.primary,
    color: Colors.surface,
    textAlign: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    fontWeight: '700',
    marginRight: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  buttonSecondary: {
    flex: 1,
    backgroundColor: Colors.surfaceElevated,
    color: Colors.textPrimary,
    textAlign: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    fontWeight: '600',
    marginLeft: 8,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  rewardCard: {
    backgroundColor: Colors.reward,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  rewardText: {
    color: Colors.textInverse,
    fontWeight: '700',
    fontSize: 16,
  },
});

export default JournalModal;

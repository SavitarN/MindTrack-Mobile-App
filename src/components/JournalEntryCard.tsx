import React from 'react';
import { View, StyleSheet, Text, Pressable } from 'react-native';
import { JournalEntry } from '../store/JournalSlice';
import { Colors } from '../constants/colors';

const moodColors: Record<string, string> = {
  happy: '#FFD700',
  sad: '#6C63FF',
  neutral: '#A0AEC0',
};

type Props = {
  entry: JournalEntry;
  onEdit: (entry: JournalEntry) => void;
  onDelete: (id?: string) => void;
};

const JournalEntryCard: React.FC<Props> = ({ entry, onEdit, onDelete }) => {
  return (
    <View style={styles.entryCard}>
      {entry.mood && (
        <View
          style={[
            styles.moodTag,
            { backgroundColor: moodColors[entry.mood] || Colors.primary },
          ]}
        />
      )}
      <Text style={styles.entryText}>{entry.entryText}</Text>
      <Text style={styles.entryDate}>
        {entry.createdAt.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}
      </Text>

      <View style={styles.actions}>
        <Pressable onPress={() => onEdit(entry)}>
          <Text style={styles.actionText}>Edit</Text>
        </Pressable>
        <Pressable onPress={() => onDelete(entry.id)}>
          <Text style={[styles.actionText, { color: 'red' }]}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  entryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 30,
    marginBottom: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
    position: 'relative',
  },
  entryText: {
    fontSize: 16,
    marginBottom: 10,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  entryDate: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'right',
  },
  moodTag: {
    width: 14,
    height: 14,
    borderRadius: 7,
    position: 'absolute',
    top: 16,
    right: 16,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
    gap: 16,
  },
  actionText: {
    fontSize: 14,
    color: Colors.primary,
  },
});

export default JournalEntryCard;

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { JournalEntry } from '../store/JournalSlice';
import JournalEntryCard from './JournalEntryCard';
import { Colors } from '../constants/colors';

type Props = {
  entries: JournalEntry[];
  onEdit: (entry: JournalEntry) => void;
  onDelete: (id?: string) => void;
};

const JournalEntryList: React.FC<Props> = ({ entries, onDelete, onEdit }) => {
  if (!entries.length) {
    return (
      <View style={styles.container}>
        <Text style={styles.noEntries}>No journal entries yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {entries.map(e => (
        <JournalEntryCard
          key={e.id}
          entry={e}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  noEntries: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontSize: 16,
  },
});

export default JournalEntryList;

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../constants/colors';

interface ActionPanelProps {
  onSave: () => void;
  onViewJournal: () => void;
  onViewInsight: () => void;
  loading?: boolean;
  isJournalOpen?: boolean;
}

const ActionPanel: React.FC<ActionPanelProps> = ({
  onSave,
  onViewJournal,
  onViewInsight,
  loading = false,
  isJournalOpen = false,
}) => {
  return (
    <View style={styles.container}>
      {/* View / Hide Journal */}
      <Pressable
        onPress={onViewJournal}
        style={({ pressed }) => [
          styles.iconButton,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Icon name="book-open-outline" size={28} color={Colors.textPrimary} />
        <Text style={styles.iconText}>
          {isJournalOpen ? 'Hide Journal' : 'Journal'}
        </Text>
      </Pressable>

      {/* Save */}
      <Pressable
        onPress={onSave}
        style={({ pressed }) => [
          styles.saveButton,
          { transform: [{ scale: pressed ? 0.95 : 1 }] },
        ]}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={Colors.surface} size="small" />
        ) : (
          <>
            <Icon
              name="content-save-outline"
              size={32}
              color={Colors.surface}
            />
            <Text style={styles.saveText}>Save</Text>
          </>
        )}
      </Pressable>

      {/* View Insight */}
      <Pressable
        onPress={onViewInsight}
        style={({ pressed }) => [
          styles.iconButton,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Icon name="chart-line" size={28} color={Colors.textPrimary} />
        <Text style={styles.iconText}>Insight</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 12,
    borderRadius: 20,
    marginTop: 20,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    marginTop: 4,
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
});

export default ActionPanel;

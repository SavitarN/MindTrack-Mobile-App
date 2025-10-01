import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
const MicroPrompt: React.FC<{ text: string }> = ({ text }) => (
  <View style={styles.promptContainer}>
    <Text style={styles.promptText}>{text}</Text>
  </View>
);
const styles = StyleSheet.create({
  promptContainer: {
    backgroundColor: Colors.primaryLight,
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
});

export default MicroPrompt;

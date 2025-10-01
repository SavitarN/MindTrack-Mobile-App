import React from 'react';
import { View, Text, Modal, Pressable, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../constants/colors';
import SelfieDiaryScreen from '../screen/SelfieDiaryScreen';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const DiaryModal: React.FC<Props> = ({ visible, onClose }) => (
  <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mood Diary</Text>
        <Pressable onPress={onClose} style={styles.closeButton}>
          <Icon name="close" size={28} color={Colors.textPrimary} />
        </Pressable>
      </View>
      <SelfieDiaryScreen />
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.textSecondary + '20',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  closeButton: {
    padding: 5,
  },
});

export default DiaryModal;

// src/components/SleepLogModal.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/Feather';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { Colors } from '../constants/colors';

interface SleepLogModalProps {
  onClose: () => void;
  onSave: (bed: string, wake: string, hours: number) => void;
}

const SleepLogModal: React.FC<SleepLogModalProps> = ({ onClose, onSave }) => {
  const dispatch = useDispatch<AppDispatch>();
  const [bedTime, setBedTime] = useState(new Date());
  const [wakeTime, setWakeTime] = useState(new Date());
  const [hours, setHours] = useState<number>(0);

  const [showBedPicker, setShowBedPicker] = useState(false);
  const [showWakePicker, setShowWakePicker] = useState(false);

  const handleSave = () => {
    onSave(
      bedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      wakeTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      hours,
    );
    onClose();
  };

  // Calculate sleep hours whenever times change
  useEffect(() => {
    let start = new Date(bedTime);
    let end = new Date(wakeTime);

    // if wake is earlier than bed, assume it's the next day
    if (end <= start) {
      end.setDate(end.getDate() + 1);
    }

    let diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    setHours(parseFloat(diff.toFixed(2)));
  }, [bedTime, wakeTime]);

  return (
    <View style={styles.modalContainer}>
      {/* Close Icon */}
      <TouchableOpacity style={styles.closeIcon} onPress={onClose}>
        <Icon name="x" size={24} color={Colors.textPrimary} />
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>Log Your Sleep</Text>
      </View>

      {/* Bedtime Picker */}
      <TouchableOpacity
        style={styles.inputButton}
        onPress={() => setShowBedPicker(true)}
      >
        <View style={styles.row}>
          <Icon name="moon" size={20} color={Colors.textPrimary} />
          <Text style={styles.inputText}>
            Bedtime:{' '}
            {bedTime.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
        <Icon name="clock" size={20} color="#fff" />
      </TouchableOpacity>
      {showBedPicker && (
        <DateTimePicker
          value={bedTime}
          mode="time"
          is24Hour={false}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(_, selectedDate) => {
            setShowBedPicker(false);
            if (selectedDate) setBedTime(selectedDate);
          }}
        />
      )}

      {/* Wake-up Picker */}
      <TouchableOpacity
        style={styles.inputButton}
        onPress={() => setShowWakePicker(true)}
      >
        <View style={styles.row}>
          <Icon name="sunrise" size={20} color={Colors.textPrimary} />
          <Text style={styles.inputText}>
            Wake-up:{' '}
            {wakeTime.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
        <Icon name="clock" size={20} color="#fff" />
      </TouchableOpacity>
      {showWakePicker && (
        <DateTimePicker
          value={wakeTime}
          mode="time"
          is24Hour={false}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(_, selectedDate) => {
            setShowWakePicker(false);
            if (selectedDate) setWakeTime(selectedDate);
          }}
        />
      )}

      {/* Hours display */}
      <View style={styles.durationCard}>
        <Icon
          name="zap"
          size={20}
          color={Colors.primary}
          style={{ marginRight: 8 }}
        />
        <Text style={styles.hoursText}>Sleep Duration: {hours}h</Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.buttonText}>Save Sleep</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: Colors.surface,
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
  },
  closeIcon: {
    position: 'absolute',
    right: 14,
    top: 14,
    padding: 6,
    zIndex: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 4,
  },
  title: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 8,
  },
  inputButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    padding: 14,
    borderRadius: 14,
    marginVertical: 8,
  },
  inputText: {
    color: Colors.textPrimary,
    fontSize: 16,
    marginLeft: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 14,
    borderRadius: 14,
    marginVertical: 16,
  },
  hoursText: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 16,
  },
  saveButton: {
    backgroundColor: Colors.buttonSecondary,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 16,
  },
  buttonText: {
    color: Colors.buttonSecondaryText,
    fontWeight: '600',
    fontSize: 16,
  },
});

export default SleepLogModal;

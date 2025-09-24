import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchSleepLogs, addSleepLogToFirestore } from '../store/SleepSlice';
import { Colors } from '../constants/colors';
import { SleepCard } from '../components/SleepCard';
import { MeditationCard } from '../components/MeditationCard';
import { meditationData } from '../constants/meditation';
import SleepConsistencyChart from '../components/SleepConsistencyChart';
import SleepLogModal from '../components/SleepLogModal';

const SleepTrackerScreen: React.FC = () => {
  const [showSleepModal, setShowSleepModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const { logs, streak } = useSelector((state: RootState) => state.sleep);

  const todaysLog = logs.find(
    log => log.date === new Date().toISOString().split('T')[0],
  );

  useEffect(() => {
    dispatch(fetchSleepLogs());
  }, [dispatch]);

  const handleSave = (bed: string, wake: string, hours: number) => {
    dispatch(
      addSleepLogToFirestore({
        date: new Date().toISOString().split('T')[0],
        bed,
        wake,
        hours,
      }),
    );
    setShowSleepModal(false);
    setEditMode(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={[Colors.primary + '20', Colors.background]}>
          <Animated.View
            entering={FadeInDown.duration(700)}
            style={{ paddingHorizontal: 20, paddingTop: 50, marginBottom: 25 }}
          >
            <Text style={styles.title}>Recharge & Relax 🌙</Text>
            <Text style={styles.subtitle}>
              Track your sleep and unwind with meditation
            </Text>
          </Animated.View>

          <SleepCard
            log={todaysLog ?? null}
            streak={streak}
            onPressLog={() => {
              setShowSleepModal(true);
              setEditMode(false);
            }}
          />

          {/* {todaysLog && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => {
                setEditMode(true);
                setShowSleepModal(true);
              }}
            >
              <Text style={styles.editButtonText}>Edit Today's Log</Text>
            </TouchableOpacity>
          )} */}

          {showSleepModal && (
            <SleepLogModal
              onSave={handleSave}
              onClose={() => setShowSleepModal(false)}
            />
          )}

          <SleepConsistencyChart logs={logs} />

          <Text style={styles.sectionTitle}>Guided Meditations</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingLeft: 20 }}
          >
            {meditationData.map((item, idx) => (
              <MeditationCard
                key={item.id}
                data={item}
                delay={150 + idx * 120}
              />
            ))}
          </ScrollView>
        </LinearGradient>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    paddingHorizontal: 20,
    marginBottom: 16,
    marginTop: 30,
  },
  editButton: {
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: Colors.primary,
    borderRadius: 8,
  },
  editButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default SleepTrackerScreen;

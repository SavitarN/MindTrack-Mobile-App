import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchSleepLogs, addSleepLogToFirestore } from '../store/SleepSlice';
import { NightColors } from '../constants/colors';
import { SleepCard } from '../components/SleepCard';
import { MeditationCard } from '../components/MeditationCard';
import { meditationData } from '../constants/meditation';
import SleepLogModal from '../components/SleepLogModal';

const SleepTrackerScreen: React.FC = () => {
  const [showSleepModal, setShowSleepModal] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const { logs, streak } = useSelector((state: RootState) => state.sleep);
  console.log('sleep streak', streak);
  const todaysLog = logs.find(
    log => log.date === new Date().toISOString().split('T')[0],
  );

  useEffect(() => {
    dispatch(fetchSleepLogs());
  }, [dispatch]);

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={['#0f2027', '#203a43', '#2c5364']}
        style={{ flex: 1, ...StyleSheet.absoluteFillObject }}
      />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeInDown.duration(700)}
          style={{ paddingHorizontal: 20, paddingTop: 50, marginBottom: 25 }}
        >
          <Text
            style={{
              fontSize: 28,
              fontWeight: '700',
              color: NightColors.title,
            }}
          >
            Recharge & Relax 🌙
          </Text>
          <Text
            style={{ fontSize: 16, color: NightColors.subtitle, marginTop: 6 }}
          >
            Track your sleep and unwind with meditation
          </Text>
        </Animated.View>

        <SleepCard
          log={todaysLog ?? null}
          streak={streak}
          onPressLog={() => setShowSleepModal(true)}
        />

        {showSleepModal && (
          <SleepLogModal
            onSave={(bed, wake, hours) => {
              dispatch(
                addSleepLogToFirestore({
                  date: new Date().toISOString().split('T')[0],
                  bed,
                  wake,
                  hours,
                }),
              );
              setShowSleepModal(false);
            }}
            onClose={() => setShowSleepModal(false)}
          />
        )}

        <Text
          style={{
            fontSize: 20,
            fontWeight: '700',
            color: NightColors.title,
            paddingHorizontal: 20,
            marginBottom: 16,
          }}
        >
          Guided Meditations
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingLeft: 20 }}
        >
          {meditationData.map((item, idx) => (
            <MeditationCard key={item.id} data={item} delay={150 + idx * 120} />
          ))}
        </ScrollView>
      </ScrollView>
    </View>
  );
};

export default SleepTrackerScreen;

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { NightColors } from '../constants/nightColors';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchSleepLogs, addSleepLogToFirestore } from '../store/SleepSlice';

const { width } = Dimensions.get('window');

const meditationData = [
  {
    id: '1',
    title: 'Deep Breathing',
    duration: '10 min',
    image: require('../../assets/meditation-1.jpg'),
  },
  {
    id: '2',
    title: 'Body Scan',
    duration: '15 min',
    image: require('../../assets/meditation-2.jpg'),
  },
  {
    id: '3',
    title: 'Sleep Story',
    duration: '20 min',
    image: require('../../assets/meditation-3.jpg'),
  },
];

const SleepTrackerScreen: React.FC = () => {
  return (
    <View style={{ flex: 1 }}>
      {/* Animated Gradient Background */}
      <LinearGradient
        colors={['#0f2027', '#203a43', '#2c5364']}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View
          entering={FadeInDown.duration(700)}
          style={styles.header}
        >
          <Text style={styles.title}>Recharge & Relax 🌙</Text>
          <Text style={styles.subtitle}>
            Track your sleep and unwind with meditation
          </Text>
        </Animated.View>

        {/* Sleep Log Card */}
        <Animated.View
          entering={ZoomIn.duration(800).delay(100)}
          style={styles.sleepCard}
        >
          <Text style={styles.cardTitle}>Tonight's Sleep</Text>
          <View style={styles.sleepInner}>
            <View style={styles.progressCircle}>
              {/* Placeholder for circular progress */}
              <Text style={styles.hoursText}>7h 30m</Text>
            </View>
            <View style={{ marginLeft: 20 }}>
              <Text style={styles.logText}>Bedtime: 10:45 PM</Text>
              <Text style={styles.logText}>Wake: 6:15 AM</Text>
              <Text style={styles.streakText}>🔥 4-night streak</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.logButton}>
            <Icon name="plus" size={22} color="#fff" />
            <Text style={styles.logButtonText}>Log Sleep</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Meditation Section */}
        <Text style={styles.sectionTitle}>Guided Meditations</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ paddingLeft: 20 }}
        >
          {meditationData.map((item, idx) => (
            <Animated.View
              key={item.id}
              entering={ZoomIn.duration(600).delay(150 + idx * 120)}
              style={styles.meditationCard}
            >
              <ImageBackground
                source={item.image}
                style={styles.meditationImage}
                imageStyle={{ borderRadius: 18 }}
              >
                <View style={styles.overlay} />
                <TouchableOpacity style={styles.playButton}>
                  <Icon name="play" size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.meditationInfo}>
                  <Text style={styles.meditationTitle}>{item.title}</Text>
                  <Text style={styles.meditationDuration}>{item.duration}</Text>
                </View>
              </ImageBackground>
            </Animated.View>
          ))}
        </ScrollView>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 50,
    marginBottom: 25,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: NightColors.title,
  },
  subtitle: {
    fontSize: 16,
    color: NightColors.subtitle,
    marginTop: 6,
  },
  sleepCard: {
    backgroundColor: NightColors.cardBackground,
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: NightColors.cardShadow,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: 30,
  },
  hoursText: {
    color: NightColors.hoursText,
    fontSize: 18,
    fontWeight: '700',
  },
  logText: {
    color: NightColors.logText,
    fontSize: 15,
    marginBottom: 4,
  },
  streakText: {
    color: NightColors.streakText,
    fontSize: 15,
    marginTop: 6,
  },
  logButton: {
    flexDirection: 'row',
    backgroundColor: NightColors.logButtonBackground,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignSelf: 'flex-end',
    marginTop: 16,
  },
  logButtonText: {
    color: NightColors.logButtonText,
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: NightColors.overlay,
    borderRadius: 18,
  },
  playButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: NightColors.playButtonBackground,
    padding: 10,
    borderRadius: 30,
  },
  meditationTitle: {
    color: NightColors.meditationTitle,
    fontSize: 18,
    fontWeight: '700',
  },
  meditationDuration: {
    color: NightColors.meditationDuration,
    marginTop: 4,
  },
});

export default SleepTrackerScreen;

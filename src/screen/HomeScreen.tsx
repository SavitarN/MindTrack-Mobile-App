// src/screen/HomeScreen.tsx
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Button,
  Dimensions,
} from 'react-native';
import { Colors } from '../constants/colors';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { logout as logoutAction } from '../store/AuthSlice';
import auth from '@react-native-firebase/auth';
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
  BounceIn,
  SlideInRight,
} from 'react-native-reanimated';
import { LinearGradient } from 'react-native-linear-gradient';
import { fetchJournalStreak, fetchJournalEntries } from '../store/JournalSlice';
import { fetchMoods } from '../store/moodSlice';
import { fetchSleepLogs, fetchSleepStreak } from '../store/SleepSlice';
import { stickers } from '../constants/stickers';
import { Modal, Image, Pressable } from 'react-native';
import { useState } from 'react';
const { width } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  // Redux state
  const { user } = useSelector((state: RootState) => state.auth);
  const { lastSelectedMood } = useSelector((state: RootState) => state.mood);
  const { streak: sleepStreak } = useSelector(
    (state: RootState) => state.sleep,
  );
  const { streak: journalStreak } = useSelector(
    (state: RootState) => state.journal,
  );
  const [stickerModalVisible, setStickerModalVisible] = useState(false);

  const journalStreakCount = useSelector(
    (state: RootState) => state.journal.streak.streakCount,
  );
  const unlockedStickers = stickers.filter(
    sticker => sticker.requiredStreak <= journalStreak.streakCount,
  );
  useEffect(() => {
    dispatch(fetchMoods());
    dispatch(fetchSleepLogs());
    dispatch(fetchSleepStreak());
    dispatch(fetchJournalStreak());
    dispatch(fetchJournalEntries());
  }, [dispatch]);

  const logout = async () => {
    try {
      await auth().signOut();
      dispatch(logoutAction());
    } catch (error) {
      console.log('Logout Error', error);
    }
  };

  const quickActions = [
    { icon: '🎭', title: 'Mood Log', color: Colors.moodHappy },
    { icon: '📓', title: 'Journal', color: Colors.primary },
    { icon: '🛏', title: 'Sleep Log', color: Colors.secondary },
    { icon: '🧘', title: 'Meditation', color: Colors.moodCalm },
  ];

  const summaryCards = [
    {
      title: 'Mood Today',
      value: lastSelectedMood ? lastSelectedMood : 'No mood yet',
      color: Colors.moodHappy,
      icon: '📈',
    },
    {
      title: 'Sleep Streak',
      value: sleepStreak ? `${sleepStreak} days` : '0 days',
      color: Colors.secondary,
      icon: '🔥',
    },
    {
      title: 'Journal Streak',
      value: journalStreak?.streakCount
        ? `${journalStreak.streakCount} days`
        : '0 days',
      color: Colors.primary,
      icon: '✍️',
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header with Gradient */}
      <LinearGradient
        colors={[Colors.primary + '20', Colors.background]}
        style={styles.headerGradient}
      >
        <Animated.View
          entering={FadeInDown.duration(800).delay(200)}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>
                Hi {user?.displayName || 'User'} 👋
              </Text>
              <Text style={styles.subGreeting}>How are you feeling today?</Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.displayName?.charAt(0) || 'N'}
              </Text>
            </View>
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Summary Cards */}
      <View style={styles.cardRow}>
        {summaryCards.map((item, index) => (
          <Animated.View
            key={index}
            entering={ZoomIn.duration(700).delay(300 + index * 150)}
            style={styles.cardContainer}
          >
            <LinearGradient
              colors={[item.color + '20', Colors.surface]}
              style={styles.card}
            >
              <Text style={styles.cardIcon}>{item.icon}</Text>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={[styles.cardValue, { color: item.color }]}>
                {item.value}
              </Text>
            </LinearGradient>
          </Animated.View>
        ))}
      </View>

      {/* Quick Actions */}
      <Animated.View entering={SlideInRight.duration(600).delay(400)}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <Text style={styles.sectionSubtitle}>
            Start your wellness journey
          </Text>
        </View>
        <View style={styles.quickActions}>
          {quickActions.map((action, index) => (
            <Animated.View
              key={index}
              entering={FadeInUp.duration(600).delay(500 + index * 100)}
            >
              <TouchableOpacity
                style={[styles.actionButton, { borderLeftColor: action.color }]}
              >
                <Text style={styles.actionIcon}>{action.icon}</Text>
                <Text style={styles.actionText}>{action.title}</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(600).delay(900)}>
        <View style={{ marginHorizontal: 20, marginBottom: 30 }}>
          <TouchableOpacity
            style={{
              backgroundColor: Colors.surface,
              padding: 16,
              borderRadius: 12,
              alignItems: 'center',
              shadowColor: Colors.shadow,
              shadowOpacity: 0.1,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 2 },
            }}
            onPress={() => setStickerModalVisible(true)}
          >
            <Text
              style={{
                color: Colors.textPrimary,
                fontWeight: '600',
                fontSize: 16,
              }}
            >
              Your Achievement Stickers 🏆
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Modal
        visible={stickerModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setStickerModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 20,
          }}
        >
          <View
            style={{
              width: '100%',
              backgroundColor: Colors.surface,
              borderRadius: 20,
              padding: 20,
              maxHeight: '80%',
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: 'bold',
                color: Colors.textPrimary,
                marginBottom: 20,
                textAlign: 'center',
              }}
            >
              Your Stickers
            </Text>

            {unlockedStickers.length === 0 ? (
              <Text
                style={{ textAlign: 'center', color: Colors.textSecondary }}
              >
                No stickers unlocked yet. Keep journaling! ✍️
              </Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {unlockedStickers.map(sticker => (
                  <View
                    key={sticker.id}
                    style={{ alignItems: 'center', marginRight: 20 }}
                  >
                    <Image
                      source={sticker.image}
                      style={{ width: 80, height: 80, borderRadius: 12 }}
                      resizeMode="contain"
                    />
                    <Text
                      style={{
                        marginTop: 6,
                        fontSize: 12,
                        color: Colors.textPrimary,
                        textAlign: 'center',
                      }}
                    >
                      {sticker.name}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            )}

            <Pressable
              onPress={() => setStickerModalVisible(false)}
              style={{
                marginTop: 20,
                backgroundColor: Colors.primary,
                paddingVertical: 12,
                borderRadius: 12,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: Colors.surface, fontWeight: '600' }}>
                Close
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      {/* Insights Preview */}
      <Animated.View entering={FadeInUp.duration(600).delay(800)}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Week at a Glance</Text>
          <Text style={styles.sectionSubtitle}>Track your progress</Text>
        </View>
        <LinearGradient
          colors={[Colors.primary + '15', Colors.surface]}
          style={styles.insightsBox}
        >
          <View style={styles.chartPlaceholder}>
            <Text style={styles.chartIcon}>📊</Text>
            <Text style={styles.chartTitle}>Weekly Mood Chart</Text>
            <Text style={styles.chartSubtitle}>Coming soon with analytics</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>78%</Text>
              <Text style={styles.statLabel}>Positivity</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>6.2h</Text>
              <Text style={styles.statLabel}>Avg Sleep</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>4/7</Text>
              <Text style={styles.statLabel}>Active Days</Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Logout Button */}
      <Animated.View entering={FadeInUp.duration(600).delay(1000)}>
        <View style={styles.logoutContainer}>
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: { paddingBottom: 40 },
  headerGradient: {
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  header: {
    marginTop: 50,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  subGreeting: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 6,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: Colors.surface,
    fontSize: 20,
    fontWeight: 'bold',
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginTop: -10,
    marginBottom: 30,
  },
  cardContainer: {
    flex: 1,
    marginHorizontal: 5,
  },
  card: {
    padding: 18,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  cardIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  cardValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 6,
    textAlign: 'center',
  },
  sectionHeader: {
    marginHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 30,
  },
  actionButton: {
    width: (width - 60) / 2,
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 16,
    marginBottom: 15,
    borderLeftWidth: 4,
    shadowColor: Colors.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  actionText: {
    color: Colors.textPrimary,
    fontWeight: '600',
    fontSize: 16,
  },
  insightsBox: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 25,
    shadowColor: Colors.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  chartPlaceholder: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  chartIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '20',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.primary + '30',
  },
  logoutContainer: {
    marginHorizontal: 20,
    marginTop: 20,
  },
  logoutButton: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  logoutText: {
    color: Colors.textSecondary,
    fontWeight: '600',
    fontSize: 16,
  },
});

export default HomeScreen;

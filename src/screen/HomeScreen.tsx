// src/screen/HomeScreen.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Button,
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
} from 'react-native-reanimated';

const HomeScreen: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  const logout = async () => {
    try {
      await auth().signOut();
      dispatch(logoutAction());
    } catch (error) {
      console.log('Logout Error', error);
    }
  };
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Greeting Header */}
      <Animated.View
        entering={FadeInDown.duration(800).delay(200)}
        style={styles.header}
      >
        <Text style={styles.greeting}>Hi Nischal 👋</Text>
        <Text style={styles.subGreeting}>How are you feeling today?</Text>
      </Animated.View>

      {/* Summary Cards */}
      <View style={styles.cardRow}>
        {[
          { title: 'Mood Today', value: '😊 Happy', color: Colors.moodHappy },
          { title: 'Sleep Streak', value: '3 days', color: Colors.accent },
          { title: 'Journal Streak', value: '5 days', color: Colors.primary },
        ].map((item, index) => (
          <Animated.View
            key={index}
            entering={ZoomIn.duration(700).delay(300 + index * 150)}
            style={styles.card}
          >
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={[styles.cardValue, { color: item.color }]}>
              {item.value}
            </Text>
          </Animated.View>
        ))}
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>🎭 Mood Log</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>📓 Journal</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>🛏 Sleep Log</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionText}>🧘 Meditation</Text>
        </TouchableOpacity>
      </View>

      {/* Insights Preview */}
      <Text style={styles.sectionTitle}>Your Week at a Glance</Text>
      <View style={styles.insightsBox}>
        <Text style={styles.insightsText}>📊 Chart will go here</Text>
      </View>
      <View
        style={{
          marginTop: 20,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Button title="Logout (Test)" onPress={logout} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
  },
  header: {
    marginTop: 40,
    marginBottom: 20,
  },
  greeting: {
    fontSize: 26,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  subGreeting: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  card: {
    flex: 1.1,
    backgroundColor: Colors.surface,
    padding: 15,
    marginHorizontal: 3,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  cardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: Colors.textPrimary,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  actionButton: {
    width: '48%',
    backgroundColor: Colors.primary,
    padding: 15,
    borderRadius: 14,
    marginBottom: 12,
  },
  actionText: {
    color: Colors.surface,
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
  insightsBox: {
    backgroundColor: Colors.surface,
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  insightsText: {
    color: Colors.textSecondary,
  },
});

export default HomeScreen;

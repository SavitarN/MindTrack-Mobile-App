// src/components/WeekAtGlance.tsx
import React from 'react';
import { View, Text, Dimensions, ScrollView, StyleSheet } from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { Colors } from '../constants/colors';
import Animated, { FadeInUp } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

// Map moods to numeric scores for chart
const moodScoreMap: Record<string, number> = {
  happy: 5,
  calm: 4,
  neutral: 3,
  anxious: 2,
  sad: 1,
};

const WeekAtGlance: React.FC = () => {
  const { moods } = useSelector((state: RootState) => state.mood);
  const { logs: sleepLogs } = useSelector((state: RootState) => state.sleep);
  const { entries: journalEntries } = useSelector(
    (state: RootState) => state.journal,
  );

  // Last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0]; // YYYY-MM-DD
  });

  // Mood data
  const moodData = last7Days.map(day => {
    const entry = moods.find(m => {
      const createdAtDate =
        m.createdAt instanceof Date ? m.createdAt : m.createdAt.toDate();
      return createdAtDate.toISOString().split('T')[0] === day;
    });
    return entry ? moodScoreMap[entry.moodTag] : 0;
  });

  // Sleep data
  const sleepData = last7Days.map(day => {
    const log = sleepLogs.find(l => l.date === day);
    return log ? log.hours : 0;
  });

  // Journal data
  const journalData = last7Days.map(
    day =>
      journalEntries.filter(e => {
        const createdAtDate =
          e.createdAt instanceof Date ? e.createdAt : e.createdAt.toDate();
        return createdAtDate.toISOString().split('T')[0] === day;
      }).length,
  );

  return (
    <Animated.View entering={FadeInUp.duration(600)}>
      <View style={styles.container}>
        <Text style={styles.header}>Your Week at a Glance</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chartWrapper}>
            {/* Mood Chart */}
            <Text style={styles.chartTitle}>Mood Trend</Text>
            <LineChart
              data={{
                labels: last7Days.map(d => d.slice(5)),
                datasets: [{ data: moodData }],
              }}
              width={Math.max(width, last7Days.length * 50)}
              height={180}
              yAxisLabel=""
              yAxisSuffix=""
              yAxisInterval={1}
              chartConfig={{
                backgroundGradientFrom: Colors.surface,
                backgroundGradientTo: Colors.surface,
                decimalPlaces: 0,
                color: () => Colors.moodHappy,
                labelColor: () => Colors.textSecondary,
                propsForDots: {
                  r: '5',
                  strokeWidth: '2',
                  stroke: Colors.primary,
                },
              }}
              style={styles.chartStyle}
              renderDotContent={({ x, y, index }) => {
                const moodEntry = moods.find(m => {
                  const createdAtDate =
                    m.createdAt instanceof Date
                      ? m.createdAt
                      : m.createdAt.toDate();
                  return (
                    createdAtDate.toISOString().split('T')[0] ===
                    last7Days[index]
                  );
                });

                return (
                  moodEntry && (
                    <Text
                      style={[styles.dotLabel, { left: x - 10, top: y - 20 }]}
                    >
                      {moodEntry.moodTag}
                    </Text>
                  )
                );
              }}
            />

            {/* Journal Chart */}
            <Text style={styles.chartTitle}>Journal Activity</Text>
            <BarChart
              data={{
                labels: last7Days.map(d => d.slice(5)), // MM-DD
                datasets: [{ data: journalData }],
              }}
              width={Math.max(width, last7Days.length * 50)}
              height={160}
              fromZero
              yAxisLabel=""
              yAxisSuffix=""
              chartConfig={{
                backgroundGradientFrom: Colors.surface,
                backgroundGradientTo: Colors.surface,
                decimalPlaces: 0,
                color: () => Colors.primary,
                labelColor: () => Colors.textSecondary,
              }}
              style={styles.chartStyle}
            />
          </View>
        </ScrollView>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  chartWrapper: {
    flexDirection: 'column',
  },
  chartTitle: {
    marginVertical: 8,
    color: Colors.textSecondary,
  },
  chartStyle: {
    borderRadius: 16,
    marginBottom: 20,
  },
  dotLabel: {
    position: 'absolute',
    fontSize: 12,
    color: Colors.textPrimary,
  },
});

export default WeekAtGlance;

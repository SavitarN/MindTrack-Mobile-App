// src/components/WeekAtGlance.tsx
import React from 'react';
import { View, Text, Dimensions, ScrollView, StyleSheet } from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { Colors } from '../constants/colors';
import Animated, { FadeInUp } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

// Map moods to colors for dot representation
const moodColorMap: Record<string, string> = {
  happy: Colors.moodHappy,
  calm: Colors.moodCalm,
  neutral: Colors.textSecondary,
  stressed: Colors.moodStressed,
  angry: Colors.moodAngry,
  sad: Colors.moodSad,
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

  // Most frequent mood per day
  const moodData = last7Days.map(day => {
    const dayMoods = moods.filter(m => {
      const createdAtDate =
        m.createdAt instanceof Date ? m.createdAt : m.createdAt.toDate();
      return createdAtDate.toISOString().split('T')[0] === day;
    });

    if (dayMoods.length === 0) return null;

    const moodCount: Record<string, number> = {};
    dayMoods.forEach(m => {
      moodCount[m.moodTag] = (moodCount[m.moodTag] || 0) + 1;
    });

    const mostFreqMood = Object.keys(moodCount).reduce((a, b) =>
      moodCount[a] > moodCount[b] ? a : b,
    );

    return mostFreqMood; // return mood string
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
            {/* Mood Chart */}
            <Text style={styles.chartTitle}>Mood Trend</Text>
            <View style={styles.moodBarContainer}>
              {moodData.map((mood, index) => {
                return (
                  <View key={index} style={styles.moodBarWrapper}>
                    <View
                      style={{
                        width: 30,
                        height: 40, // fixed height
                        borderRadius: 6,
                        backgroundColor: mood
                          ? moodColorMap[mood]
                          : Colors.textSecondary,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      {mood && (
                        <Text style={{ color: Colors.surface, fontSize: 12 }}>
                          {mood[0].toUpperCase()} {/* first letter or emoji */}
                        </Text>
                      )}
                    </View>
                    <Text style={styles.dayLabel}>
                      {last7Days[index].slice(5)}
                    </Text>
                  </View>
                );
              })}
            </View>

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
              showValuesOnTopOfBars={true} // small numbers above bars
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
  moodBarContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  moodBarWrapper: {
    alignItems: 'center',
    marginHorizontal: 5,
  },
  dayLabel: {
    marginTop: 4,
    fontSize: 10,
    color: Colors.textSecondary,
  },
});

export default WeekAtGlance;

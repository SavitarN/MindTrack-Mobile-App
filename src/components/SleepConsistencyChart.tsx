import { View, Text, Dimensions, StyleSheet } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Colors } from '../constants/colors';

const screenWidth = Dimensions.get('window').width;

const SleepConsistencyChart = ({ logs }: { logs: any[] }) => {
  // Last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split('T')[0];
  });

  const hoursData = last7Days.map(
    day => logs.find(log => log.date === day)?.hours ?? 0,
  );

  const data = {
    labels: last7Days.map(d => new Date(d).getDate().toString()),
    datasets: [
      {
        data: hoursData,
        color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
        strokeWidth: 3,
      },
    ],
    legend: ['Hours Slept'],
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sleep Consistency (Last 7 days)</Text>
      <LineChart
        data={data}
        width={screenWidth - 40}
        height={180}
        yAxisSuffix="h"
        fromZero
        segments={5}
        bezier
        withDots
        withShadow
        chartConfig={{
          backgroundColor: Colors.background,
          backgroundGradientFrom: Colors.background,
          backgroundGradientTo: Colors.surface,
          decimalPlaces: 1,
          color: (opacity = 1) => Colors.secondary,
          labelColor: (opacity = 1) => Colors.textSecondary,
          propsForDots: {
            r: '4',
            strokeWidth: '2',
            stroke: Colors.primary,
          },
          propsForBackgroundLines: {
            strokeDasharray: '', // solid lines
            stroke: Colors.textSecondary + '30',
          },
        }}
        style={styles.chart}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginTop: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 14,
    textAlign: 'center',
  },
  chart: {
    borderRadius: 16,
  },
});

export default SleepConsistencyChart;

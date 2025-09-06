import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ChartBar as BarChart3 } from 'lucide-react-native';
import { theme } from '@/styles/theme';

interface SpendingChartProps {
  period: string;
}

export default function SpendingChart({ period }: SpendingChartProps) {
  // Mock data for demonstration
  const chartData = [
    { day: 'Mon', amount: 85 },
    { day: 'Tue', amount: 120 },
    { day: 'Wed', amount: 95 },
    { day: 'Thu', amount: 160 },
    { day: 'Fri', amount: 220 },
    { day: 'Sat', amount: 140 },
    { day: 'Sun', amount: 75 },
  ];

  const maxAmount = Math.max(...chartData.map(d => d.amount));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Spending Trend</Text>
        <BarChart3 size={20} color={theme.colors.textSecondary} />
      </View>
      
      <View style={styles.chart}>
        {chartData.map((data, index) => (
          <View key={index} style={styles.barContainer}>
            <View style={styles.barWrapper}>
              <View 
                style={[
                  styles.bar,
                  { height: (data.amount / maxAmount) * 100 }
                ]} 
              />
            </View>
            <Text style={styles.dayLabel}>{data.day}</Text>
          </View>
        ))}
      </View>
      
      <Text style={styles.subtitle}>Daily spending over the past week</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
    marginBottom: 16,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
  },
  barWrapper: {
    height: 100,
    width: 20,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  bar: {
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
    minHeight: 4,
  },
  dayLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});
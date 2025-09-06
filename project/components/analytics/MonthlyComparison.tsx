import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Calendar, TrendingUp, TrendingDown } from 'lucide-react-native';

export default function MonthlyComparison() {
  const months = [
    { name: 'Oct', amount: 1456, trend: 'down', percentage: 8 },
    { name: 'Nov', amount: 1500, trend: 'up', percentage: 3 },
    { name: 'Dec', amount: 1380, trend: 'down', percentage: 8 },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Monthly Comparison</Text>
        <Calendar size={20} color="#64748b" />
      </View>
      
      <View style={styles.monthsList}>
        {months.map((month, index) => (
          <View key={index} style={styles.monthRow}>
            <View style={styles.monthInfo}>
              <Text style={styles.monthName}>{month.name}</Text>
              <Text style={styles.monthAmount}>RM{month.amount}</Text>
            </View>
            <View style={styles.trendContainer}>
              {month.trend === 'up' ? (
                <TrendingUp size={16} color="#ef4444" />
              ) : (
                <TrendingDown size={16} color="#10b981" />
              )}
              <Text style={[
                styles.trendText,
                { color: month.trend === 'up' ? '#ef4444' : '#10b981' }
              ]}>
                {month.percentage}%
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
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
    color: '#1e293b',
  },
  monthsList: {
    gap: 16,
  },
  monthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  monthInfo: {
    flex: 1,
  },
  monthName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
    marginBottom: 4,
  },
  monthAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
});
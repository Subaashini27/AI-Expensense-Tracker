import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TriangleAlert as AlertTriangle, TrendingUp } from 'lucide-react-native';

export default function ForecastAlert() {
  return (
    <View style={styles.container}>
      <View style={styles.alertCard}>
        <View style={styles.iconContainer}>
          <AlertTriangle size={20} color="#ef4444" />
        </View>
        <View style={styles.alertContent}>
          <Text style={[styles.alertTitle, { color: '#991b1b' }]}>Budget Alert</Text>
          <Text style={[styles.alertDescription, { color: '#b91c1c' }]}>
            You may exceed your food budget this week. You've spent RM180 of RM200 allocated.
          </Text>
        </View>
      </View>
      
      <View style={styles.forecastCard}>
        <View style={styles.iconContainer}>
          <TrendingUp size={20} color="#14B8A6" />
        </View>
        <View style={styles.forecastContent}>
          <Text style={styles.forecastTitle}>AI Forecast</Text>
          <Text style={styles.forecastDescription}>
            Based on your spending patterns, you're on track to spend RM1,750 this month.
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  alertCard: {
    backgroundColor: '#fee2e2',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    borderLeftWidth: 6,
    borderLeftColor: '#ef4444',
  },
  forecastCard: {
    backgroundColor: '#f0fdfa',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderLeftWidth: 4,
    borderLeftColor: '#14B8A6',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  forecastContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
    marginBottom: 4,
  },
  alertDescription: {
    fontSize: 13,
    color: '#78350f',
    lineHeight: 18,
  },
  forecastTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#065f46',
    marginBottom: 4,
  },
  forecastDescription: {
    fontSize: 13,
    color: '#047857',
    lineHeight: 18,
  },
});
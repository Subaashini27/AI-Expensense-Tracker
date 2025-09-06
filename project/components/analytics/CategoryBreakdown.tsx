import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ChartPie as PieChart } from 'lucide-react-native';

export default function CategoryBreakdown() {
  const categories = [
    { name: 'Food & Dining', amount: 450, percentage: 30, color: '#ef4444' },
    { name: 'Transportation', amount: 225, percentage: 15, color: '#3b82f6' },
    { name: 'Shopping', amount: 330, percentage: 22, color: '#ec4899' },
    { name: 'Entertainment', amount: 150, percentage: 10, color: '#8b5cf6' },
    { name: 'Groceries', amount: 300, percentage: 20, color: '#10b981' },
    { name: 'Utilities', amount: 45, percentage: 3, color: '#6b7280' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Category Breakdown</Text>
        <PieChart size={20} color="#64748b" />
      </View>
      
      <View style={styles.categoriesList}>
        {categories.map((category, index) => (
          <View key={index} style={styles.categoryRow}>
            <View style={styles.categoryLeft}>
              <View style={[styles.colorIndicator, { backgroundColor: category.color }]} />
              <Text style={styles.categoryName}>{category.name}</Text>
            </View>
            <View style={styles.categoryRight}>
              <Text style={styles.categoryAmount}>RM{category.amount}</Text>
              <Text style={styles.categoryPercentage}>{category.percentage}%</Text>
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
    color: '#1e293b',
  },
  categoriesList: {
    gap: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    flex: 1,
  },
  categoryRight: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  categoryPercentage: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
});
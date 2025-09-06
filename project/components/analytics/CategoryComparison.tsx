import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react-native';

interface CategoryComparisonProps {
  data: Array<{ name: string; amount: number; percentage: number; color: string; trend: number }>;
}

export default function CategoryComparison({ data }: CategoryComparisonProps) {
  const sortedData = [...data].sort((a, b) => b.amount - a.amount);
  const top3 = sortedData.slice(0, 3);
  const maxAmount = Math.max(...data.map(d => d.amount));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Category Comparison</Text>
        <BarChart3 size={20} color="#64748b" />
      </View>

      <View style={styles.chartContainer}>
        {sortedData.map((category, index) => {
          const isTop3 = top3.some(top => top.name === category.name);
          const barHeight = (category.amount / maxAmount) * 120;
          
          return (
            <View key={index} style={styles.barRow}>
              <View style={styles.categoryInfo}>
                <View style={styles.categoryLeft}>
                  <View style={[styles.colorIndicator, { backgroundColor: category.color }]} />
                  <Text style={[
                    styles.categoryName,
                    isTop3 && styles.top3CategoryName
                  ]}>
                    {category.name}
                  </Text>
                </View>
                <View style={styles.categoryStats}>
                  <Text style={[
                    styles.categoryAmount,
                    isTop3 && styles.top3CategoryAmount
                  ]}>
                    RM{category.amount}
                  </Text>
                  <View style={styles.trendContainer}>
                    {category.trend >= 0 ? (
                      <TrendingUp size={12} color="#ef4444" />
                    ) : (
                      <TrendingDown size={12} color="#10b981" />
                    )}
                    <Text style={[
                      styles.trendText,
                      { color: category.trend >= 0 ? '#ef4444' : '#10b981' }
                    ]}>
                      {Math.abs(category.trend)}%
                    </Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.barContainer}>
                <View style={[
                  styles.bar,
                  { 
                    height: barHeight,
                    backgroundColor: isTop3 ? category.color : '#e2e8f0',
                    opacity: isTop3 ? 1 : 0.6
                  }
                ]} />
                <Text style={styles.percentageText}>{category.percentage}%</Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.top3Section}>
        <Text style={styles.top3Title}>Top 3 Categories</Text>
        <View style={styles.top3List}>
          {top3.map((category, index) => (
            <View key={index} style={styles.top3Item}>
              <View style={styles.rankBadge}>
                <Text style={styles.rankText}>{index + 1}</Text>
              </View>
              <View style={styles.top3Info}>
                <Text style={styles.top3Name}>{category.name}</Text>
                <Text style={styles.top3Amount}>RM{category.amount}</Text>
              </View>
              <View style={[styles.top3Color, { backgroundColor: category.color }]} />
            </View>
          ))}
        </View>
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
  chartContainer: {
    gap: 16,
    marginBottom: 24,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryInfo: {
    flex: 1,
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
    marginRight: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    flex: 1,
  },
  top3CategoryName: {
    fontWeight: '600',
    color: '#1e293b',
  },
  categoryStats: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  top3CategoryAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  trendText: {
    fontSize: 10,
    fontWeight: '500',
  },
  barContainer: {
    alignItems: 'center',
    width: 60,
  },
  bar: {
    width: 20,
    borderRadius: 4,
    minHeight: 4,
    marginBottom: 4,
  },
  percentageText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '500',
  },
  top3Section: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 16,
  },
  top3Title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  top3List: {
    gap: 12,
  },
  top3Item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#14B8A6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  top3Info: {
    flex: 1,
  },
  top3Name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  top3Amount: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  top3Color: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
}); 
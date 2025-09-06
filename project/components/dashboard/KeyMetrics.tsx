import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react-native';
import { theme } from '@/styles/theme';
import DataService from '@/services/dataService';

interface KeyMetricsData {
  totalSpent: number;
  budgetUsedPercent: number;
  topCategories: Array<{ name: string; amount: number; percentage: number }>;
  isOverBudget: boolean;
  weeklyTrend: 'up' | 'down' | 'stable';
}

/**
 * KEY METRICS COMPONENT
 * 
 * Shows the most important financial metrics at a glance:
 * 1. TOTAL SPENT - Current month spending
 * 2. BUDGET USAGE - Percentage of monthly budget used
 * 3. TOP 3 CATEGORIES - Biggest spending areas
 * 4. TREND INDICATORS - Visual cues for spending direction
 */
export default function KeyMetrics() {
  const [metrics, setMetrics] = useState<KeyMetricsData>({
    totalSpent: 0,
    budgetUsedPercent: 0,
    topCategories: [],
    isOverBudget: false,
    weeklyTrend: 'stable'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadKeyMetrics();
  }, []);

  /**
   * LOAD KEY METRICS
   * Calculates and loads all key financial metrics
   */
  const loadKeyMetrics = async () => {
    try {
      setLoading(true);
      
      // Get data from services
      const [transactions, budget] = await Promise.all([
        DataService.getRecentTransactions(),
        DataService.getBudget()
      ]);

      // Calculate total spent this month
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      
      const monthlyExpenses = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return t.type === 'expense' && 
               transactionDate.getMonth() === currentMonth &&
               transactionDate.getFullYear() === currentYear;
      });

      const totalSpent = monthlyExpenses.reduce((sum, t) => sum + Math.abs(t.amount), 0);
      const budgetUsedPercent = budget.monthly > 0 ? (totalSpent / budget.monthly) * 100 : 0;

      // Calculate top categories
      const categoryTotals: Record<string, number> = {};
      monthlyExpenses.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + Math.abs(t.amount);
      });

      const topCategories = Object.entries(categoryTotals)
        .map(([name, amount]) => ({
          name,
          amount,
          percentage: totalSpent > 0 ? (amount / totalSpent) * 100 : 0
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 3);

      // Calculate weekly trend (comparing last 7 days vs previous 7 days)
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

      const lastWeekSpending = transactions
        .filter(t => t.type === 'expense' && new Date(t.date) >= sevenDaysAgo)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

      const previousWeekSpending = transactions
        .filter(t => t.type === 'expense' && 
                new Date(t.date) >= fourteenDaysAgo && 
                new Date(t.date) < sevenDaysAgo)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

      let weeklyTrend: 'up' | 'down' | 'stable' = 'stable';
      if (previousWeekSpending > 0) {
        const change = ((lastWeekSpending - previousWeekSpending) / previousWeekSpending) * 100;
        if (change > 10) weeklyTrend = 'up';
        else if (change < -10) weeklyTrend = 'down';
      }

      setMetrics({
        totalSpent,
        budgetUsedPercent,
        topCategories,
        isOverBudget: budgetUsedPercent > 100,
        weeklyTrend
      });
    } catch (error) {
      console.error('Error loading key metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * GET BUDGET STATUS COLOR
   * Returns appropriate color based on budget usage
   */
  const getBudgetStatusColor = () => {
    if (metrics.budgetUsedPercent >= 100) return theme.colors.danger;
    if (metrics.budgetUsedPercent >= 80) return theme.colors.warning;
    if (metrics.budgetUsedPercent >= 60) return theme.colors.info;
    return theme.colors.success;
  };

  /**
   * GET TREND ICON AND COLOR
   */
  const getTrendIndicator = () => {
    switch (metrics.weeklyTrend) {
      case 'up':
        return { Icon: TrendingUp, color: theme.colors.danger };
      case 'down':
        return { Icon: TrendingDown, color: theme.colors.success };
      default:
        return { Icon: AlertCircle, color: theme.colors.textSecondary };
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingCard}>
          <Text style={styles.loadingText}>Loading metrics...</Text>
        </View>
      </View>
    );
  }

  const { Icon: TrendIcon, color: trendColor } = getTrendIndicator();

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Key Metrics</Text>
      
      {/* Main Metrics Row */}
      <View style={styles.metricsRow}>
        {/* Total Spent */}
        <View style={[styles.metricCard, styles.totalSpentCard]}>
          <Text style={styles.metricLabel}>Total Spent</Text>
          <Text style={styles.metricValue}>RM{metrics.totalSpent.toFixed(2)}</Text>
          <View style={styles.trendContainer}>
            <TrendIcon size={16} color={trendColor} />
            <Text style={[styles.trendText, { color: trendColor }]}>
              {metrics.weeklyTrend === 'up' ? 'Higher' : 
               metrics.weeklyTrend === 'down' ? 'Lower' : 'Stable'} this week
            </Text>
          </View>
        </View>

        {/* Budget Usage */}
        <View style={[styles.metricCard, styles.budgetCard]}>
          <Text style={styles.metricLabel}>Budget Used</Text>
          <Text style={[styles.metricValue, { color: getBudgetStatusColor() }]}>
            {metrics.budgetUsedPercent.toFixed(0)}%
          </Text>
          <View style={styles.budgetBar}>
            <View 
              style={[
                styles.budgetProgress, 
                { 
                  width: `${Math.min(metrics.budgetUsedPercent, 100)}%`,
                  backgroundColor: getBudgetStatusColor()
                }
              ]} 
            />
          </View>
          {metrics.isOverBudget && (
            <Text style={styles.overBudgetText}>Over budget!</Text>
          )}
        </View>
      </View>

      {/* Top Categories */}
      <View style={styles.categoriesCard}>
        <Text style={styles.categoriesTitle}>Top Spending Categories</Text>
        {metrics.topCategories.length > 0 ? (
          <View style={styles.categoriesList}>
            {metrics.topCategories.map((category, index) => (
              <View key={category.name} style={styles.categoryItem}>
                <View style={styles.categoryRank}>
                  <Text style={styles.rankNumber}>{index + 1}</Text>
                </View>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <Text style={styles.categoryAmount}>RM{category.amount.toFixed(2)}</Text>
                </View>
                <View style={styles.categoryPercentage}>
                  <Text style={styles.percentageText}>
                    {category.percentage.toFixed(0)}%
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.noDataText}>No spending data available</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  
  // Loading
  loadingCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  
  // Metrics Row
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  totalSpentCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  budgetCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.info,
  },
  metricLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontWeight: '500',
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  
  // Trend Indicator
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '500',
  },
  
  // Budget Progress
  budgetBar: {
    height: 6,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 3,
    overflow: 'hidden',
  },
  budgetProgress: {
    height: '100%',
    borderRadius: 3,
  },
  overBudgetText: {
    fontSize: 12,
    color: theme.colors.danger,
    fontWeight: '600',
    marginTop: 4,
  },
  
  // Categories
  categoriesCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  categoriesTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  categoriesList: {
    gap: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryRank: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  categoryAmount: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  categoryPercentage: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  percentageText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  noDataText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
});






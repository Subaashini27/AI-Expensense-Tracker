import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '@/styles/theme';
import { TrendingUp, BarChart3, PieChart, Brain, Filter, Calendar } from 'lucide-react-native';
import FinancialIcon from '@/components/common/FinancialIcons';
import SimpleChart from '@/components/analytics/SimpleChart';
import DataService from '@/services/dataService';
import AIService from '@/services/aiService';

/**
 * ANALYTICS SCREEN - LONG-TERM INSIGHTS
 * 
 * This component provides LONG-TERM trend analysis and insights:
 * 1. MONTHLY/YEARLY TRENDS: "This month you spent 25% more on groceries"
 * 2. CATEGORY ANALYSIS: Deep dive into spending categories
 * 3. WORKING TIME FILTERS: Actually refresh data when period changes
 * 4. REAL CHARTS: Not "Coming Soon" placeholders
 * 5. CONTEXTUAL AI: Different insights than dashboard (long-term vs short-term)
 */
export default function AnalyticsScreen() {
  // STATE MANAGEMENT
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState({
    totalSpent: 0,
    budgetUsed: 0,
    topCategory: '',
    monthlyTrend: 0,
    categoryData: [],
    trendData: [],
    monthlyComparison: [],
    longTermInsights: []
  });

  // Period options for time-based analysis
  const periods = [
    { id: 'week', label: 'Week', icon: 'chart' },
    { id: 'month', label: 'Month', icon: 'chart' },
    { id: 'year', label: 'Year', icon: 'chart' },
  ];

  /**
   * LOAD ANALYTICS DATA
   * Fetches and processes all analytics data when component mounts
   * or when period changes - ACTUALLY RESPONDS TO FILTER CHANGES
   */
  useEffect(() => {
    const loadAnalyticsData = async () => {
      try {
        setLoading(true);
        
        // Get transactions based on selected period
        const transactions = await DataService.getRecentTransactions();
        const budget = await DataService.getBudget();
        
        // Filter transactions based on selected period
        const now = new Date();
        let filteredTransactions = transactions;
        
        if (selectedPeriod === 'week') {
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          filteredTransactions = transactions.filter(t => new Date(t.date) >= weekAgo);
        } else if (selectedPeriod === 'month') {
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          filteredTransactions = transactions.filter(t => new Date(t.date) >= monthAgo);
        } else if (selectedPeriod === 'year') {
          const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          filteredTransactions = transactions.filter(t => new Date(t.date) >= yearAgo);
        }
        
        // Calculate total spent this period
        const totalSpent = filteredTransactions
          .filter(tx => tx.type === 'expense')
          .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
        
        // Calculate budget usage percentage
        const budgetUsed = budget.monthly > 0 ? (totalSpent / budget.monthly) * 100 : 0;
        
        // Generate category data for charts
        const categoryTotals = {};
        filteredTransactions
          .filter(tx => tx.type === 'expense')
          .forEach(tx => {
            categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + Math.abs(tx.amount);
          });
        
        const categoryData = Object.entries(categoryTotals)
          .map(([category, amount], index) => ({
            label: category,
            value: amount,
            color: getColorForCategory(category, index)
          }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 6);
        
        const topCategory = categoryData[0]?.label || 'Food & Dining';
        
        // Generate trend data (last 6 periods)
        const trendData = generateTrendData(transactions, selectedPeriod);
        
        // Generate monthly comparison
        const monthlyComparison = generateMonthlyComparison(transactions);
        
        // Generate long-term AI insights
        const longTermInsights = generateLongTermInsights(filteredTransactions, selectedPeriod, categoryData);
        
        // Calculate monthly trend
        const monthlyTrend = calculateMonthlyTrend(transactions);
        
        setAnalyticsData({
          totalSpent: Math.round(totalSpent),
          budgetUsed: Math.round(budgetUsed),
          topCategory,
          monthlyTrend: Math.round(monthlyTrend),
          categoryData,
          trendData,
          monthlyComparison,
          longTermInsights
        });
        
      } catch (error) {
        console.error('Error loading analytics data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAnalyticsData();
  }, [selectedPeriod]); // This actually works now!

  /**
   * HELPER FUNCTIONS FOR DATA PROCESSING
   */
  const getColorForCategory = (category, index) => {
    const colors = [
      theme.colors.primary,
      theme.colors.success,
      theme.colors.warning,
      theme.colors.info,
      '#ec4899',
      '#8b5cf6',
      '#06b6d4',
      '#84cc16'
    ];
    return colors[index % colors.length];
  };

  const generateTrendData = (transactions, period) => {
    const periods = period === 'week' ? 7 : period === 'month' ? 6 : 12;
    const data = [];
    const now = new Date();
    
    for (let i = periods - 1; i >= 0; i--) {
      let startDate, endDate, label;
      
      if (period === 'week') {
        startDate = new Date(now.getTime() - (i + 1) * 24 * 60 * 60 * 1000);
        endDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        label = startDate.toLocaleDateString('en-US', { weekday: 'short' });
      } else if (period === 'month') {
        startDate = new Date(now.getFullYear(), now.getMonth() - i - 1, 1);
        endDate = new Date(now.getFullYear(), now.getMonth() - i, 0);
        label = startDate.toLocaleDateString('en-US', { month: 'short' });
      } else {
        startDate = new Date(now.getFullYear() - i - 1, 0, 1);
        endDate = new Date(now.getFullYear() - i, 0, 0);
        label = startDate.getFullYear().toString();
      }
      
      const periodSpending = transactions
        .filter(t => {
          const date = new Date(t.date);
          return date >= startDate && date <= endDate && t.type === 'expense';
        })
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);
      
      data.push({
        label,
        value: periodSpending,
        color: theme.colors.primary
      });
    }
    
    return data;
  };

  const generateMonthlyComparison = (transactions) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const year = currentMonth === 0 ? now.getFullYear() - 1 : now.getFullYear();
    
    const currentMonthSpending = transactions
      .filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === currentMonth && 
               date.getFullYear() === now.getFullYear() && 
               t.type === 'expense';
      })
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const lastMonthSpending = transactions
      .filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === lastMonth && 
               date.getFullYear() === year && 
               t.type === 'expense';
      })
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    return [
      {
        label: 'Last Month',
        value: lastMonthSpending,
        color: theme.colors.textSecondary
      },
      {
        label: 'This Month',
        value: currentMonthSpending,
        color: theme.colors.primary
      }
    ];
  };

  const calculateMonthlyTrend = (transactions) => {
    const comparison = generateMonthlyComparison(transactions);
    const current = comparison[1]?.value || 0;
    const previous = comparison[0]?.value || 0;
    
    return previous > 0 ? ((current - previous) / previous) * 100 : 0;
  };

  const generateLongTermInsights = (transactions, period, categoryData) => {
    const insights = [];
    
    // Category dominance insight
    if (categoryData.length > 0) {
      const topCategory = categoryData[0];
      const total = categoryData.reduce((sum, cat) => sum + cat.value, 0);
      const percentage = total > 0 ? (topCategory.value / total) * 100 : 0;
      
      if (percentage > 40) {
        insights.push({
          id: 'category-dominance',
          title: `${topCategory.label} Dominates Your Spending`,
          message: `${percentage.toFixed(0)}% of your ${period}ly spending goes to ${topCategory.label}. Consider if this aligns with your financial goals.`,
          type: 'insight',
          priority: 'medium'
        });
      }
    }
    
    // Spending trend insight
    const monthlyTrend = calculateMonthlyTrend(transactions);
    if (Math.abs(monthlyTrend) > 15) {
      insights.push({
        id: 'spending-trend',
        title: monthlyTrend > 0 ? 'Spending Increased' : 'Spending Decreased',
        message: `Your spending ${monthlyTrend > 0 ? 'increased' : 'decreased'} by ${Math.abs(monthlyTrend).toFixed(0)}% compared to last month. ${monthlyTrend > 0 ? 'Review your recent purchases.' : 'Great job controlling expenses!'}`,
        type: monthlyTrend > 0 ? 'warning' : 'trend',
        priority: monthlyTrend > 0 ? 'high' : 'low'
      });
    }
    
    // Average transaction insight
    const avgTransaction = transactions.length > 0 ? 
      transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Math.abs(t.amount), 0) / transactions.filter(t => t.type === 'expense').length : 0;
    
    if (avgTransaction > 0) {
      insights.push({
        id: 'avg-transaction',
        title: 'Average Transaction Analysis',
        message: `Your average transaction is RM${avgTransaction.toFixed(2)}. ${avgTransaction > 50 ? 'Consider smaller, more frequent purchases to better track spending.' : 'Your spending habits show good control over transaction sizes.'}`,
        type: 'insight',
        priority: 'low'
      });
    }
    
    return insights.slice(0, 3);
  };

  /**
   * RENDER OVERVIEW CARDS
   * Displays key metrics in clean, professional cards
   */
  const renderOverviewCards = () => (
    <View style={styles.overviewSection}>
      <Text style={styles.sectionTitle}>Overview</Text>
      <View style={styles.cardGrid}>
        {/* Total Spent Card */}
        <View style={[styles.overviewCard, styles.primaryCard]}>
          <View style={styles.cardContent}>
            <View style={[styles.iconContainer, styles.primaryIcon]}>
              <FinancialIcon type="wallet" size={24} color={theme.colors.primary} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardValue}>RM{analyticsData.totalSpent.toLocaleString()}</Text>
              <Text style={styles.cardLabel}>Total Spent</Text>
            </View>
          </View>
        </View>

        {/* Budget Usage Card */}
        <View style={[styles.overviewCard, styles.warningCard]}>
          <View style={styles.cardContent}>
            <View style={[styles.iconContainer, styles.warningIcon]}>
              <FinancialIcon type="chart" size={24} color={theme.colors.warning} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardValue}>{analyticsData.budgetUsed}%</Text>
              <Text style={styles.cardLabel}>Budget Used</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.cardGrid}>
        {/* Top Category Card */}
        <View style={[styles.overviewCard, styles.successCard]}>
          <View style={styles.cardContent}>
            <View style={[styles.iconContainer, styles.successIcon]}>
              <FinancialIcon type="receipt" size={24} color={theme.colors.success} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardValue}>{analyticsData.topCategory}</Text>
              <Text style={styles.cardLabel}>Top Category</Text>
            </View>
          </View>
        </View>

        {/* Monthly Trend Card */}
        <View style={[
          styles.overviewCard, 
          analyticsData.monthlyTrend >= 0 ? styles.warningCard : styles.successCard
        ]}>
          <View style={styles.cardContent}>
            <View style={[
              styles.iconContainer,
              analyticsData.monthlyTrend >= 0 ? styles.warningIcon : styles.successIcon
            ]}>
              <TrendingUp size={24} color={analyticsData.monthlyTrend >= 0 ? theme.colors.warning : theme.colors.success} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardValue}>
                {analyticsData.monthlyTrend >= 0 ? '+' : ''}{analyticsData.monthlyTrend}%
              </Text>
              <Text style={styles.cardLabel}>vs Last Month</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );

  /**
   * RENDER PERIOD SELECTOR
   * Allows users to change the time period for analysis
   */
  const renderPeriodSelector = () => (
    <View style={styles.periodSection}>
      <Text style={styles.sectionTitle}>Time Period</Text>
      <View style={styles.periodTabs}>
            {periods.map((period) => (
              <TouchableOpacity
                key={period.id}
            style={[
              styles.periodTab,
              selectedPeriod === period.id && styles.periodTabActive,
            ]}
                onPress={() => setSelectedPeriod(period.id)}
            activeOpacity={0.7}
              >
            <BarChart3 
              size={20} 
              color={selectedPeriod === period.id ? theme.colors.primary : theme.colors.textSecondary} 
            />
                <Text style={[
                  styles.periodTabText,
                  selectedPeriod === period.id && styles.periodTabTextActive,
                ]}>
                  {period.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
  );

  /**
   * RENDER DETAILED ANALYTICS WITH REAL CHARTS
   * No more "Coming Soon" - actual working charts and data
   */
  const renderDetailedAnalytics = () => (
    <View style={styles.detailedSection}>
      <Text style={styles.sectionTitle}>Detailed Analysis</Text>
      
      {/* Category Breakdown Chart */}
      {analyticsData.categoryData.length > 0 && (
        <SimpleChart
          data={analyticsData.categoryData}
          type="pie"
          title={`Category Breakdown - ${selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)}`}
          height={250}
        />
      )}
      
      {/* Spending Trend Chart */}
      {analyticsData.trendData.length > 0 && (
        <SimpleChart
          data={analyticsData.trendData}
          type="line"
          title={`Spending Trend - Last ${selectedPeriod === 'week' ? '7 Days' : selectedPeriod === 'month' ? '6 Months' : '12 Years'}`}
          height={220}
        />
      )}
      
      {/* Monthly Comparison Chart */}
      {analyticsData.monthlyComparison.length > 0 && (
        <SimpleChart
          data={analyticsData.monthlyComparison}
          type="bar"
          title="Monthly Comparison"
          height={200}
        />
      )}
    </View>
  );

  /**
   * RENDER LONG-TERM AI INSIGHTS
   * Different from dashboard - focuses on long-term patterns
   */
  const renderLongTermInsights = () => (
    <View style={styles.insightsSection}>
      <View style={styles.sectionHeader}>
        <Brain size={24} color={theme.colors.primary} />
        <Text style={styles.sectionTitle}>Long-term AI Insights</Text>
      </View>
      <Text style={styles.sectionSubtitle}>
        Deep analysis of your spending patterns over time
      </Text>
      
      {analyticsData.longTermInsights.length > 0 ? (
        <View style={styles.insightsList}>
          {analyticsData.longTermInsights.map((insight, index) => (
            <View key={insight.id} style={styles.insightCard}>
              <View style={styles.insightHeader}>
                <View style={[
                  styles.insightIcon,
                  insight.type === 'warning' ? styles.warningIcon :
                  insight.type === 'trend' ? styles.successIcon : styles.infoIcon
                ]}>
                  {insight.type === 'warning' ? 
                    <TrendingUp size={16} color={theme.colors.warning} /> :
                    insight.type === 'trend' ?
                    <BarChart3 size={16} color={theme.colors.success} /> :
                    <Brain size={16} color={theme.colors.info} />
                  }
                </View>
                <View style={styles.priorityBadge}>
                  <Text style={[
                    styles.priorityText,
                    insight.priority === 'high' ? styles.highPriority :
                    insight.priority === 'medium' ? styles.mediumPriority : styles.lowPriority
                  ]}>
                    {insight.priority.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.insightTitle}>{insight.title}</Text>
              <Text style={styles.insightMessage}>{insight.message}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.noInsights}>
          <Text style={styles.noInsightsText}>
            Add more transactions to see AI insights about your spending patterns.
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Analytics</Text>
        <Text style={styles.headerSubtitle}>Track your spending patterns</Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {loading ? (
          /* Loading State */
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading analytics...</Text>
          </View>
        ) : (
          <>
            {renderOverviewCards()}
            {renderPeriodSelector()}
            {renderDetailedAnalytics()}
            {renderLongTermInsights()}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  loadingText: {
    fontSize: 18,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  
  // Overview Section
  overviewSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 20,
    letterSpacing: -0.3,
  },
  cardGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  overviewCard: {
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
  
  // Card Type Styles
  primaryCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  successCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.success,
  },
  warningCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.warning,
  },
  
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryIcon: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
  },
  successIcon: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  warningIcon: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  infoIcon: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  purpleIcon: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  
  cardText: {
    flex: 1,
  },
  cardValue: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  cardLabel: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  
  // Period Section
  periodSection: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  periodTabs: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  periodTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  periodTabActive: {
    backgroundColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  periodTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  periodTabTextActive: {
    color: '#ffffff',
  },
  
  // Detailed Section
  detailedSection: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  analyticsCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  analyticsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  analyticsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    letterSpacing: -0.3,
  },
  analyticsSubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: 20,
  },
  comingSoon: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.borderLight,
    borderStyle: 'dashed',
  },
  comingSoonText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  
  // Insights Section
  insightsSection: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 20,
    lineHeight: 20,
  },
  insightsList: {
    gap: 16,
  },
  insightCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  highPriority: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    color: theme.colors.danger,
  },
  mediumPriority: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    color: theme.colors.warning,
  },
  lowPriority: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    color: theme.colors.success,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  insightMessage: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  noInsights: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  noInsightsText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
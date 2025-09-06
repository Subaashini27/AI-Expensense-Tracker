import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import GradientCard from '@/components/common/GradientCard';
import FinancialIcon from '@/components/common/FinancialIcons';
import DataService from '@/services/dataService';
import { theme } from '@/styles/theme';

export default function DynamicStatsCards() {
  const [loading, setLoading] = useState(true);
  const [weeklyAverage, setWeeklyAverage] = useState(0);
  const [budgetUsed, setBudgetUsed] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const budget = await DataService.getBudget();
        const all = await DataService.getTransactions();
        const current = await DataService.getCurrentMonthTransactions();

        const fourWeeksAgo = new Date();
        fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
        const recent = all.filter(t => new Date(t.date) >= fourWeeksAgo && t.type === 'expense');
        const weekly = recent.length > 0 ? recent.reduce((s, t) => s + Math.abs(t.amount), 0) / 4 : 0;
        setWeeklyAverage(weekly);

        const spent = current.filter(t => t.type === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);
        const used = budget.monthly > 0 ? (spent / budget.monthly) * 100 : 0;
        setBudgetUsed(used);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <View style={styles.statsContainer}>
      <View style={[styles.statCard, styles.successCard]}>
        <View style={styles.statContent}>
          <View style={[styles.iconContainer, styles.successIcon]}>
            <FinancialIcon type="coin" size={24} color={theme.colors.success} />
          </View>
          <View style={styles.statText}>
            <Text style={styles.statValue}>
              {loading ? 'Loading...' : `RM${Math.round(weeklyAverage).toLocaleString()}`}
            </Text>
            <Text style={styles.statLabel}>Weekly Average</Text>
          </View>
        </View>
      </View>

      <View style={[styles.statCard, styles.warningCard]}>
        <View style={styles.statContent}>
          <View style={[styles.iconContainer, styles.warningIcon]}>
            <FinancialIcon type="chart" size={24} color={theme.colors.warning} />
          </View>
          <View style={styles.statText}>
            <Text style={styles.statValue}>
              {loading ? 'Loading...' : `${budgetUsed.toFixed(1)}%`}
            </Text>
            <Text style={styles.statLabel}>Budget Used</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statsContainer: { 
    flexDirection: 'row', 
    marginHorizontal: 20, 
    marginBottom: 28, 
    gap: 16 
  },
  statCard: { 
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
  successCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.success,
  },
  warningCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.warning,
  },
  statContent: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 16 
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIcon: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  warningIcon: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  statText: { 
    flex: 1 
  },
  statValue: { 
    fontSize: 22, 
    fontWeight: '800', 
    color: theme.colors.textPrimary, 
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  statLabel: { 
    fontSize: 13, 
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
});
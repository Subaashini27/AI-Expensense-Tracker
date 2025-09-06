import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '@/styles/theme';
import { Sparkles } from 'lucide-react-native';
import GradientCard from '@/components/common/GradientCard';
import AnimatedProgress from '@/components/common/AnimatedProgress';
import Lottie from '@/components/common/Lottie';
import DataService from '@/services/dataService';
import { Transaction } from '@/types';

export default function DynamicBudgetCard() {
  const [loading, setLoading] = useState(true);
  const [monthlyBudget, setMonthlyBudget] = useState(2000);
  const [spent, setSpent] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const budget = await DataService.getBudget();
        setMonthlyBudget(budget.monthly);
        const current = await DataService.getCurrentMonthTransactions();
        const totalSpent = (current as Transaction[])
          .filter((transaction) => transaction.type === 'expense')
          .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0);
        setSpent(totalSpent);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const remaining = Math.max(0, monthlyBudget - spent);
  const percentage = monthlyBudget > 0 ? Math.min(100, (spent / monthlyBudget) * 100) : 0;
  const progressColor = percentage >= 90 ? '#EF4444' : percentage >= 75 ? '#F59E0B' : '#ffffff';

  return (
    <View style={styles.budgetSection}>
      <GradientCard gradient="primary" style={styles.budgetCard}>
        <View style={styles.budgetHeader}>
          <Text style={styles.budgetTitle}>Monthly Budget</Text>
          <Sparkles size={20} color="#ffffff" />
        </View>
        <View style={styles.budgetContent}>
          <View style={styles.budgetText}>
            <Text style={styles.budgetAmountLarge}>RM{Math.round(spent).toLocaleString()}</Text>
            <Text style={styles.budgetSubtitleSmall}>of RM{Math.round(monthlyBudget).toLocaleString()} spent</Text>
          </View>
          <View style={styles.rightStack}>
            <AnimatedProgress progress={percentage} size={72} color={progressColor} />
            <Lottie
              source={{ uri: 'https://assets10.lottiefiles.com/packages/lf20_7u6VPD.json' }}
              size={72}
                style={styles.lottie}
            />
          </View>
        </View>
        <View style={styles.budgetFooter}>
          <Text style={styles.budgetRemaining}>RM{Math.round(remaining).toLocaleString()} remaining</Text>
          <Text style={styles.budgetPercentage}>{percentage.toFixed(1)}% used</Text>
        </View>
      </GradientCard>
    </View>
  );
}

const styles = StyleSheet.create({
  budgetSection: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  budgetCard: {
    marginBottom: 0,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  budgetTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
  },
  budgetContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  rightStack: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  budgetText: {
    flex: 1,
  },
  budgetAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  budgetAmountLarge: {
    fontSize: 34,
    fontWeight: '800',
    color: theme.colors.danger,
    marginBottom: 4,
  },
  budgetSubtitle: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
  },
  budgetSubtitleSmall: {
    fontSize: 12,
    color: '#ffffff',
    opacity: 0.85,
  },
  budgetFooter: {
    alignItems: 'center',
    gap: 4,
  },
  budgetRemaining: {
    fontSize: 14,
    color: theme.colors.success,
    opacity: 0.95,
    fontWeight: '700',
  },
  budgetPercentage: {
    fontSize: 12,
    color: '#ffffff',
    opacity: 0.8,
  },
  lottie: {
    position: 'absolute',
    opacity: 0.2,
  },
}); 
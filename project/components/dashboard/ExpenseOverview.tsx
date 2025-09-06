import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrendingDown, TrendingUp, Banknote } from 'lucide-react-native';
import FinanceIllustration from '@/components/common/FinanceIllustration';

export default function ExpenseOverview() {
  return (
    <View style={styles.container}>
      <View style={styles.mainCard}>
        <View style={styles.cardContent}>
          <View style={styles.textContent}>
            <Text style={styles.cardTitle}>Monthly Budget</Text>
            <View style={styles.budgetContainer}>
              <Text style={styles.usedAmount}>RM1,500</Text>
              <Text style={styles.budgetSeparator}> / </Text>
              <Text style={styles.totalBudget}>RM2,000</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={styles.progressFill} />
            </View>
            <View style={styles.trendContainer}>
              <TrendingDown size={16} color="#10b981" />
              <Text style={styles.trendText}>RM500 remaining this month</Text>
            </View>
          </View>
          <View style={styles.illustrationContainer}>
            <FinanceIllustration type="wallet" width={80} height={60} />
          </View>
        </View>
      </View>

      <View style={styles.secondaryCards}>
        <View style={styles.secondaryCard}>
          <View style={styles.cardIcon}>
            <Banknote size={20} color="#0EA5E9" />
          </View>
          <Text style={styles.secondaryAmount}>RM375</Text>
          <Text style={styles.secondaryLabel}>Weekly Average</Text>
        </View>
        
        <View style={styles.secondaryCard}>
          <View style={styles.secondaryIllustrationContainer}>
            <FinanceIllustration type="coins" width={50} height={40} />
          </View>
          <Text style={styles.secondaryAmount}>75%</Text>
          <Text style={styles.secondaryLabel}>Budget Used</Text>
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
  mainCard: {
    backgroundColor: '#14B8A6',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#14B8A6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textContent: {
    flex: 1,
    marginRight: 16,
  },
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryIllustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
    marginBottom: 8,
  },
  budgetContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  usedAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: '#ffffff',
  },
  budgetSeparator: {
    fontSize: 24,
    color: '#ffffff',
    opacity: 0.7,
  },
  totalBudget: {
    fontSize: 24,
    fontWeight: '500',
    color: '#ffffff',
    opacity: 0.8,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    width: '75%',
    backgroundColor: '#ffffff',
    borderRadius: 3,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontSize: 14,
    color: '#ffffff',
    marginLeft: 6,
    opacity: 0.9,
  },
  secondaryCards: {
    flexDirection: 'row',
    gap: 16,
  },
  secondaryCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  secondaryAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  secondaryLabel: {
    fontSize: 12,
    color: '#64748b',
  },
});
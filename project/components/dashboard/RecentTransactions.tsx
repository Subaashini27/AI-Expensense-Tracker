import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import TransactionItem from '@/components/common/TransactionItem';
import { theme } from '@/styles/theme';

export default function RecentTransactions() {
  const transactions = [
    {
      id: '1',
      description: 'Starbucks Coffee',
      amount: -12.50,
      category: 'Food & Dining',
      date: 'Today',
      icon: '☕',
    },
    {
      id: '2',
      description: 'Grab Ride',
      amount: -15.50,
      category: 'Transportation',
      date: 'Today',
      icon: '🚗',
    },
    {
      id: '3',
      description: 'AEON Grocery',
      amount: -85.20,
      category: 'Groceries',
      date: 'Yesterday',
      icon: '🛒',
    },
    {
      id: '4',
      description: 'Netflix Subscription',
      amount: -17.90,
      category: 'Entertainment',
      date: 'Jan 15',
      icon: '📺',
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <TouchableOpacity style={styles.viewAllButton}>
          <Text style={styles.viewAllText}>View All</Text>
          <ChevronRight size={16} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.transactionsList}>
        {transactions.map((transaction, index) => (
          <TransactionItem
            key={transaction.id}
            transaction={transaction}
            isLast={index === transactions.length - 1}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
    marginRight: 4,
  },
  transactionsList: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
});
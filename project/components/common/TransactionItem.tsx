import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  icon: string;
}

interface TransactionItemProps {
  transaction: Transaction;
  isLast?: boolean;
}

export default function TransactionItem({ transaction, isLast }: TransactionItemProps) {
  const isExpense = transaction.amount < 0;
  const amountColor = isExpense ? '#ef4444' : '#10b981';
  const amountPrefix = isExpense ? '-' : '+';

  return (
    <TouchableOpacity 
      style={[
        styles.container,
        !isLast && styles.borderBottom
      ]}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{transaction.icon}</Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.mainInfo}>
          <Text style={styles.description}>{transaction.description}</Text>
          <Text style={[styles.amount, { color: amountColor }]}>
            {amountPrefix}RM{Math.abs(transaction.amount).toFixed(2)}
          </Text>
        </View>
        <View style={styles.subInfo}>
          <Text style={styles.category}>{transaction.category}</Text>
          <Text style={styles.date}>{transaction.date}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  mainInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  description: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1e293b',
    flex: 1,
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
  },
  subInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: 14,
    color: '#64748b',
  },
  date: {
    fontSize: 14,
    color: '#94a3b8',
  },
});
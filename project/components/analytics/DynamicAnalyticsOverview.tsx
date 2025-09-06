import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import GlassCard from '@/components/common/GlassCard';
import DataService from '@/services/dataService';
import { theme } from '@/styles/theme';

export default function DynamicAnalyticsOverview() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    totalSpent: 0,
    totalIncome: 0,
    netAmount: 0,
    avgDaily: 0,
    txCount: 0,
    topCategory: 'None',
    topAmount: 0,
    trendPct: 0,
  });

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const all = await DataService.getTransactions();
        const current = await DataService.getCurrentMonthTransactions();

        const spent = current.filter(t => t.type === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);
        const income = current.filter(t => t.type === 'income').reduce((s, t) => s + Math.abs(t.amount), 0);
        const net = income - spent;
        const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
        const avgDaily = spent / daysInMonth;

        const catMap: Record<string, number> = {};
        current.filter(t => t.type === 'expense').forEach(t => {
          catMap[t.category] = (catMap[t.category] || 0) + Math.abs(t.amount);
        });
        const topEntry = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0];

        const prev = new Date();
        prev.setMonth(prev.getMonth() - 1);
        const prevSpent = all
          .filter(t => {
            const d = new Date(t.date);
            return t.type === 'expense' && d.getMonth() === prev.getMonth() && d.getFullYear() === prev.getFullYear();
          })
          .reduce((s, t) => s + Math.abs(t.amount), 0);
        const trendPct = prevSpent > 0 ? ((spent - prevSpent) / prevSpent) * 100 : 0;

        setData({
          totalSpent: spent,
          totalIncome: income,
          netAmount: net,
          avgDaily,
          txCount: current.length,
          topCategory: topEntry?.[0] || 'None',
          topAmount: topEntry?.[1] || 0,
          trendPct,
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  const trendColor = data.trendPct > 0 ? theme.colors.danger : data.trendPct < 0 ? theme.colors.success : theme.colors.textSecondary;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Analytics Overview</Text>

      <View style={styles.grid}>
        <GlassCard style={[styles.card, { borderLeftWidth: 5, borderLeftColor: theme.colors.danger }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.rmIcon, { backgroundColor: '#ffe4e6' }]}><Text style={styles.rmText}>RM</Text></View>
            <Text style={styles.cardTitle}>Total Spent</Text>
          </View>
          <Text style={styles.value}>RM{data.totalSpent.toLocaleString()}</Text>
          <Text style={[styles.trend, { color: trendColor }]}>{`${Math.abs(data.trendPct).toFixed(1)}% vs last month`}</Text>
        </GlassCard>

        <GlassCard style={[styles.card, { borderLeftWidth: 5, borderLeftColor: theme.colors.success }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.rmIcon, { backgroundColor: '#dcfce7' }]}><Text style={styles.rmText}>RM</Text></View>
            <Text style={styles.cardTitle}>Total Income</Text>
          </View>
          <Text style={styles.value}>RM{data.totalIncome.toLocaleString()}</Text>
          <Text style={styles.sub}>This month</Text>
        </GlassCard>

        <GlassCard style={[styles.card, { borderLeftWidth: 5, borderLeftColor: theme.colors.info }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.rmIcon, { backgroundColor: '#dbeafe' }]}><Text style={styles.rmText}>RM</Text></View>
            <Text style={styles.cardTitle}>Net Amount</Text>
          </View>
          <Text style={[styles.value, { color: data.netAmount >= 0 ? theme.colors.success : theme.colors.danger }]}>
            {data.netAmount >= 0 ? '+' : ''}RM{data.netAmount.toLocaleString()}
          </Text>
          <Text style={styles.sub}>Income - Spent</Text>
        </GlassCard>

        <GlassCard style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.rmIcon, { backgroundColor: '#fef9c3' }]}><Text style={styles.rmText}>RM</Text></View>
            <Text style={styles.cardTitle}>Daily Average</Text>
          </View>
          <Text style={styles.value}>RM{Math.round(data.avgDaily).toLocaleString()}</Text>
          <Text style={styles.sub}>Per day</Text>
        </GlassCard>

        <GlassCard style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.emoji}>🏆</Text>
            <Text style={styles.cardTitle}>Top Category</Text>
          </View>
          <Text style={styles.value}>{data.topCategory}</Text>
          <Text style={styles.sub}>RM{data.topAmount.toLocaleString()}</Text>
        </GlassCard>

        <GlassCard style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.emoji}>📊</Text>
            <Text style={styles.cardTitle}>Transactions</Text>
          </View>
          <Text style={styles.value}>{data.txCount}</Text>
          <Text style={styles.sub}>This month</Text>
        </GlassCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 16 },
  loadingText: { fontSize: 16, color: theme.colors.textSecondary, textAlign: 'center', paddingVertical: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { width: '48%', padding: 16, minHeight: 120 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  cardTitle: { fontSize: 14, fontWeight: '500', color: theme.colors.textSecondary },
  value: { fontSize: 20, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 },
  sub: { fontSize: 12, color: theme.colors.textTertiary },
  trend: { fontSize: 12, fontWeight: '500' },
  rmIcon: { width: 24, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  rmText: { fontSize: 12, fontWeight: '800', color: '#0F172A' },
  emoji: { fontSize: 16 },
});
 
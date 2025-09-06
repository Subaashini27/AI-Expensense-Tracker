import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { theme } from '@/styles/theme';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import KeyMetrics from '@/components/dashboard/KeyMetrics';
import AIInsights from '@/components/dashboard/AIInsights';
import RecentTransactions from '@/components/dashboard/RecentTransactions';
import FloatingActionButton from '@/components/common/FloatingActionButton';

export default function DashboardScreen() {
  const router = useRouter();

  const handleAddExpense = () => {
    router.push('/add-expense');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <DashboardHeader />
        <KeyMetrics />
        <AIInsights />
        <RecentTransactions />
      </ScrollView>
      
      <FloatingActionButton
        onPress={handleAddExpense}
        icon={<Plus size={24} color="#ffffff" />}
        gradient="secondary"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
});
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { theme } from '@/styles/theme';
import FinancialIcon from '@/components/common/FinancialIcons';
import GradientCard from '@/components/common/GradientCard';

export default function QuickActions() {
  const actions = [
    {
      iconType: 'receipt' as const,
      label: 'Add Expense',
      gradient: 'success' as const,
      onPress: () => router.push('/add-expense'),
    },
    {
      iconType: 'chart' as const,
      label: 'View Reports',
      gradient: 'info' as const,
      onPress: () => router.push('/analytics'),
    },
    {
      iconType: 'wallet' as const,
      label: 'My Wallet',
      gradient: 'purple' as const,
      onPress: () => router.push('/(tabs)'),
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.sectionHeader}>Quick Actions</Text>
      <View style={styles.actionsGrid}>
        {actions.map((action, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.actionButton, getActionStyle(action.gradient)]}
            onPress={action.onPress}
            activeOpacity={0.8}
          >
            <View style={styles.actionContent}>
              <View style={[styles.iconContainer, getIconStyle(action.gradient)]}>
                <FinancialIcon 
                  type={action.iconType} 
                  size={24} 
                  color={getIconColor(action.gradient)} 
                />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>


    </View>
  );

  // Helper functions for styling
  function getActionStyle(gradient: string) {
    switch (gradient) {
      case 'success': return styles.successCard;
      case 'info': return styles.infoCard;
      case 'purple': return styles.purpleCard;
      default: return styles.successCard;
    }
  }

  function getIconStyle(gradient: string) {
    switch (gradient) {
      case 'success': return styles.successIcon;
      case 'info': return styles.infoIconBg;
      case 'purple': return styles.purpleIcon;
      default: return styles.successIcon;
    }
  }

  function getIconColor(gradient: string) {
    switch (gradient) {
      case 'success': return theme.colors.success;
      case 'info': return theme.colors.info;
      case 'purple': return theme.colors.purple;
      default: return theme.colors.success;
    }
  }
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 32,
  },
  actionButton: {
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
  
  // Action Button Variants
  successCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.success,
  },
  infoCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.info,
  },
  purpleCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.purple,
  },
  
  actionContent: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  
  // Icon Backgrounds
  successIcon: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  infoIconBg: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  purpleIcon: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  
  // Info Card Styles
  infoCardStyle: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.info,
  },
  infoContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIcon: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  infoText: {
    flex: 1,
    marginLeft: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  infoSubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
});
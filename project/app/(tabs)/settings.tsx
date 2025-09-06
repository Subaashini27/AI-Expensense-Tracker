import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '@/styles/theme';
import { User, Bell, Palette, Shield, CircleHelp as HelpCircle, Info, ChevronRight, Smartphone, DollarSign, Download, Trash2, BarChart3 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * PROFILE SCREEN (Previously Settings)
 * 
 * This screen manages user profile and app preferences without authentication.
 * Features include:
 * 1. LOCAL PROFILE MANAGEMENT - Name, avatar, preferences stored locally
 * 2. APP PREFERENCES - Currency, notifications, theme settings
 * 3. DATA MANAGEMENT - Export, backup, and clear data options
 * 4. AI SETTINGS - Configure AI insights and recommendations
 * 5. SUPPORT & INFO - Help center and app information
 */
export default function ProfileScreen() {
  const [profileName, setProfileName] = useState('Guest User');
  const [currency, setCurrency] = useState('RM');

  useEffect(() => {
    loadProfileData();
  }, []);

  /**
   * LOAD PROFILE DATA
   * Loads user profile data from local storage
   */
  const loadProfileData = async () => {
    try {
      const savedName = await AsyncStorage.getItem('user_name');
      const savedCurrency = await AsyncStorage.getItem('user_currency');
      
      if (savedName) setProfileName(savedName);
      if (savedCurrency) setCurrency(savedCurrency);
    } catch (error) {
      console.error('Error loading profile data:', error);
    }
  };

  /**
   * HANDLE PROFILE ACTIONS
   * Handles various profile-related actions
   */
  const handleProfileAction = (action: string) => {
    switch (action) {
      case 'edit_profile':
        Alert.alert(
          'Edit Profile',
          'Profile editing feature coming soon!',
          [{ text: 'OK' }]
        );
        break;
      
      case 'notifications':
        Alert.alert(
          'Notification Settings',
          'Configure when and how you receive notifications about your spending.',
          [{ text: 'OK' }]
        );
        break;
      
      case 'currency':
        Alert.alert(
          'Currency Settings',
          'Choose your preferred currency for the app.',
          [
            { text: 'Cancel' },
            { text: 'RM (Malaysian Ringgit)', onPress: () => saveCurrency('RM') },
            { text: 'USD (US Dollar)', onPress: () => saveCurrency('USD') },
            { text: 'EUR (Euro)', onPress: () => saveCurrency('EUR') },
          ]
        );
        break;
      
      case 'ai_settings':
        Alert.alert(
          'AI Settings',
          'Customize how AI analyzes your spending and provides insights.',
          [{ text: 'OK' }]
        );
        break;
      
      case 'export_data':
        Alert.alert(
          'Export Data',
          'Export your financial data to a CSV file.',
          [
            { text: 'Cancel' },
            { text: 'Export', onPress: () => exportData() }
          ]
        );
        break;
      
      case 'clear_data':
        Alert.alert(
          'Clear All Data',
          'This will permanently delete all your transactions and settings. This cannot be undone.',
          [
            { text: 'Cancel' },
            { text: 'Clear Data', style: 'destructive', onPress: () => clearAllData() }
          ]
        );
        break;
      
      case 'help':
        Alert.alert(
          'Help Center',
          'Need help? Here are some quick tips:\n\n• Add expenses using the + button\n• View AI insights on the dashboard\n• Check analytics for spending trends\n• Set budgets to track your goals',
          [{ text: 'OK' }]
        );
        break;
      
      default:
        Alert.alert('Coming Soon', 'This feature is coming soon!');
    }
  };

  /**
   * SAVE CURRENCY PREFERENCE
   */
  const saveCurrency = async (newCurrency: string) => {
    try {
      await AsyncStorage.setItem('user_currency', newCurrency);
      setCurrency(newCurrency);
      Alert.alert('Success', `Currency changed to ${newCurrency}`);
    } catch (error) {
      console.error('Error saving currency:', error);
    }
  };

  /**
   * EXPORT DATA
   */
  const exportData = async () => {
    try {
      // In a real app, this would generate and download a CSV file
      Alert.alert(
        'Export Complete',
        'Your data has been exported successfully. In a full version, this would download a CSV file.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Export Failed', 'Failed to export data. Please try again.');
    }
  };

  /**
   * CLEAR ALL DATA
   */
  const clearAllData = async () => {
    try {
      await AsyncStorage.clear();
      Alert.alert('Data Cleared', 'All data has been cleared successfully.');
      setProfileName('Guest User');
      setCurrency('RM');
    } catch (error) {
      Alert.alert('Error', 'Failed to clear data. Please try again.');
    }
  };

  const profileSections = [
    {
      title: 'Profile',
      items: [
        { icon: User, label: 'Edit Profile', subtitle: 'Update your name and preferences', action: 'edit_profile' },
        { icon: Bell, label: 'Notifications', subtitle: 'Manage spending alerts and reminders', action: 'notifications' },
        { icon: DollarSign, label: 'Currency', subtitle: `Currently set to ${currency}`, action: 'currency' },
      ]
    },
    {
      title: 'AI & Analytics',
      items: [
        { icon: BarChart3, label: 'AI Insights Settings', subtitle: 'Customize AI recommendations', action: 'ai_settings' },
        { icon: Palette, label: 'App Theme', subtitle: 'Choose your preferred theme', action: 'theme' },
      ]
    },
    {
      title: 'Data Management',
      items: [
        { icon: Download, label: 'Export Data', subtitle: 'Download your financial data', action: 'export_data' },
        { icon: Trash2, label: 'Clear All Data', subtitle: 'Remove all transactions and settings', action: 'clear_data' },
      ]
    },
    {
      title: 'Support',
      items: [
        { icon: HelpCircle, label: 'Help Center', subtitle: 'Get help and tips', action: 'help' },
        { icon: Info, label: 'About SmartSpend AI', subtitle: 'Version 1.0.0 • AI Expense Tracker', action: 'about' },
      ]
    }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <Text style={styles.headerSubtitle}>Manage your preferences and data</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profileName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{profileName}</Text>
            <Text style={styles.profileEmail}>Local Account • No Sign-in Required</Text>
            <View style={styles.currencyBadge}>
              <DollarSign size={14} color={theme.colors.primary} />
              <Text style={styles.currencyText}>{currency}</Text>
            </View>
          </View>
        </View>

        {/* AI Status Card */}
        <View style={styles.aiStatusCard}>
          <View style={styles.aiStatusHeader}>
            <View style={styles.aiIcon}>
              <BarChart3 size={20} color="#fff" />
            </View>
            <View style={styles.aiStatusInfo}>
              <Text style={styles.aiStatusTitle}>AI Insights Active</Text>
              <Text style={styles.aiStatusSubtitle}>Analyzing your spending patterns</Text>
            </View>
          </View>
          <View style={styles.aiMetrics}>
            <View style={styles.aiMetric}>
              <Text style={styles.aiMetricValue}>6</Text>
              <Text style={styles.aiMetricLabel}>Insights</Text>
            </View>
            <View style={styles.aiMetricDivider} />
            <View style={styles.aiMetric}>
              <Text style={styles.aiMetricValue}>94%</Text>
              <Text style={styles.aiMetricLabel}>Accuracy</Text>
            </View>
            <View style={styles.aiMetricDivider} />
            <View style={styles.aiMetric}>
              <Text style={styles.aiMetricValue}>12</Text>
              <Text style={styles.aiMetricLabel}>Categories</Text>
            </View>
          </View>
        </View>

        {/* Settings Sections */}
        {profileSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.settingsGroup}>
            <Text style={styles.groupTitle}>{section.title}</Text>
            <View style={styles.groupCard}>
              {section.items.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.settingItem,
                    index < section.items.length - 1 && styles.settingItemBorder
                  ]}
                  onPress={() => handleProfileAction(item.action)}
                  activeOpacity={0.7}
                >
                  <View style={styles.settingItemLeft}>
                    <View style={[
                      styles.settingIcon,
                      item.action === 'clear_data' && styles.dangerIcon
                    ]}>
                      <item.icon 
                        size={20} 
                        color={item.action === 'clear_data' ? theme.colors.danger : theme.colors.primary} 
                      />
                    </View>
                    <View style={styles.settingTextContainer}>
                      <Text style={[
                        styles.settingLabel,
                        item.action === 'clear_data' && styles.dangerLabel
                      ]}>
                        {item.label}
                      </Text>
                      <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                    </View>
                  </View>
                  <ChevronRight size={20} color="#94a3b8" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* App Info Footer */}
        <View style={styles.appInfoFooter}>
          <Text style={styles.appInfoText}>SmartSpend AI • Intelligent Expense Tracking</Text>
          <Text style={styles.appInfoSubtext}>
            Your data is stored locally and never shared with third parties
          </Text>
        </View>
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
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  
  // Profile Card
  profileCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 20,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  profileEmail: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  currencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 6,
  },
  currencyText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  
  // AI Status Card
  aiStatusCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  aiStatusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  aiIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  aiStatusInfo: {
    flex: 1,
  },
  aiStatusTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  aiStatusSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 20,
  },
  aiMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aiMetric: {
    flex: 1,
    alignItems: 'center',
  },
  aiMetricDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 16,
  },
  aiMetricValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  aiMetricLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  
  // Settings Groups
  settingsGroup: {
    marginBottom: 28,
  },
  groupTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 16,
    paddingHorizontal: 4,
    letterSpacing: -0.3,
  },
  groupCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  dangerIcon: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  settingTextContainer: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  dangerLabel: {
    color: theme.colors.danger,
  },
  settingSubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  
  // App Info Footer
  appInfoFooter: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingBottom: 40,
  },
  appInfoText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  appInfoSubtext: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
});
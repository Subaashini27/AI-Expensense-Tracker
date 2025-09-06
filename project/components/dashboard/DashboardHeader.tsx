import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Bell } from 'lucide-react-native';
import Lottie from '@/components/common/Lottie';
import NotificationBadge from '@/components/common/NotificationBadge';
import DataService from '@/services/dataService';
import NotificationService from '@/services/notificationService';
import { theme } from '@/styles/theme';

export default function DashboardHeader() {
  const [name, setName] = useState<string | undefined>(undefined);
  const [notificationCount, setNotificationCount] = useState(0);

  /**
   * COMPONENT INITIALIZATION
   * When the component loads, we:
   * 1. Get user settings (name)
   * 2. Load notification count
   * 3. Check for new notifications based on spending patterns
   */
  useEffect(() => {
    const initializeHeader = async () => {
      try {
        // Load user settings
        const settings = await DataService.getSettings();
        setName(settings?.name);

        // Load current notification count
        const count = await NotificationService.getUnreadCount();
        setNotificationCount(count);

        // Check for new notifications based on current spending
        // This analyzes the user's transactions and creates relevant notifications
        const transactions = await DataService.getTransactions();
        const budget = await DataService.getBudget();
        await NotificationService.checkForNewNotifications(transactions, budget.monthly);

        // Refresh notification count after checking for new ones
        const updatedCount = await NotificationService.getUnreadCount();
        setNotificationCount(updatedCount);

      } catch (error) {
        console.error('Error initializing dashboard header:', error);
      }
    };

    initializeHeader();
  }, []);

  const greeting = name && name.trim().length > 0 ? `Hi ${name}!` : 'Tap to set your name';

  /**
   * HANDLE NOTIFICATION PRESS
   * When user taps the notification bell, show them their notifications
   * This demonstrates how to display notifications and mark them as read
   */
  const handleNotificationPress = async () => {
    try {
      // Get all notifications from storage
      const notifications = await NotificationService.getNotifications();
      
      if (notifications.length === 0) {
        // No notifications - show a helpful message
        Alert.alert(
          'No Notifications',
          'You\'re all caught up! Check back later for spending insights and budget updates.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Show the most recent notification
      const latestNotification = notifications[0];
      
      // Create buttons for the alert
      const alertButtons = [
        {
          text: 'Mark All Read',
          style: 'default' as const,
          onPress: async () => {
            // Mark all notifications as read and update the badge count
            await NotificationService.markAllAsRead();
            setNotificationCount(0);
          }
        },
        {
          text: 'Close',
          style: 'cancel' as const,
          onPress: async () => {
            // Mark this notification as read
            await NotificationService.markAsRead(latestNotification.id);
            const newCount = await NotificationService.getUnreadCount();
            setNotificationCount(newCount);
          }
        }
      ];

      // Show notification in an alert dialog
      // In a real app, you might navigate to a dedicated notifications screen
      Alert.alert(
        latestNotification.title,
        `${latestNotification.message}\n\n${notifications.length > 1 ? `+ ${notifications.length - 1} more notifications` : ''}`,
        alertButtons
      );

    } catch (error) {
      console.error('Error handling notification press:', error);
      Alert.alert('Error', 'Could not load notifications');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <TouchableOpacity activeOpacity={0.7} onPress={async () => {
          const current = await DataService.getSettings();
          await DataService.updateSettings({ name: current?.name ? '' : 'John Doe' });
          const updated = await DataService.getSettings();
          setName(updated.name);
        }}>
          <Text style={[styles.greeting, !name && styles.greetingPlaceholder]}>{greeting}</Text>
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>SmartSpend AI</Text>
          <Lottie
            source={{ uri: 'https://assets10.lottiefiles.com/packages/lf20_UJNc2t.json' }}
            size={28}
          />
        </View>
      </View>
      <TouchableOpacity 
        style={styles.notificationButton}
        onPress={handleNotificationPress}
        activeOpacity={0.7}
      >
        <Bell size={24} color={theme.colors.textSecondary} />
        <NotificationBadge count={notificationCount} size={18} style={styles.notificationBadge} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  leftSection: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
  },
  greetingPlaceholder: { color: theme.colors.info, textDecorationLine: 'underline' },
  notificationButton: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
});
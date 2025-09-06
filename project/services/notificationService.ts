/**
 * NOTIFICATION SERVICE
 * 
 * This service handles all notification-related functionality:
 * 1. Creating notifications based on spending patterns
 * 2. Managing notification state (read/unread)
 * 3. Storing notifications locally
 * 4. Providing notification counts and data
 * 
 * Learning Notes:
 * - Notifications are stored in AsyncStorage (local storage for React Native)
 * - Each notification has an ID, type, message, timestamp, and read status
 * - The service analyzes spending data to create intelligent notifications
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Define the structure of a notification
export interface Notification {
  id: string;                    // Unique identifier for the notification
  type: 'warning' | 'info' | 'success' | 'budget';  // Type affects the icon and color
  title: string;                 // Short title for the notification
  message: string;               // Detailed message content
  timestamp: string;             // When the notification was created (ISO string)
  read: boolean;                 // Whether the user has read this notification
  actionData?: any;              // Optional data for notification actions
}

// Keys for AsyncStorage - these are like "file names" for our stored data
const NOTIFICATIONS_STORAGE_KEY = 'app_notifications';
const LAST_CHECK_STORAGE_KEY = 'last_notification_check';

class NotificationService {
  
  /**
   * GET ALL NOTIFICATIONS
   * Retrieves all stored notifications from device storage
   * Returns newest notifications first
   */
  async getNotifications(): Promise<Notification[]> {
    try {
      // AsyncStorage.getItem() reads data from device storage
      // It returns null if no data exists, so we use '[]' as default
      const stored = await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      const notifications: Notification[] = stored ? JSON.parse(stored) : [];
      
      // Sort by timestamp (newest first)
      // new Date().getTime() converts date to number for comparison
      return notifications.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    } catch (error) {
      console.error('Error loading notifications:', error);
      return []; // Return empty array if there's an error
    }
  }

  /**
   * GET UNREAD NOTIFICATION COUNT
   * Returns the number of notifications the user hasn't read yet
   * This is used for the notification badge number
   */
  async getUnreadCount(): Promise<number> {
    try {
      const notifications = await this.getNotifications();
      // filter() creates a new array with only notifications where read = false
      // length gives us the count
      return notifications.filter(notification => !notification.read).length;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  /**
   * MARK NOTIFICATION AS READ
   * Changes a specific notification's read status to true
   */
  async markAsRead(notificationId: string): Promise<void> {
    try {
      const notifications = await this.getNotifications();
      
      // Find the notification with matching ID and mark it as read
      // map() creates a new array by transforming each element
      const updatedNotifications = notifications.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }  // Create new object with read = true
          : notification                      // Keep notification unchanged
      );
      
      // Save the updated notifications back to storage
      await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updatedNotifications));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  /**
   * MARK ALL NOTIFICATIONS AS READ
   * Sets all notifications to read status
   */
  async markAllAsRead(): Promise<void> {
    try {
      const notifications = await this.getNotifications();
      
      // Set read = true for all notifications
      const updatedNotifications = notifications.map(notification => ({
        ...notification,
        read: true
      }));
      
      await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updatedNotifications));
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }

  /**
   * ADD NEW NOTIFICATION
   * Creates and stores a new notification
   */
  async addNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): Promise<void> {
    try {
      const existingNotifications = await this.getNotifications();
      
      // Create a new notification with auto-generated fields
      const newNotification: Notification = {
        ...notification,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9), // Generate unique ID
        timestamp: new Date().toISOString(), // Current time in ISO format
        read: false // New notifications start as unread
      };
      
      // Add to beginning of array (newest first)
      const updatedNotifications = [newNotification, ...existingNotifications];
      
      // Keep only last 50 notifications to prevent storage bloat
      const trimmedNotifications = updatedNotifications.slice(0, 50);
      
      await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(trimmedNotifications));
    } catch (error) {
      console.error('Error adding notification:', error);
    }
  }

  /**
   * CHECK FOR NEW NOTIFICATIONS
   * Analyzes spending data and creates notifications based on patterns
   * This would typically be called when the app starts or at regular intervals
   */
  async checkForNewNotifications(transactions: any[], monthlyBudget: number): Promise<void> {
    try {
      // Check if we've already run this check today
      const lastCheck = await AsyncStorage.getItem(LAST_CHECK_STORAGE_KEY);
      const today = new Date().toDateString();
      
      if (lastCheck === today) {
        return; // Already checked today, skip
      }
      
      // Calculate current month spending
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const currentMonthSpending = transactions
        .filter(tx => {
          const txDate = new Date(tx.date);
          return txDate.getMonth() === currentMonth && 
                 txDate.getFullYear() === currentYear && 
                 tx.type === 'expense';
        })
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
      
      // Calculate budget usage percentage
      const budgetUsage = monthlyBudget > 0 ? (currentMonthSpending / monthlyBudget) * 100 : 0;
      
      // Create notifications based on spending patterns
      
      // Budget warning at 80%
      if (budgetUsage >= 80 && budgetUsage < 100) {
        await this.addNotification({
          type: 'warning',
          title: 'Budget Alert',
          message: `You've used ${Math.round(budgetUsage)}% of your monthly budget. Consider tracking your remaining expenses carefully.`,
          actionData: { type: 'budget_warning', percentage: budgetUsage }
        });
      }
      
      // Budget exceeded at 100%
      if (budgetUsage >= 100) {
        await this.addNotification({
          type: 'budget',
          title: 'Budget Exceeded',
          message: `You've exceeded your monthly budget by RM${Math.round(currentMonthSpending - monthlyBudget)}. Review your spending to get back on track.`,
          actionData: { type: 'budget_exceeded', overspent: currentMonthSpending - monthlyBudget }
        });
      }
      
      // Weekly spending pattern (if spending more than 25% of budget in a week)
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      
      const weeklySpending = transactions
        .filter(tx => {
          const txDate = new Date(tx.date);
          return txDate >= oneWeekAgo && tx.type === 'expense';
        })
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
      
      const weeklyBudgetPercentage = monthlyBudget > 0 ? (weeklySpending / monthlyBudget) * 100 : 0;
      
      if (weeklyBudgetPercentage > 25) {
        await this.addNotification({
          type: 'info',
          title: 'Weekly Spending Update',
          message: `You've spent RM${Math.round(weeklySpending)} this week (${Math.round(weeklyBudgetPercentage)}% of monthly budget).`,
          actionData: { type: 'weekly_update', amount: weeklySpending }
        });
      }
      
      // Success notification if spending is well under budget (less than 50% by mid-month)
      const dayOfMonth = new Date().getDate();
      if (dayOfMonth > 15 && budgetUsage < 50) {
        await this.addNotification({
          type: 'success',
          title: 'Great Job! 🎉',
          message: `You're doing great! Only ${Math.round(budgetUsage)}% of budget used this month. Keep up the good work!`,
          actionData: { type: 'positive_feedback', percentage: budgetUsage }
        });
      }
      
      // Save that we checked today
      await AsyncStorage.setItem(LAST_CHECK_STORAGE_KEY, today);
      
    } catch (error) {
      console.error('Error checking for new notifications:', error);
    }
  }

  /**
   * CLEAR ALL NOTIFICATIONS
   * Removes all stored notifications (useful for testing or reset)
   */
  async clearAllNotifications(): Promise<void> {
    try {
      await AsyncStorage.removeItem(NOTIFICATIONS_STORAGE_KEY);
      await AsyncStorage.removeItem(LAST_CHECK_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }

  /**
   * CREATE TEST NOTIFICATIONS
   * Adds sample notifications for testing purposes
   * Remove this in production
   */
  async createTestNotifications(): Promise<void> {
    try {
      const testNotifications = [
        {
          type: 'warning' as const,
          title: 'Budget Alert',
          message: 'You\'ve used 85% of your monthly budget. Time to review your spending!'
        },
        {
          type: 'info' as const,
          title: 'New Feature',
          message: 'Check out the new analytics dashboard with detailed spending insights.'
        },
        {
          type: 'success' as const,
          title: 'Savings Goal',
          message: 'Congratulations! You\'re ahead of your savings goal this month.'
        }
      ];

      for (const notification of testNotifications) {
        await this.addNotification(notification);
      }
    } catch (error) {
      console.error('Error creating test notifications:', error);
    }
  }
}

// Export a single instance that can be used throughout the app
// This is called the "singleton pattern"
export default new NotificationService();









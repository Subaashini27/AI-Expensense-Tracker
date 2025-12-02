import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter_local_notifications/src/platform_specifics/android/enums.dart' as android;
import 'package:timezone/timezone.dart' as tz;
import 'package:timezone/data/latest.dart' as tz;
import '../models/transaction.dart' as models;

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  final FlutterLocalNotificationsPlugin _notifications = FlutterLocalNotificationsPlugin();
  bool _initialized = false;

  /// Initialize the notification service
  Future<void> initialize() async {
    if (_initialized) return;

    // Initialize timezone data
    tz.initializeTimeZones();

    // Android initialization settings
    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');

    // iOS initialization settings
    const iosSettings = DarwinInitializationSettings(
      requestAlertPermission: true,
      requestBadgePermission: true,
      requestSoundPermission: true,
    );

    // Combined initialization settings
    const initSettings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );

    await _notifications.initialize(
      initSettings,
      onDidReceiveNotificationResponse: _onNotificationTapped,
    );

    _initialized = true;
  }

  /// Handle notification tap
  void _onNotificationTapped(NotificationResponse response) {
    // TODO: Navigate to appropriate screen based on notification type
    print('Notification tapped: ${response.payload}');
  }

  /// Request notification permissions (iOS)
  Future<bool> requestPermissions() async {
    final result = await _notifications
        .resolvePlatformSpecificImplementation<IOSFlutterLocalNotificationsPlugin>()
        ?.requestPermissions(
          alert: true,
          badge: true,
          sound: true,
        );
    return result ?? true;
  }

  /// Show immediate notification
  Future<void> showNotification({
    required int id,
    required String title,
    required String body,
    String? payload,
  }) async {
    const androidDetails = AndroidNotificationDetails(
      'expense_tracker_channel',
      'Expense Tracker',
      channelDescription: 'Notifications for expense tracking and insights',
      importance: Importance.high,
      priority: android.Priority.high,
      icon: '@mipmap/ic_launcher',
    );

    const iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    const details = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    await _notifications.show(id, title, body, details, payload: payload);
  }

  /// Schedule daily reminder notification
  Future<void> scheduleDailyReminder({
    int hour = 20,
    int minute = 0,
  }) async {
    final now = tz.TZDateTime.now(tz.local);
    var scheduledDate = tz.TZDateTime(tz.local, now.year, now.month, now.day, hour, minute);
    
    // If the scheduled time is in the past, schedule for tomorrow
    if (scheduledDate.isBefore(now)) {
      scheduledDate = scheduledDate.add(const Duration(days: 1));
    }
    
    const androidDetails = AndroidNotificationDetails(
      'daily_reminder_channel',
      'Daily Reminders',
      channelDescription: 'Daily reminders to log your expenses',
      importance: Importance.high,
      priority: android.Priority.high,
    );

    const iosDetails = DarwinNotificationDetails();

    const details = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    await _notifications.zonedSchedule(
      0, // notification id
      '📝 Time to Log Your Expenses',
      'Don\'t forget to track your spending today!',
      scheduledDate,
      details,
      androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
      uiLocalNotificationDateInterpretation: UILocalNotificationDateInterpretation.absoluteTime,
      matchDateTimeComponents: DateTimeComponents.time,
    );
  }

  /// Send budget warning notification
  Future<void> sendBudgetWarning({
    required String category,
    required double spent,
    required double budget,
  }) async {
    final percentage = (spent / budget * 100).toStringAsFixed(0);
    await showNotification(
      id: 1,
      title: '⚠️ Budget Alert: $category',
      body: 'You\'ve used $percentage% of your budget (RM${spent.toStringAsFixed(2)} of RM${budget.toStringAsFixed(2)})',
      payload: 'budget_warning',
    );
  }

  /// Send overspending alert
  Future<void> sendOverspendingAlert({
    required double amount,
    required double average,
  }) async {
    final difference = amount - average;
    await showNotification(
      id: 2,
      title: '🚨 High Spending Detected',
      body: 'Today\'s spending (RM${amount.toStringAsFixed(2)}) is RM${difference.toStringAsFixed(2)} above your daily average',
      payload: 'overspending_alert',
    );
  }

  /// Send savings achievement notification
  Future<void> sendSavingsAchievement({
    required double saved,
    required String period,
  }) async {
    await showNotification(
      id: 3,
      title: '🎉 Savings Achievement!',
      body: 'Great job! You saved RM${saved.toStringAsFixed(2)} this $period',
      payload: 'savings_achievement',
    );
  }

  /// Send weekly summary notification
  Future<void> sendWeeklySummary({
    required double totalSpent,
    required String topCategory,
    required double topCategoryAmount,
  }) async {
    await showNotification(
      id: 4,
      title: '📊 Your Weekly Summary',
      body: 'You spent RM${totalSpent.toStringAsFixed(2)} this week. Top category: $topCategory (RM${topCategoryAmount.toStringAsFixed(2)})',
      payload: 'weekly_summary',
    );
  }

  /// Send transaction added confirmation
  Future<void> sendTransactionConfirmation({
    required models.Transaction transaction,
  }) async {
    final icon = transaction.type == models.TransactionType.expense ? '💸' : '💰';
    final action = transaction.type == models.TransactionType.expense ? 'Expense' : 'Income';
    
    await showNotification(
      id: 5,
      title: '$icon $action Added',
      body: 'RM${transaction.amount.toStringAsFixed(2)} - ${transaction.description}',
      payload: 'transaction_added',
    );
  }

  /// Send AI insight notification
  Future<void> sendAIInsight({
    required String title,
    required String message,
  }) async {
    await showNotification(
      id: 6,
      title: title,
      body: message,
      payload: 'ai_insight',
    );
  }

  /// Cancel specific notification
  Future<void> cancelNotification(int id) async {
    await _notifications.cancel(id);
  }

  /// Cancel all notifications
  Future<void> cancelAllNotifications() async {
    await _notifications.cancelAll();
  }

  /// Get pending notifications
  Future<List<PendingNotificationRequest>> getPendingNotifications() async {
    return await _notifications.pendingNotificationRequests();
  }
}

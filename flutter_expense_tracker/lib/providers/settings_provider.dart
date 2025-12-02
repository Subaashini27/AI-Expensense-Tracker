import 'package:flutter/foundation.dart';
import '../models/transaction.dart' as models;
import '../services/database_service.dart';
import '../services/notification_service.dart';

class SettingsProvider with ChangeNotifier {
  final DatabaseService _databaseService = DatabaseService();
  
  models.UserSettings _settings = models.UserSettings(
    currency: 'RM',
    language: 'en',
    notifications: true,
    theme: models.AppThemeMode.light,
    autoBackup: true,
  );
  
  bool _isLoading = false;
  String? _error;

  // Getters
  models.UserSettings get settings => _settings;
  bool get isLoading => _isLoading;
  String? get error => _error;

  /// Initialize the provider
  Future<void> initialize() async {
    _setLoading(true);
    try {
      _settings = await _databaseService.getSettings();
      _error = null;
    } catch (e) {
      _error = e.toString();
    } finally {
      _setLoading(false);
    }
  }

  /// Update settings
  Future<bool> updateSettings(models.UserSettings newSettings) async {
    try {
      await _databaseService.updateSettings(newSettings);
      _settings = newSettings;
      notifyListeners();
      return true;
    } catch (e) {
      _error = 'Failed to update settings: $e';
      notifyListeners();
      return false;
    }
  }

  /// Update currency
  Future<bool> updateCurrency(String currency) async {
    final newSettings = models.UserSettings(
      currency: currency,
      language: _settings.language,
      notifications: _settings.notifications,
      theme: _settings.theme,
      autoBackup: _settings.autoBackup,
      name: _settings.name,
    );
    return await updateSettings(newSettings);
  }

  /// Update theme
  Future<bool> updateTheme(models.AppThemeMode theme) async {
    final newSettings = models.UserSettings(
      currency: _settings.currency,
      language: _settings.language,
      notifications: _settings.notifications,
      theme: theme,
      autoBackup: _settings.autoBackup,
      name: _settings.name,
    );
    return await updateSettings(newSettings);
  }

  /// Update notifications
  Future<bool> updateNotifications(bool notifications) async {
    final newSettings = models.UserSettings(
      currency: _settings.currency,
      language: _settings.language,
      notifications: notifications,
      theme: _settings.theme,
      autoBackup: _settings.autoBackup,
      name: _settings.name,
    );
    
    // Schedule or cancel daily reminders based on notifications setting
    if (notifications) {
      await NotificationService().scheduleDailyReminder();
    } else {
      await NotificationService().cancelAllNotifications();
    }
    
    return await updateSettings(newSettings);
  }

  /// Update auto backup
  Future<bool> updateAutoBackup(bool autoBackup) async {
    final newSettings = models.UserSettings(
      currency: _settings.currency,
      language: _settings.language,
      notifications: _settings.notifications,
      theme: _settings.theme,
      autoBackup: autoBackup,
      name: _settings.name,
    );
    return await updateSettings(newSettings);
  }

  /// Update user name
  Future<bool> updateUserName(String? name) async {
    final newSettings = models.UserSettings(
      currency: _settings.currency,
      language: _settings.language,
      notifications: _settings.notifications,
      theme: _settings.theme,
      autoBackup: _settings.autoBackup,
      name: name,
    );
    return await updateSettings(newSettings);
  }

  /// Set loading state
  void _setLoading(bool loading) {
    _isLoading = loading;
    notifyListeners();
  }

  /// Clear error
  void clearError() {
    _error = null;
    notifyListeners();
  }
}

import 'package:flutter/foundation.dart';
import 'dart:collection';

import '../models/transaction.dart' as models;
import '../services/database_service.dart';
import '../services/ai_service.dart';
import '../services/notification_service.dart';

enum DateFilterType { daily, weekly, monthly, all }

class TransactionProvider with ChangeNotifier {
  final DatabaseService _databaseService = DatabaseService();
  
  List<models.Transaction> _transactions = [];
  // --- Performance Caching ---
  Map<DateFilterType, List<models.Transaction>> _filteredTransactionCache = {};
  int _transactionsHash = 0;
  // -------------------------

  List<models.Category> _categories = [];
  bool _isLoading = false;
  String? _error;
  DateFilterType _selectedFilter = DateFilterType.all;

  // Getters
  List<models.Transaction> get transactions => List.unmodifiable(_transactions);
  List<models.Category> get categories => List.unmodifiable(_categories);
  bool get isLoading => _isLoading;
  String? get error => _error;
  DateFilterType get selectedFilter => _selectedFilter;

  List<models.Transaction> get filteredTransactions {
    // Check if cache is valid
    if (_filteredTransactionCache.containsKey(_selectedFilter) && _transactionsHash == _transactions.hashCode) {
      return _filteredTransactionCache[_selectedFilter]!;
    }

    // If cache is invalid, compute, cache, and return
    final now = DateTime.now();
    List<models.Transaction> result;
    switch (_selectedFilter) {
      case DateFilterType.daily:
        result = _transactions.where((t) =>
            t.date.year == now.year &&
            t.date.month == now.month &&
            t.date.day == now.day).toList();
        break;
      case DateFilterType.weekly:
        final startOfWeek = now.subtract(Duration(days: now.weekday - 1));
        final startOfDay = DateTime(startOfWeek.year, startOfWeek.month, startOfWeek.day);
        result = _transactions.where((t) => !t.date.isBefore(startOfDay)).toList();
        break;
      case DateFilterType.monthly:
        result = _transactions.where((t) =>
            t.date.year == now.year && t.date.month == now.month).toList();
        break;
      case DateFilterType.all:
      default:
        result = List.of(_transactions);
    }
    _filteredTransactionCache[_selectedFilter] = result;
    return result;
  }

  /// Initialize the provider
  Future<void> initialize() async {
    _setLoading(true);
    try {
      await _loadCategories();
      await _loadTransactions();
      _error = null;
    } catch (e) {
      _error = e.toString();
    } finally {
      _setLoading(false);
    }
  }

  /// Load all transactions
  Future<void> _loadTransactions() async {
    try {
      _transactions = await _databaseService.getTransactions();
      _invalidateCaches();
      notifyListeners();
    } catch (e) {
      _error = 'Failed to load transactions: $e';
      notifyListeners();
    }
  }

  /// Load all categories
  Future<void> _loadCategories() async {
    try {
      _categories = await _databaseService.getCategories();
      notifyListeners();
    } catch (e) {
      _error = 'Failed to load categories: $e';
      notifyListeners();
    }
  }

  /// Add a new transaction
  Future<bool> addTransaction(models.Transaction transaction) async {
    try {
      await _databaseService.insertTransaction(transaction);
      _transactions.insert(0, transaction);
      _invalidateCaches();
      
      // Send notification confirmation
      await NotificationService().sendTransactionConfirmation(transaction: transaction);
      
      // Check for budget warnings
      await _checkBudgetWarnings(transaction);
      
      notifyListeners();
      return true;
    } catch (e) {
      _error = 'Failed to add transaction: $e';
      notifyListeners();
      return false;
    }
  }

  /// Check and send budget warnings
  Future<void> _checkBudgetWarnings(models.Transaction transaction) async {
    if (transaction.type != models.TransactionType.expense) return;

    // Get current month's spending for this category
    final categorySpending = getCategorySpending(thisMonthTransactions);
    final spent = categorySpending[transaction.category] ?? 0;

    // Simple budget threshold (can be made configurable)
    const budgetThreshold = 500.0; // RM 500 per category per month

    if (spent > budgetThreshold * 0.8) {
      await NotificationService().sendBudgetWarning(
        category: transaction.category,
        spent: spent,
        budget: budgetThreshold,
      );
    }

    // Check for daily overspending
    final todaySpent = calculateTotal(todayTransactions, type: models.TransactionType.expense);
    final avgDaily = calculateTotal(thisMonthTransactions, type: models.TransactionType.expense) / 
        DateTime.now().day;

    if (todaySpent > avgDaily * 1.5) {
      await NotificationService().sendOverspendingAlert(
        amount: todaySpent,
        average: avgDaily,
      );
    }
  }

  /// Update an existing transaction
  Future<bool> updateTransaction(models.Transaction transaction) async {
    try {
      await _databaseService.updateTransaction(transaction);
      
      final index = _transactions.indexWhere((t) => t.id == transaction.id);
      if (index != -1) {
        _transactions[index] = transaction;
        _invalidateCaches();
        notifyListeners();
      }
      return true;
    } catch (e) {
      _error = 'Failed to update transaction: $e';
      notifyListeners();
      return false;
    }
  }

  /// Delete a transaction
  Future<bool> deleteTransaction(String id) async {
    try {
      await _databaseService.deleteTransaction(id);
      _transactions.removeWhere((t) => t.id == id);
      _invalidateCaches();
      notifyListeners();
      return true;
    } catch (e) {
      _error = 'Failed to delete transaction: $e';
      notifyListeners();
      return false;
    }
  }

  // --- Cache Invalidation ---
  void _invalidateCaches() {
    _filteredTransactionCache.clear();
    _transactionsHash = _transactions.hashCode;
  }
  // -------------------------

  /// Get transactions for a specific period
  Future<List<models.Transaction>> getTransactionsForPeriod({
    DateTime? startDate,
    DateTime? endDate,
    String? category,
  }) async {
    try {
      return await _databaseService.getTransactions(
        startDate: startDate,
        endDate: endDate,
        category: category,
      );
    } catch (e) {
      _error = 'Failed to load transactions: $e';
      notifyListeners();
      return [];
    }
  }

  /// Get spending by category
  Future<Map<String, double>> getSpendingByCategory({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      return await _databaseService.getSpendingByCategory(
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      _error = 'Failed to load spending data: $e';
      notifyListeners();
      return {};
    }
  }

  /// Get monthly spending trend
  Future<Map<String, double>> getMonthlySpending() async {
    try {
      return await _databaseService.getMonthlySpending();
    } catch (e) {
      _error = 'Failed to load monthly spending: $e';
      notifyListeners();
      return {};
    }
  }

  /// Get total spending for a period
  Future<double> getTotalSpending({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      return await _databaseService.getTotalSpending(
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      _error = 'Failed to calculate total spending: $e';
      notifyListeners();
      return 0.0;
    }
  }

  /// Get AI insights
  List<models.AIInsight> getAIInsights() {
    return AIService.generateSpendingInsights(_transactions);
  }

  /// Get AI insights and send notification for important ones
  Future<void> getAndNotifyAIInsights() async {
    final insights = getAIInsights();
    
    // Send notification for high priority insights
    for (final insight in insights) {
      if (insight.priority == models.Priority.high) {
        await NotificationService().sendAIInsight(
          title: insight.title,
          message: insight.description,
        );
        break; // Send only the first high priority insight
      }
    }
  }

  /// Send weekly summary notification
  Future<void> sendWeeklySummary() async {
    final weekTransactions = thisWeekTransactions;

    final weekExpenses = calculateTotal(weekTransactions, type: models.TransactionType.expense);
    final categorySpending = getCategorySpending(weekTransactions);
    final topCategoryEntry = categorySpending.isEmpty ? null : 
        categorySpending.entries.reduce((a, b) => a.value > b.value ? a : b);

    await NotificationService().sendWeeklySummary(
      totalSpent: weekExpenses,
      topCategory: topCategoryEntry?.key ?? 'None',
      topCategoryAmount: topCategoryEntry?.value ?? 0.0,
    );
  }

  /// Get smart category suggestion
  String getSmartCategory(String description, double amount) {
    return AIService.smartCategorizeExpense(description, amount);
  }

  /// Get similar transactions for suggestions
  List<models.Transaction> getSimilarTransactions(String description, String category) {
    return AIService.getSimilarTransactions(description, category, _transactions);
  }

  /// Get financial tips
  List<String> getFinancialTips() {
    return AIService.generateFinancialTips(_transactions);
  }

  /// Add a new category
  Future<bool> addCategory(models.Category category) async {
    try {
      await _databaseService.insertCategory(category);
      _categories.add(category);
      notifyListeners();
      return true;
    } catch (e) {
      _error = 'Failed to add category: $e';
      notifyListeners();
      return false;
    }
  }

  /// Update a category
  Future<bool> updateCategory(models.Category category) async {
    try {
      await _databaseService.updateCategory(category);
      
      final index = _categories.indexWhere((c) => c.id == category.id);
      if (index != -1) {
        _categories[index] = category;
        notifyListeners();
      }
      return true;
    } catch (e) {
      _error = 'Failed to update category: $e';
      notifyListeners();
      return false;
    }
  }

  /// Get recent transactions (last 10)
  List<models.Transaction> get recentTransactions {
    return _transactions.take(10).toList();
  }

  /// Get this month's transactions
  List<models.Transaction> get thisMonthTransactions {
    final now = DateTime.now();
    return _transactions.where((t) => 
        t.date.year == now.year && t.date.month == now.month).toList();
  }

  /// Get this week's transactions
  List<models.Transaction> get thisWeekTransactions {
    final now = DateTime.now();
    final weekStart = now.subtract(Duration(days: now.weekday - 1));
    return _transactions.where((t) => 
        t.date.isAfter(weekStart.subtract(const Duration(days: 1)))).toList();
  }

  /// Get today's transactions
  List<models.Transaction> get todayTransactions {
    final now = DateTime.now();
    return _transactions.where((t) => 
        t.date.year == now.year && 
        t.date.month == now.month && 
        t.date.day == now.day).toList();
  }

  /// Calculate total for transactions list
  double calculateTotal(List<models.Transaction> transactions, {models.TransactionType? type}) {
    return transactions
        .where((t) => type == null || t.type == type)
        .fold(0.0, (sum, t) => sum + t.amount);
  }

  /// Get spending by category for display
  Map<String, double> getCategorySpending(List<models.Transaction> transactions) {
    final spending = <String, double>{};
    for (final transaction in transactions) {
      if (transaction.type == models.TransactionType.expense) {
        spending[transaction.category] = 
            (spending[transaction.category] ?? 0) + transaction.amount;
      }
    }
    return spending;
  }

  /// Set the date filter
  void setFilter(DateFilterType filter) {
    _selectedFilter = filter;
    // No need to invalidate cache here, just notify listeners.
    // The getter will handle cache misses.
    notifyListeners();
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

  /// Refresh all data
  Future<void> refresh() async {
    await initialize();
  }
}

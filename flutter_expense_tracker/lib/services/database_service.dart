import 'dart:async';
import 'package:sqflite/sqflite.dart' as sqflite;
import 'package:path/path.dart';
import 'package:flutter/material.dart';
import '../models/transaction.dart' as models;

class DatabaseService {
  static sqflite.Database? _database;
  static const String _databaseName = 'expense_tracker.db';
  static const int _databaseVersion = 1;

  // Table names
  static const String _transactionsTable = 'transactions';
  static const String _categoriesTable = 'categories';
  static const String _budgetsTable = 'budgets';
  static const String _settingsTable = 'settings';

  /// Get database instance (singleton)
  Future<sqflite.Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDatabase();
    return _database!;
  }

  /// Initialize database
  Future<sqflite.Database> _initDatabase() async {
    final databasesPath = await sqflite.getDatabasesPath();
    final path = join(databasesPath, _databaseName);

    return await sqflite.openDatabase(
      path,
      version: _databaseVersion,
      onCreate: _onCreate,
      onUpgrade: _onUpgrade,
    );
  }

  /// Create database tables
  Future<void> _onCreate(sqflite.Database db, int version) async {
    // Transactions table
    await db.execute('''
      CREATE TABLE $_transactionsTable (
        id TEXT PRIMARY KEY,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        date TEXT NOT NULL,
        type TEXT NOT NULL,
        merchant TEXT,
        receiptImage TEXT,
        tags TEXT,
        notes TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    ''');

    // Categories table
    await db.execute('''
      CREATE TABLE $_categoriesTable (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        budget REAL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    ''');

    // Budgets table
    await db.execute('''
      CREATE TABLE $_budgetsTable (
        id TEXT PRIMARY KEY,
        monthly REAL NOT NULL,
        weekly REAL NOT NULL,
        categories TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    ''');

    // Settings table
    await db.execute('''
      CREATE TABLE $_settingsTable (
        id TEXT PRIMARY KEY,
        currency TEXT NOT NULL,
        language TEXT NOT NULL,
        notifications INTEGER NOT NULL,
        theme TEXT NOT NULL,
        autoBackup INTEGER NOT NULL,
        name TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    ''');

    // Insert default categories
    await _insertDefaultCategories(db);
    
    // Insert default settings
    await _insertDefaultSettings(db);
  }

  /// Handle database upgrades
  Future<void> _onUpgrade(sqflite.Database db, int oldVersion, int newVersion) async {
    // Handle future schema migrations here
  }

  /// Insert default categories
  Future<void> _insertDefaultCategories(sqflite.Database db) async {
    final defaultCategories = [
      models.Category(
        id: 'food_dining',
        name: 'Food & Dining',
        icon: '🍽️',
        color: '#f97316',
        budget: 500,
      ),
      models.Category(
        id: 'groceries',
        name: 'Groceries',
        icon: '🛒',
        color: '#10b981',
        budget: 400,
      ),
      models.Category(
        id: 'transportation',
        name: 'Transportation',
        icon: '🚗',
        color: '#3b82f6',
        budget: 300,
      ),
      models.Category(
        id: 'shopping',
        name: 'Shopping',
        icon: '🛍️',
        color: '#8b5cf6',
        budget: 200,
      ),
      models.Category(
        id: 'healthcare',
        name: 'Healthcare',
        icon: '🏥',
        color: '#ef4444',
        budget: 150,
      ),
      models.Category(
        id: 'entertainment',
        name: 'Entertainment',
        icon: '🎬',
        color: '#f59e0b',
        budget: 100,
      ),
      models.Category(
        id: 'utilities',
        name: 'Utilities',
        icon: '💡',
        color: '#06b6d4',
        budget: 200,
      ),
      models.Category(
        id: 'other',
        name: 'Other',
        icon: '📦',
        color: '#6b7280',
        budget: 100,
      ),
    ];

    for (final category in defaultCategories) {
      final now = DateTime.now().toIso8601String();
      await db.insert(_categoriesTable, {
        ...category.toMap(),
        'createdAt': now,
        'updatedAt': now,
      });
    }
  }

  /// Insert default settings
  Future<void> _insertDefaultSettings(sqflite.Database db) async {
    final defaultSettings = models.UserSettings(
      currency: 'RM',
      language: 'en',
      notifications: true,
      theme: models.AppThemeMode.light,
      autoBackup: true,
    );

    final now = DateTime.now().toIso8601String();
    await db.insert(_settingsTable, {
      'id': 'user_settings',
      ...defaultSettings.toMap(),
      'notifications': defaultSettings.notifications ? 1 : 0,
      'autoBackup': defaultSettings.autoBackup ? 1 : 0,
      'createdAt': now,
      'updatedAt': now,
    });
  }

  // TRANSACTION OPERATIONS

  /// Insert a new transaction
  Future<void> insertTransaction(models.Transaction transaction) async {
    final db = await database;
    final now = DateTime.now().toIso8601String();
    
    await db.insert(_transactionsTable, {
      ...transaction.toMap(),
      'tags': transaction.tags?.join(','),
      'createdAt': now,
      'updatedAt': now,
    });
  }

  /// Get all transactions
  Future<List<models.Transaction>> getTransactions({
    int? limit,
    String? category,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    final db = await database;
    
    String whereClause = '';
    List<dynamic> whereArgs = [];
    
    if (category != null) {
      whereClause += 'category = ?';
      whereArgs.add(category);
    }
    
    if (startDate != null) {
      if (whereClause.isNotEmpty) whereClause += ' AND ';
      whereClause += 'date >= ?';
      whereArgs.add(startDate.toIso8601String());
    }
    
    if (endDate != null) {
      if (whereClause.isNotEmpty) whereClause += ' AND ';
      whereClause += 'date <= ?';
      whereArgs.add(endDate.toIso8601String());
    }
    
    final List<Map<String, dynamic>> maps = await db.query(
      _transactionsTable,
      where: whereClause.isNotEmpty ? whereClause : null,
      whereArgs: whereArgs.isNotEmpty ? whereArgs : null,
      orderBy: 'date DESC',
      limit: limit,
    );
    
    return maps.map((map) {
      final transaction = models.Transaction.fromMap(map);
      return transaction.copyWith(
        tags: map['tags']?.toString().split(','),
      );
    }).toList();
  }

  /// Get transaction by ID
  Future<models.Transaction?> getTransaction(String id) async {
    final db = await database;
    final maps = await db.query(
      _transactionsTable,
      where: 'id = ?',
      whereArgs: [id],
    );
    
    if (maps.isNotEmpty) {
      final transaction = models.Transaction.fromMap(maps.first);
      return transaction.copyWith(
        tags: maps.first['tags']?.toString().split(','),
      );
    }
    
    return null;
  }

  /// Update transaction
  Future<void> updateTransaction(models.Transaction transaction) async {
    final db = await database;
    final now = DateTime.now().toIso8601String();
    
    await db.update(
      _transactionsTable,
      {
        ...transaction.toMap(),
        'tags': transaction.tags?.join(','),
        'updatedAt': now,
      },
      where: 'id = ?',
      whereArgs: [transaction.id],
    );
  }

  /// Delete transaction
  Future<void> deleteTransaction(String id) async {
    final db = await database;
    await db.delete(
      _transactionsTable,
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  // CATEGORY OPERATIONS

  /// Get all categories
  Future<List<models.Category>> getCategories() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      _categoriesTable,
      orderBy: 'name ASC',
    );
    
    return maps.map((map) => models.Category.fromMap(map)).toList();
  }

  /// Insert category
  Future<void> insertCategory(models.Category category) async {
    final db = await database;
    final now = DateTime.now().toIso8601String();
    
    await db.insert(_categoriesTable, {
      ...category.toMap(),
      'createdAt': now,
      'updatedAt': now,
    });
  }

  /// Update category
  Future<void> updateCategory(models.Category category) async {
    final db = await database;
    final now = DateTime.now().toIso8601String();
    
    await db.update(
      _categoriesTable,
      {
        ...category.toMap(),
        'updatedAt': now,
      },
      where: 'id = ?',
      whereArgs: [category.id],
    );
  }

  // ANALYTICS QUERIES

  /// Get spending by category for a date range
  Future<Map<String, double>> getSpendingByCategory({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    final db = await database;
    
    String whereClause = "type = 'expense'";
    List<dynamic> whereArgs = [];
    
    if (startDate != null) {
      whereClause += ' AND date >= ?';
      whereArgs.add(startDate.toIso8601String());
    }
    
    if (endDate != null) {
      whereClause += ' AND date <= ?';
      whereArgs.add(endDate.toIso8601String());
    }
    
    final result = await db.rawQuery('''
      SELECT category, SUM(amount) as total 
      FROM $_transactionsTable 
      WHERE $whereClause 
      GROUP BY category
    ''', whereArgs);
    
    final spending = <String, double>{};
    for (final row in result) {
      spending[row['category'] as String] = row['total'] as double;
    }
    
    return spending;
  }

  /// Get monthly spending trend
  Future<Map<String, double>> getMonthlySpending() async {
    final db = await database;
    
    final result = await db.rawQuery('''
      SELECT strftime('%Y-%m', date) as month, SUM(amount) as total 
      FROM $_transactionsTable 
      WHERE type = 'expense'
      GROUP BY strftime('%Y-%m', date)
      ORDER BY month DESC
      LIMIT 12
    ''');
    
    final spending = <String, double>{};
    for (final row in result) {
      spending[row['month'] as String] = row['total'] as double;
    }
    
    return spending;
  }

  /// Get total spending for a period
  Future<double> getTotalSpending({
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    final db = await database;
    
    String whereClause = "type = 'expense'";
    List<dynamic> whereArgs = [];
    
    if (startDate != null) {
      whereClause += ' AND date >= ?';
      whereArgs.add(startDate.toIso8601String());
    }
    
    if (endDate != null) {
      whereClause += ' AND date <= ?';
      whereArgs.add(endDate.toIso8601String());
    }
    
    final result = await db.rawQuery('''
      SELECT SUM(amount) as total 
      FROM $_transactionsTable 
      WHERE $whereClause
    ''', whereArgs);
    
    return result.first['total'] as double? ?? 0.0;
  }

  // SETTINGS OPERATIONS

  /// Get user settings
  Future<models.UserSettings> getSettings() async {
    final db = await database;
    final maps = await db.query(
      _settingsTable,
      where: 'id = ?',
      whereArgs: ['user_settings'],
    );
    
    if (maps.isNotEmpty) {
      final map = maps.first;
      return models.UserSettings.fromMap({
        ...map,
        'notifications': map['notifications'] == 1,
        'autoBackup': map['autoBackup'] == 1,
      });
    }
    
    // Return default settings if not found
    return models.UserSettings(
      currency: 'RM',
      language: 'en',
      notifications: true,
      theme: models.AppThemeMode.light,
      autoBackup: true,
    );
  }

  /// Update user settings
  Future<void> updateSettings(models.UserSettings settings) async {
    final db = await database;
    final now = DateTime.now().toIso8601String();
    
    await db.update(
      _settingsTable,
      {
        ...settings.toMap(),
        'notifications': settings.notifications ? 1 : 0,
        'autoBackup': settings.autoBackup ? 1 : 0,
        'updatedAt': now,
      },
      where: 'id = ?',
      whereArgs: ['user_settings'],
    );
  }

  /// Close database connection
  Future<void> close() async {
    final db = _database;
    if (db != null) {
      await db.close();
      _database = null;
    }
  }
}

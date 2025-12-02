enum TransactionType {
  expense,
  income,
  transfer,
}

class Transaction {
  final String id;
  final String description;
  final double amount;
  final String category;
  final DateTime date;
  final TransactionType type;
  final String? merchant;
  final String? receiptImage;
  final List<String>? tags;
  final String? notes;

  Transaction({
    required this.id,
    required this.description,
    required this.amount,
    required this.category,
    required this.date,
    required this.type,
    this.merchant,
    this.receiptImage,
    this.tags,
    this.notes,
  });

  factory Transaction.fromMap(Map<String, dynamic> map) {
    return Transaction(
      id: map['id'] ?? '',
      description: map['description'] ?? '',
      amount: (map['amount'] as num).toDouble(),
      category: map['category'] ?? '',
      date: DateTime.parse(map['date']),
      type: TransactionType.values.firstWhere(
        (e) => e.toString().split('.').last == map['type'],
        orElse: () => TransactionType.expense,
      ),
      merchant: map['merchant'],
      receiptImage: map['receiptImage'],
      tags: map['tags']?.cast<String>(),
      notes: map['notes'],
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'description': description,
      'amount': amount,
      'category': category,
      'date': date.toIso8601String(),
      'type': type.toString().split('.').last,
      'merchant': merchant,
      'receiptImage': receiptImage,
      'tags': tags,
      'notes': notes,
    };
  }

  Transaction copyWith({
    String? id,
    String? description,
    double? amount,
    String? category,
    DateTime? date,
    TransactionType? type,
    String? merchant,
    String? receiptImage,
    List<String>? tags,
    String? notes,
  }) {
    return Transaction(
      id: id ?? this.id,
      description: description ?? this.description,
      amount: amount ?? this.amount,
      category: category ?? this.category,
      date: date ?? this.date,
      type: type ?? this.type,
      merchant: merchant ?? this.merchant,
      receiptImage: receiptImage ?? this.receiptImage,
      tags: tags ?? this.tags,
      notes: notes ?? this.notes,
    );
  }
}

class Category {
  final String id;
  final String name;
  final String icon;
  final String color;
  final double? budget;

  Category({
    required this.id,
    required this.name,
    required this.icon,
    required this.color,
    this.budget,
  });

  factory Category.fromMap(Map<String, dynamic> map) {
    return Category(
      id: map['id'] ?? '',
      name: map['name'] ?? '',
      icon: map['icon'] ?? '',
      color: map['color'] ?? '',
      budget: map['budget']?.toDouble(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'icon': icon,
      'color': color,
      'budget': budget,
    };
  }
}

class Budget {
  final double monthly;
  final double weekly;
  final Map<String, double> categories;

  Budget({
    required this.monthly,
    required this.weekly,
    required this.categories,
  });

  factory Budget.fromMap(Map<String, dynamic> map) {
    return Budget(
      monthly: (map['monthly'] as num).toDouble(),
      weekly: (map['weekly'] as num).toDouble(),
      categories: Map<String, double>.from(map['categories'] ?? {}),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'monthly': monthly,
      'weekly': weekly,
      'categories': categories,
    };
  }
}

class UserSettings {
  final String currency;
  final String language;
  final bool notifications;
  final AppThemeMode theme;
  final bool autoBackup;
  final String? name;

  UserSettings({
    required this.currency,
    required this.language,
    required this.notifications,
    required this.theme,
    required this.autoBackup,
    this.name,
  });

  factory UserSettings.fromMap(Map<String, dynamic> map) {
    return UserSettings(
      currency: map['currency'] ?? 'RM',
      language: map['language'] ?? 'en',
      notifications: map['notifications'] ?? true,
      theme: AppThemeMode.values.firstWhere(
        (e) => e.toString().split('.').last == map['theme'],
        orElse: () => AppThemeMode.light,
      ),
      autoBackup: map['autoBackup'] ?? true,
      name: map['name'],
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'currency': currency,
      'language': language,
      'notifications': notifications,
      'theme': theme.toString().split('.').last,
      'autoBackup': autoBackup,
      'name': name,
    };
  }
}

enum AppThemeMode { light, dark }

class AIInsight {
  final String id;
  final InsightType type;
  final String title;
  final String description;
  final double? amount;
  final double confidence;
  final String? category;
  final Priority priority;

  AIInsight({
    required this.id,
    required this.type,
    required this.title,
    required this.description,
    this.amount,
    required this.confidence,
    this.category,
    required this.priority,
  });

  factory AIInsight.fromMap(Map<String, dynamic> map) {
    return AIInsight(
      id: map['id'] ?? '',
      type: InsightType.values.firstWhere(
        (e) => e.toString().split('.').last == map['type'],
        orElse: () => InsightType.tip,
      ),
      title: map['title'] ?? '',
      description: map['description'] ?? '',
      amount: map['amount']?.toDouble(),
      confidence: (map['confidence'] as num).toDouble(),
      category: map['category'],
      priority: Priority.values.firstWhere(
        (e) => e.toString().split('.').last == map['priority'],
        orElse: () => Priority.low,
      ),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'type': type.toString().split('.').last,
      'title': title,
      'description': description,
      'amount': amount,
      'confidence': confidence,
      'category': category,
      'priority': priority.toString().split('.').last,
    };
  }
}

enum InsightType { savings, trend, achievement, warning, tip }
enum Priority { high, medium, low }

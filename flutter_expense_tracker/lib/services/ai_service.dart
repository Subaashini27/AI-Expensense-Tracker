import '../models/transaction.dart';

class AIService {
  static final Map<String, List<String>> _categoryKeywords = {
    'Food & Dining': [
      'restaurant', 'cafe', 'coffee', 'pizza', 'burger', 'sushi', 'food',
      'starbucks', 'mcdonald', 'kfc', 'subway', 'domino', 'lunch', 'dinner',
      'breakfast', 'meal', 'dining', 'eat', 'drink', 'beverage'
    ],
    'Groceries': [
      'grocery', 'supermarket', 'market', 'store', 'aeon', 'tesco', 'giant',
      'walmart', 'vegetables', 'fruits', 'meat', 'bread', 'milk', 'eggs',
      'shopping', 'food items', 'household'
    ],
    'Transportation': [
      'fuel', 'gas', 'petrol', 'uber', 'grab', 'taxi', 'bus', 'train',
      'parking', 'toll', 'car', 'motorcycle', 'transport', 'travel',
      'petronas', 'shell', 'mobil', 'vehicle'
    ],
    'Shopping': [
      'clothing', 'shoes', 'electronics', 'gadget', 'phone', 'laptop',
      'mall', 'shop', 'store', 'fashion', 'accessories', 'jewelry',
      'furniture', 'home', 'decoration'
    ],
    'Healthcare': [
      'pharmacy', 'clinic', 'hospital', 'doctor', 'medicine', 'medical',
      'health', 'dental', 'treatment', 'consultation', 'prescription',
      'vitamin', 'supplement'
    ],
    'Entertainment': [
      'movie', 'cinema', 'game', 'concert', 'music', 'streaming',
      'netflix', 'spotify', 'youtube', 'entertainment', 'fun',
      'recreation', 'hobby', 'sport'
    ],
    'Utilities': [
      'electricity', 'water', 'internet', 'phone bill', 'cable',
      'utilities', 'maintenance', 'repair', 'service', 'subscription'
    ],
    'Education': [
      'school', 'university', 'course', 'book', 'tuition', 'education',
      'learning', 'training', 'seminar', 'workshop', 'study'
    ],
  };

  /// Smart categorization based on description and amount
  static String smartCategorizeExpense(String description, double amount) {
    final descriptionLower = description.toLowerCase();
    
    // Score each category based on keyword matches
    final categoryScores = <String, int>{};
    
    for (final entry in _categoryKeywords.entries) {
      final category = entry.key;
      final keywords = entry.value;
      
      int score = 0;
      for (final keyword in keywords) {
        if (descriptionLower.contains(keyword)) {
          score += 10; // Base score for keyword match
          
          // Bonus for exact word match
          final words = descriptionLower.split(' ');
          if (words.contains(keyword)) {
            score += 5;
          }
        }
      }
      
      if (score > 0) {
        categoryScores[category] = score;
      }
    }
    
    // Apply amount-based heuristics
    _applyAmountHeuristics(categoryScores, amount);
    
    // Return the category with highest score
    if (categoryScores.isNotEmpty) {
      final bestCategory = categoryScores.entries
          .reduce((a, b) => a.value > b.value ? a : b)
          .key;
      return bestCategory;
    }
    
    return 'Other';
  }

  /// Apply amount-based scoring adjustments
  static void _applyAmountHeuristics(Map<String, int> scores, double amount) {
    // Large amounts more likely to be shopping, electronics, etc.
    if (amount > 500) {
      scores['Shopping'] = (scores['Shopping'] ?? 0) + 5;
      scores['Electronics'] = (scores['Electronics'] ?? 0) + 5;
    }
    
    // Small amounts more likely to be food, transport
    if (amount < 50) {
      scores['Food & Dining'] = (scores['Food & Dining'] ?? 0) + 3;
      scores['Transportation'] = (scores['Transportation'] ?? 0) + 3;
    }
    
    // Medium amounts could be groceries
    if (amount >= 50 && amount <= 200) {
      scores['Groceries'] = (scores['Groceries'] ?? 0) + 2;
    }
  }

  /// Generate spending insights using simple AI logic
  static List<AIInsight> generateSpendingInsights(List<Transaction> transactions) {
    final insights = <AIInsight>[];
    final now = DateTime.now();
    final thisMonth = transactions.where((t) => 
        t.date.year == now.year && t.date.month == now.month).toList();
    
    if (thisMonth.isEmpty) return insights;

    // Total spending insight
    final totalSpending = thisMonth.fold<double>(0, (sum, t) => sum + t.amount);
    insights.add(AIInsight(
      id: 'total_spending',
      type: InsightType.trend,
      title: 'Monthly Spending',
      description: 'You\'ve spent RM${totalSpending.toStringAsFixed(2)} this month',
      amount: totalSpending,
      confidence: 1.0,
      priority: Priority.medium,
    ));

    // Category analysis
    final categorySpending = <String, double>{};
    for (final transaction in thisMonth) {
      categorySpending[transaction.category] = 
          (categorySpending[transaction.category] ?? 0) + transaction.amount;
    }

    // Top spending category
    if (categorySpending.isNotEmpty) {
      final topCategory = categorySpending.entries
          .reduce((a, b) => a.value > b.value ? a : b);
      
      insights.add(AIInsight(
        id: 'top_category',
        type: InsightType.trend,
        title: 'Top Spending Category',
        description: '${topCategory.key} accounts for RM${topCategory.value.toStringAsFixed(2)} of your spending',
        amount: topCategory.value,
        confidence: 0.9,
        category: topCategory.key,
        priority: Priority.high,
      ));
    }

    // Spending pattern detection
    _detectSpendingPatterns(transactions, insights);
    
    // Budget warnings
    _generateBudgetWarnings(thisMonth, insights);
    
    return insights;
  }

  /// Detect spending patterns and habits
  static void _detectSpendingPatterns(List<Transaction> transactions, List<AIInsight> insights) {
    // Weekend vs weekday spending
    final weekendSpending = transactions
        .where((t) => t.date.weekday >= 6)
        .fold<double>(0, (sum, t) => sum + t.amount);
    
    final weekdaySpending = transactions
        .where((t) => t.date.weekday < 6)
        .fold<double>(0, (sum, t) => sum + t.amount);

    if (weekendSpending > weekdaySpending * 1.5) {
      insights.add(AIInsight(
        id: 'weekend_pattern',
        type: InsightType.tip,
        title: 'Weekend Spending Pattern',
        description: 'You spend significantly more on weekends. Consider planning weekend budgets.',
        confidence: 0.8,
        priority: Priority.medium,
      ));
    }

    // Frequent small purchases
    final smallPurchases = transactions.where((t) => t.amount < 20).length;
    if (smallPurchases > transactions.length * 0.6) {
      insights.add(AIInsight(
        id: 'small_purchases',
        type: InsightType.tip,
        title: 'Frequent Small Purchases',
        description: 'You make many small purchases. Consider bundling to save time and potential fees.',
        confidence: 0.7,
        priority: Priority.low,
      ));
    }
  }

  /// Generate budget-related warnings
  static void _generateBudgetWarnings(List<Transaction> monthlyTransactions, List<AIInsight> insights) {
    final totalSpent = monthlyTransactions.fold<double>(0, (sum, t) => sum + t.amount);
    
    // Simple budget threshold (could be made configurable)
    const monthlyBudget = 2000.0;
    
    if (totalSpent > monthlyBudget * 0.8) {
      insights.add(AIInsight(
        id: 'budget_warning',
        type: InsightType.warning,
        title: 'Budget Alert',
        description: 'You\'ve used ${((totalSpent / monthlyBudget) * 100).toStringAsFixed(0)}% of your monthly budget',
        amount: totalSpent,
        confidence: 1.0,
        priority: Priority.high,
      ));
    }
  }

  /// Suggest similar transactions for quick entry
  static List<Transaction> getSimilarTransactions(
    String description, 
    String category, 
    List<Transaction> pastTransactions
  ) {
    final suggestions = <Transaction>[];
    final descriptionLower = description.toLowerCase();
    
    for (final transaction in pastTransactions) {
      final score = _calculateSimilarityScore(
        descriptionLower, 
        transaction.description.toLowerCase(),
        category,
        transaction.category
      );
      
      if (score > 0.5) {
        suggestions.add(transaction);
      }
    }
    
    // Sort by similarity score and return top 5
    suggestions.sort((a, b) => _calculateSimilarityScore(
      descriptionLower, b.description.toLowerCase(), category, b.category
    ).compareTo(_calculateSimilarityScore(
      descriptionLower, a.description.toLowerCase(), category, a.category
    )));
    
    return suggestions.take(5).toList();
  }

  /// Calculate similarity score between transactions
  static double _calculateSimilarityScore(
    String desc1, 
    String desc2, 
    String cat1, 
    String cat2
  ) {
    double score = 0.0;
    
    // Category match
    if (cat1 == cat2) {
      score += 0.5;
    }
    
    // Description similarity (simple word matching)
    final words1 = desc1.split(' ');
    final words2 = desc2.split(' ');
    
    int matchingWords = 0;
    for (final word in words1) {
      if (words2.contains(word) && word.length > 2) {
        matchingWords++;
      }
    }
    
    if (words1.isNotEmpty) {
      score += (matchingWords / words1.length) * 0.5;
    }
    
    return score;
  }

  /// Generate personalized financial tips
  static List<String> generateFinancialTips(List<Transaction> transactions) {
    final tips = <String>[];
    
    if (transactions.isEmpty) {
      return [
        'Start tracking your expenses to get personalized insights!',
        'Use receipt scanning for quick expense entry.',
        'Set up categories that match your spending habits.',
      ];
    }
    
    final now = DateTime.now();
    final thisMonth = transactions.where((t) => 
        t.date.year == now.year && t.date.month == now.month).toList();
    
    // Analyze spending patterns
    final categorySpending = <String, double>{};
    for (final transaction in thisMonth) {
      categorySpending[transaction.category] = 
          (categorySpending[transaction.category] ?? 0) + transaction.amount;
    }
    
    // Generate category-specific tips
    if (categorySpending.containsKey('Food & Dining') && 
        categorySpending['Food & Dining']! > 500) {
      tips.add('Consider meal planning to reduce dining expenses.');
    }
    
    if (categorySpending.containsKey('Transportation') && 
        categorySpending['Transportation']! > 300) {
      tips.add('Look into public transport or carpooling options.');
    }
    
    if (categorySpending.containsKey('Shopping') && 
        categorySpending['Shopping']! > 800) {
      tips.add('Try the 24-hour rule before making non-essential purchases.');
    }
    
    // General financial tips
    tips.addAll([
      'Use the 50/30/20 rule: 50% needs, 30% wants, 20% savings.',
      'Review subscriptions monthly to cancel unused services.',
      'Take advantage of cashback and reward programs.',
    ]);
    
    return tips;
  }
}

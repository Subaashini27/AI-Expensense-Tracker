import { Transaction } from '@/types';

/**
 * AI SERVICE - INTELLIGENT EXPENSE ANALYSIS
 * 
 * This service provides AI-powered insights for expense tracking:
 * 1. SPENDING PATTERN ANALYSIS - Identifies unusual spending behaviors
 * 2. BUDGET OPTIMIZATION - Suggests budget adjustments based on patterns
 * 3. CATEGORY INTELLIGENCE - Analyzes spending by category and suggests optimizations
 * 4. PREDICTIVE ANALYTICS - Forecasts future spending based on trends
 * 5. SMART RECOMMENDATIONS - Provides personalized saving tips
 * 6. ANOMALY DETECTION - Identifies unusual transactions or spending spikes
 */

interface AIInsightData {
  transactions: Transaction[];
  budget: number;
  categories: string[];
  timeframe: string;
}

interface AIInsight {
  id: string;
  type: 'warning' | 'recommendation' | 'achievement' | 'trend';
  title: string;
  message: string;
  action?: string;
  priority: 'high' | 'medium' | 'low';
  icon: string;
  confidence?: number;
  amount?: number;
  category?: string;
}

/**
 * GENERATE AI INSIGHTS
 * Main function that analyzes spending data and generates intelligent insights
 */
async function generateInsights(data: AIInsightData): Promise<AIInsight[]> {
  const { transactions, budget, categories } = data;
  const insights: AIInsight[] = [];

  // 1. BUDGET ANALYSIS
  const budgetInsights = analyzeBudgetUsage(transactions, budget);
  insights.push(...budgetInsights);

  // 2. SPENDING PATTERNS
  const patternInsights = analyzeSpendingPatterns(transactions);
  insights.push(...patternInsights);

  // 3. CATEGORY ANALYSIS
  const categoryInsights = analyzeCategorySpending(transactions);
  insights.push(...categoryInsights);

  // 4. TREND ANALYSIS
  const trendInsights = analyzeTrends(transactions);
  insights.push(...trendInsights);

  // 5. SMART RECOMMENDATIONS
  const recommendations = generateRecommendations(transactions, budget);
  insights.push(...recommendations);

  // Sort by priority and return top insights
  return insights
    .sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    })
    .slice(0, 6); // Return top 6 insights
}

/**
 * BUDGET USAGE ANALYSIS
 * Analyzes how much of the budget is being used and provides warnings/tips
 */
function analyzeBudgetUsage(transactions: Transaction[], monthlyBudget: number): AIInsight[] {
  const insights: AIInsight[] = [];
  
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  if (monthlyBudget > 0) {
    const usedPct = (totalExpense / monthlyBudget) * 100;
    
    if (usedPct >= 90) {
      insights.push({
        id: 'budget-critical',
        type: 'warning',
        title: 'Budget Alert',
        message: `You've used ${usedPct.toFixed(0)}% of your monthly budget. Consider reducing non-essential expenses.`,
        action: 'View Budget',
        priority: 'high',
        icon: 'alert',
        confidence: 0.9,
      });
    } else if (usedPct >= 75) {
      insights.push({
        id: 'budget-warning',
        type: 'warning',
        title: 'Budget Warning',
        message: `You've used ${usedPct.toFixed(0)}% of your budget. Monitor spending closely for the rest of the month.`,
        action: 'View Details',
        priority: 'medium',
        icon: 'alert',
        confidence: 0.8,
      });
    } else if (usedPct < 50) {
      const remainingDays = 30 - new Date().getDate();
      const dailyBudget = (monthlyBudget - totalExpense) / remainingDays;
      
      insights.push({
        id: 'budget-good',
        type: 'achievement',
        title: 'Great Budget Control',
        message: `You're doing great! You can spend RM${dailyBudget.toFixed(0)} per day for the rest of the month.`,
        priority: 'low',
        icon: 'target',
        confidence: 0.7,
      });
    }
  }

  return insights;
}

/**
 * SPENDING PATTERN ANALYSIS
 * Identifies unusual spending patterns and behaviors
 */
function analyzeSpendingPatterns(transactions: Transaction[]): AIInsight[] {
  const insights: AIInsight[] = [];
  
  // Analyze daily spending patterns
  const dailySpending: Record<string, number> = {};
  const weekendSpending = { total: 0, count: 0 };
  const weekdaySpending = { total: 0, count: 0 };

  transactions.forEach((t) => {
    if (t.type === 'expense') {
      const date = new Date(t.date);
      const dayKey = date.toISOString().split('T')[0];
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      
      dailySpending[dayKey] = (dailySpending[dayKey] || 0) + Math.abs(t.amount);
      
      if (isWeekend) {
        weekendSpending.total += Math.abs(t.amount);
        weekendSpending.count++;
      } else {
        weekdaySpending.total += Math.abs(t.amount);
        weekdaySpending.count++;
      }
    }
  });

  // Weekend vs Weekday analysis
  if (weekendSpending.count > 0 && weekdaySpending.count > 0) {
    const avgWeekend = weekendSpending.total / weekendSpending.count;
    const avgWeekday = weekdaySpending.total / weekdaySpending.count;
    
    if (avgWeekend > avgWeekday * 1.5) {
      const potential = (avgWeekend - avgWeekday) * 8; // 8 weekend days per month
      insights.push({
        id: 'weekend-spending',
        type: 'recommendation',
        title: 'Weekend Spending Pattern',
        message: `You spend ${((avgWeekend / avgWeekday - 1) * 100).toFixed(0)}% more on weekends. Planning weekend activities could save RM${potential.toFixed(0)}/month.`,
        action: 'Learn More',
        priority: 'medium',
        icon: 'lightbulb',
        confidence: 0.8,
      });
    }
  }

  return insights;
}

/**
 * CATEGORY SPENDING ANALYSIS
 * Analyzes spending by category and provides insights
 */
function analyzeCategorySpending(transactions: Transaction[]): AIInsight[] {
  const insights: AIInsight[] = [];
  
  const categoryTotals: Record<string, number> = {};
  const categoryCount: Record<string, number> = {};
  
  transactions.forEach((t) => {
    if (t.type === 'expense') {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + Math.abs(t.amount);
      categoryCount[t.category] = (categoryCount[t.category] || 0) + 1;
    }
  });

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  
  if (sortedCategories.length > 0) {
    const topCategory = sortedCategories[0];
    const totalSpending = Object.values(categoryTotals).reduce((a, b) => a + b, 0);
    const categoryPercentage = (topCategory[1] / totalSpending) * 100;
    
    if (categoryPercentage > 40) {
      insights.push({
        id: 'category-dominance',
        type: 'trend',
        title: `${topCategory[0]} Dominates Spending`,
        message: `${categoryPercentage.toFixed(0)}% of your spending is on ${topCategory[0]}. Consider if this aligns with your priorities.`,
        priority: 'medium',
        icon: 'trending',
        category: topCategory[0],
        amount: topCategory[1],
        confidence: 0.8,
      });
    }
  }

  return insights;
}

/**
 * TREND ANALYSIS
 * Analyzes spending trends over time
 */
function analyzeTrends(transactions: Transaction[]): AIInsight[] {
  const insights: AIInsight[] = [];
  
  // Simple trend analysis - compare last week vs previous week
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  
  const lastWeekSpending = transactions
    .filter(t => t.type === 'expense' && new Date(t.date) >= oneWeekAgo)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
  const previousWeekSpending = transactions
    .filter(t => t.type === 'expense' && 
             new Date(t.date) >= twoWeeksAgo && 
             new Date(t.date) < oneWeekAgo)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  if (previousWeekSpending > 0) {
    const changePercent = ((lastWeekSpending - previousWeekSpending) / previousWeekSpending) * 100;
    
    if (changePercent < -15) {
      insights.push({
        id: 'spending-decrease',
        type: 'achievement',
        title: 'Spending Reduced',
        message: `Your spending decreased by ${Math.abs(changePercent).toFixed(0)}% this week. Keep up the good work!`,
        priority: 'low',
        icon: 'target',
        confidence: 0.7,
      });
    } else if (changePercent > 25) {
      insights.push({
        id: 'spending-increase',
        type: 'warning',
        title: 'Spending Spike',
        message: `Your spending increased by ${changePercent.toFixed(0)}% this week. Review recent purchases.`,
        action: 'View Transactions',
        priority: 'medium',
        icon: 'alert',
        confidence: 0.8,
      });
    }
  }

  return insights;
}

/**
 * SMART RECOMMENDATIONS
 * Generates personalized recommendations based on spending data
 */
function generateRecommendations(transactions: Transaction[], budget: number): AIInsight[] {
  const insights: AIInsight[] = [];
  
  // Subscription detection
  const potentialSubscriptions = detectSubscriptions(transactions);
  if (potentialSubscriptions.length > 0) {
    const totalSubscriptions = potentialSubscriptions.reduce((sum, sub) => sum + sub.amount, 0);
    insights.push({
      id: 'subscription-review',
      type: 'recommendation',
      title: 'Review Subscriptions',
      message: `Detected ${potentialSubscriptions.length} potential subscriptions totaling RM${totalSubscriptions.toFixed(0)}/month. Review for unused services.`,
      action: 'View Details',
      priority: 'medium',
      icon: 'lightbulb',
      confidence: 0.6,
    });
  }

  // Emergency fund recommendation
  const monthlyExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
  if (monthlyExpenses > 0) {
    const emergencyFundTarget = monthlyExpenses * 3; // 3 months of expenses
    insights.push({
      id: 'emergency-fund',
      type: 'recommendation',
      title: 'Emergency Fund Goal',
      message: `Based on your spending, aim for RM${emergencyFundTarget.toFixed(0)} emergency fund (3 months of expenses).`,
      action: 'Set Goal',
      priority: 'low',
      icon: 'target',
      confidence: 0.9,
    });
  }

  return insights;
}

/**
 * DETECT SUBSCRIPTIONS
 * Identifies potential recurring subscriptions
 */
function detectSubscriptions(transactions: Transaction[]): Array<{amount: number, description: string}> {
  const subscriptionKeywords = ['netflix', 'spotify', 'subscription', 'monthly', 'recurring', 'premium'];
  
  return transactions
    .filter(t => t.type === 'expense')
    .filter(t => subscriptionKeywords.some(keyword => 
      t.description.toLowerCase().includes(keyword) || 
      t.category.toLowerCase().includes(keyword)
    ))
    .map(t => ({
      amount: Math.abs(t.amount),
      description: t.description
    }));
}

/**
 * SMART CATEGORIZATION
 * AI-powered automatic expense categorization
 */
function smartCategorizeExpense(description: string, amount: number): string {
  const desc = description.toLowerCase();
  
  // Grocery/Food patterns
  if (desc.includes('grocery') || desc.includes('supermarket') || 
      desc.includes('tesco') || desc.includes('aeon') || desc.includes('jaya grocer')) {
    return 'Groceries';
  }
  
  // Dining patterns
  if (desc.includes('restaurant') || desc.includes('cafe') || desc.includes('food') ||
      desc.includes('mcdonald') || desc.includes('kfc') || desc.includes('starbucks')) {
    return 'Dining';
  }
  
  // Transportation patterns
  if (desc.includes('grab') || desc.includes('uber') || desc.includes('taxi') ||
      desc.includes('petrol') || desc.includes('fuel') || desc.includes('parking')) {
    return 'Transportation';
  }
  
  // Entertainment patterns
  if (desc.includes('cinema') || desc.includes('movie') || desc.includes('netflix') ||
      desc.includes('spotify') || desc.includes('game')) {
    return 'Entertainment';
  }
  
  // Shopping patterns
  if (desc.includes('shopping') || desc.includes('mall') || desc.includes('online') ||
      desc.includes('lazada') || desc.includes('shopee') || amount > 200) {
    return 'Shopping';
  }
  
  // Healthcare patterns
  if (desc.includes('pharmacy') || desc.includes('clinic') || desc.includes('hospital') ||
      desc.includes('doctor') || desc.includes('medical')) {
    return 'Healthcare';
  }
  
  return 'Other';
}

/**
 * EXPORT AI SERVICE
 */
const AIService = {
  generateInsights,
  smartCategorizeExpense,
  analyzeSpending: (transactions: Transaction[], monthlyBudget: number) => 
    generateInsights({ transactions, budget: monthlyBudget, categories: [], timeframe: 'current_month' })
};

export default AIService;

 
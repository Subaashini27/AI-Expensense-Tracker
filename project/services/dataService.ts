import { Budget, Transaction, Category, UserSettings } from '@/types';

// Minimal data service to satisfy component usage. In a full app this would
// integrate with storage or a backend.
async function getBudget(): Promise<Budget> {
  // Return a sensible default budget
  return {
    monthly: 2000,
    weekly: 500,
    categories: {},
  };
}

async function getCurrentMonthTransactions(): Promise<Transaction[]> {
  // Return an empty list by default; callers should handle empty states.
  return [];
}

async function getTransactions(): Promise<Transaction[]> {
  return [];
}

async function getRecentTransactions(): Promise<Transaction[]> {
  // Return sample transactions for demo purposes
  const now = new Date();
  return [
    {
      id: '1',
      description: 'Starbucks Coffee',
      amount: -25.50,
      category: 'Food & Dining',
      date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'expense'
    },
    {
      id: '2', 
      description: 'Grab Transportation',
      amount: -18.00,
      category: 'Transportation',
      date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'expense'
    },
    {
      id: '3',
      description: 'AEON Grocery Shopping',
      amount: -156.75,
      category: 'Groceries',
      date: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'expense'
    },
    {
      id: '4',
      description: 'Netflix Subscription',
      amount: -17.00,
      category: 'Entertainment',
      date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'expense'
    },
    {
      id: '5',
      description: 'Salary',
      amount: 3500.00,
      category: 'Income',
      date: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'income'
    }
  ];
}

async function getMonthlyTrends(months: number): Promise<Array<{ month: string; amount: number }>> {
  const now = new Date();
  const trends: Array<{ month: string; amount: number }> = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    trends.push({ month, amount: 0 });
  }
  return trends;
}

async function getSpendingByCategory(_period: 'week' | 'month' | 'year'): Promise<Record<string, number>> {
  return {};
}

async function getCategories(): Promise<Category[]> {
  return [
    { id: '1', name: 'Groceries', icon: '🛒', color: '#f97316' },
    { id: '2', name: 'Food & Dining', icon: '🍽️', color: '#10b981' },
    { id: '3', name: 'Transportation', icon: '🚗', color: '#3b82f6' },
  ];
}

let settingsStore: UserSettings = {
  currency: 'RM',
  language: 'en',
  notifications: true,
  theme: 'light',
  autoBackup: false,
  name: '',
};

async function getSettings(): Promise<UserSettings> {
  return settingsStore;
}

async function updateSettings(partial: Partial<UserSettings>): Promise<void> {
  settingsStore = { ...settingsStore, ...partial };
}

const DataService = {
  getBudget,
  getCurrentMonthTransactions,
  getTransactions,
  getRecentTransactions,
  getMonthlyTrends,
  getSpendingByCategory,
  getCategories,
  getSettings,
  updateSettings,
};

export default DataService;

 
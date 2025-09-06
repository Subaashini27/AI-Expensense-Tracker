export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  type: 'expense' | 'income';
  merchant?: string;
  receiptImage?: string;
  tags?: string[];
  notes?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  budget?: number;
}

export interface Budget {
  monthly: number;
  weekly: number;
  categories: Record<string, number>;
}

export interface UserSettings {
  currency: string; // e.g., 'RM'
  language: string;
  notifications: boolean;
  theme: 'light' | 'dark';
  autoBackup: boolean;
  name?: string;
}

export interface AIInsight {
  id: string;
  type: 'savings' | 'trend' | 'achievement' | 'warning' | 'tip';
  title: string;
  description: string;
  amount?: number;
  confidence: number;
  category?: string;
  priority: 'high' | 'medium' | 'low';
}

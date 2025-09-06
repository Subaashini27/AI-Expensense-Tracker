import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  type: 'manual' | 'receipt';
  receiptImage?: string;
}

interface ExpenseSummary {
  totalSpent: number;
  totalIncome: number;
  netAmount: number;
  period: string;
  transactions: Transaction[];
  categoryBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
    color: string;
  }>;
  monthlyTrend: Array<{
    month: string;
    amount: number;
  }>;
}

export class PDFService {
  async generateExpenseReport(summary: ExpenseSummary): Promise<string> {
    const htmlContent = this.createHTMLReport(summary);
    
    try {
      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        base64: false,
      });
      
      return uri;
    } catch (error) {
      console.error('PDF Generation Error:', error);
      throw new Error('Failed to generate PDF report');
    }
  }

  async sharePDF(pdfUri: string, filename: string = 'expense-report.pdf'): Promise<void> {
    try {
      await Sharing.shareAsync(pdfUri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Expense Report',
        UTI: 'com.adobe.pdf',
      });
    } catch (error) {
      console.error('Sharing Error:', error);
      throw new Error('Failed to share PDF');
    }
  }

  private createHTMLReport(summary: ExpenseSummary): string {
    const categoryChartData = summary.categoryBreakdown
      .map(cat => `{ label: '${cat.category}', value: ${cat.amount}, color: '${cat.color}' }`)
      .join(',');

    const monthlyChartData = summary.monthlyTrend
      .map(item => `{ month: '${item.month}', amount: ${item.amount} }`)
      .join(',');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Expense Report</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f8fafc;
            color: #1e293b;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding: 20px;
            background: linear-gradient(135deg, #14B8A6 0%, #0D9488 100%);
            color: white;
            border-radius: 12px;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 700;
          }
          .header p {
            margin: 10px 0 0 0;
            opacity: 0.9;
            font-size: 16px;
          }
          .summary-cards {
            display: flex;
            gap: 20px;
            margin-bottom: 30px;
            flex-wrap: wrap;
          }
          .summary-card {
            flex: 1;
            min-width: 200px;
            background: white;
            padding: 20px;
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            text-align: center;
          }
          .summary-card h3 {
            margin: 0 0 10px 0;
            color: #64748b;
            font-size: 14px;
            font-weight: 500;
          }
          .summary-card .amount {
            font-size: 24px;
            font-weight: 700;
            color: #1e293b;
          }
          .summary-card .positive { color: #10b981; }
          .summary-card .negative { color: #ef4444; }
          .section {
            background: white;
            margin-bottom: 20px;
            padding: 20px;
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .section h2 {
            margin: 0 0 20px 0;
            color: #1e293b;
            font-size: 20px;
            font-weight: 600;
          }
          .category-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 0;
            border-bottom: 1px solid #e2e8f0;
          }
          .category-item:last-child {
            border-bottom: none;
          }
          .category-left {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          .category-color {
            width: 12px;
            height: 12px;
            border-radius: 50%;
          }
          .category-name {
            font-weight: 500;
            color: #374151;
          }
          .category-amount {
            font-weight: 600;
            color: #1e293b;
          }
          .category-percentage {
            font-size: 12px;
            color: #64748b;
            margin-left: 8px;
          }
          .transaction-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 0;
            border-bottom: 1px solid #e2e8f0;
          }
          .transaction-item:last-child {
            border-bottom: none;
          }
          .transaction-left {
            flex: 1;
          }
          .transaction-description {
            font-weight: 500;
            color: #374151;
            margin-bottom: 4px;
          }
          .transaction-category {
            font-size: 12px;
            color: #64748b;
          }
          .transaction-amount {
            font-weight: 600;
            color: #ef4444;
          }
          .transaction-date {
            font-size: 12px;
            color: #64748b;
            margin-top: 4px;
          }
          .chart-container {
            margin: 20px 0;
            padding: 20px;
            background: #f8fafc;
            border-radius: 8px;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding: 20px;
            color: #64748b;
            font-size: 12px;
          }
          .logo {
            font-size: 24px;
            font-weight: 700;
            color: #14B8A6;
            margin-bottom: 10px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">💰 SmartSpend AI</div>
          <h1>Expense Report</h1>
          <p>${summary.period}</p>
        </div>

        <div class="summary-cards">
          <div class="summary-card">
            <h3>Total Spent</h3>
            <div class="amount negative">RM${summary.totalSpent.toFixed(2)}</div>
          </div>
          <div class="summary-card">
            <h3>Total Income</h3>
            <div class="amount positive">RM${summary.totalIncome.toFixed(2)}</div>
          </div>
          <div class="summary-card">
            <h3>Net Amount</h3>
            <div class="amount ${summary.netAmount >= 0 ? 'positive' : 'negative'}">
              RM${summary.netAmount.toFixed(2)}
            </div>
          </div>
        </div>

        <div class="section">
          <h2>📊 Category Breakdown</h2>
          ${summary.categoryBreakdown.map(cat => `
            <div class="category-item">
              <div class="category-left">
                <div class="category-color" style="background-color: ${cat.color}"></div>
                <span class="category-name">${cat.category}</span>
              </div>
              <div>
                <span class="category-amount">RM${cat.amount.toFixed(2)}</span>
                <span class="category-percentage">(${cat.percentage.toFixed(1)}%)</span>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="section">
          <h2>📈 Monthly Trend</h2>
          <div class="chart-container">
            ${summary.monthlyTrend.map(item => `
              <div style="margin-bottom: 10px;">
                <strong>${item.month}:</strong> RM${item.amount.toFixed(2)}
              </div>
            `).join('')}
          </div>
        </div>

        <div class="section">
          <h2>📝 Recent Transactions</h2>
          ${summary.transactions.slice(0, 10).map(transaction => `
            <div class="transaction-item">
              <div class="transaction-left">
                <div class="transaction-description">${transaction.description}</div>
                <div class="transaction-category">${transaction.category}</div>
                <div class="transaction-date">${transaction.date}</div>
              </div>
              <div class="transaction-amount">-RM${transaction.amount.toFixed(2)}</div>
            </div>
          `).join('')}
        </div>

        <div class="footer">
          <p>Generated by SmartSpend AI Expense Tracker</p>
          <p>Report generated on ${new Date().toLocaleDateString()}</p>
        </div>
      </body>
      </html>
    `;
  }
}
















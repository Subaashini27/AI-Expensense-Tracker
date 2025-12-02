import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:syncfusion_flutter_charts/charts.dart';

import '../../providers/transaction_provider.dart';
import '../../models/transaction.dart';

class CategoryPieChart extends StatelessWidget {
  const CategoryPieChart({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<TransactionProvider>(
      builder: (context, transactionProvider, child) {
        final transactions = transactionProvider.filteredTransactions; // Use filtered list
        final categoryData = _getCategorySpending(transactions);
        final totalExpenses = transactions.fold<double>(0.0, (sum, item) => item.type == TransactionType.expense ? sum + item.amount : sum);

        if (categoryData.isEmpty) {
          return const SizedBox.shrink(); // Don't show the chart if there's no data
        }

        return Card(
          elevation: 4,
          margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: SfCircularChart(
              title: ChartTitle(text: 'Spending by Category'),
              legend: const Legend(isVisible: true, overflowMode: LegendItemOverflowMode.wrap),
              tooltipBehavior: TooltipBehavior(enable: true, format: 'point.x: \${point.y}'),
              series: <CircularSeries<PieData, String>>[
                PieSeries<PieData, String>(
                  dataSource: categoryData,
                  xValueMapper: (PieData data, _) => data.category,
                  yValueMapper: (PieData data, _) => data.amount,
                  dataLabelMapper: (PieData data, _) =>
                      '${(data.amount / totalExpenses * 100).toStringAsFixed(0)}%',
                  dataLabelSettings: const DataLabelSettings(
                    isVisible: true,
                    labelPosition: ChartDataLabelPosition.outside,
                    connectorLineSettings: ConnectorLineSettings(
                      type: ConnectorType.curve,
                      length: '10%',
                    ),
                  ),
                  explode: true,
                  explodeIndex: 0, // Explode the first slice
                )
              ],
            ),
          ),
        );
      },
    );
  }

  List<PieData> _getCategorySpending(List<Transaction> transactions) {
    final Map<String, double> categorySpending = {};

    for (var transaction in transactions) {
      if (transaction.type == TransactionType.expense) {
        final categoryName = transaction.category;
        categorySpending[categoryName] = (categorySpending[categoryName] ?? 0) + transaction.amount;
      }
    }

    return categorySpending.entries
        .map((entry) => PieData(entry.key, entry.value))
        .toList()
      ..sort((a, b) => b.amount.compareTo(a.amount)); // Sort for largest slice first
  }
}

class PieData {
  PieData(this.category, this.amount);
  final String category;
  final double amount;
}

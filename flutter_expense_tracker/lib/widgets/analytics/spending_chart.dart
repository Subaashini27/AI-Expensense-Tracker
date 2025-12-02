import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:syncfusion_flutter_charts/charts.dart';
import 'package:intl/intl.dart';

import '../../providers/transaction_provider.dart';
import '../../models/transaction.dart';

class SpendingChart extends StatelessWidget {
  const SpendingChart({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<TransactionProvider>(
      builder: (context, transactionProvider, child) {
        final transactions = transactionProvider.filteredTransactions; // Use filtered list
        final chartData = _getChartData(transactions, transactionProvider.selectedFilter);
        final title = _getChartTitle(transactionProvider.selectedFilter);

        return Card(
          elevation: 4,
          margin: const EdgeInsets.all(16),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: SfCartesianChart(
              primaryXAxis: const CategoryAxis(),
              primaryYAxis: NumericAxis(
                numberFormat: NumberFormat.simpleCurrency(decimalDigits: 0),
              ),
              title: ChartTitle(text: title),
              legend: const Legend(isVisible: false),
              tooltipBehavior: TooltipBehavior(enable: true),
              series: <CartesianSeries<ChartData, String>>[
                ColumnSeries<ChartData, String>(
                  dataSource: chartData,
                  xValueMapper: (ChartData data, _) => data.x,
                  yValueMapper: (ChartData data, _) => data.y,
                  name: 'Spending',
                  color: Theme.of(context).primaryColor,
                  borderRadius: const BorderRadius.all(Radius.circular(10)),
                )
              ],
            ),
          ),
        );
      },
    );
  }

  String _getChartTitle(DateFilterType filter) {
    switch (filter) {
      case DateFilterType.daily:
        return 'Today\'s Spending';
      case DateFilterType.weekly:
        return 'This Week\'s Spending';
      case DateFilterType.monthly:
        return 'This Month\'s Spending';
      case DateFilterType.all:
        return 'Overall Spending Trend';
    }
  }

  List<ChartData> _getChartData(List<Transaction> transactions, DateFilterType filter) {
    switch (filter) {
      case DateFilterType.daily:
        // For daily, you might want to show spending by hour or just a total.
        // Let's keep it simple and show a single bar for today.
        final total = transactions.fold<double>(0.0, (sum, item) => sum + item.amount);
        return [ChartData('Today', total)];
      case DateFilterType.weekly:
        return _getWeeklySpending(transactions);
      case DateFilterType.monthly:
        return _getMonthlySpendingByWeek(transactions);
      case DateFilterType.all:
        return _getOverallSpendingByMonth(transactions);
    }
  }

  List<ChartData> _getWeeklySpending(List<Transaction> transactions) {
    final Map<String, double> weeklySpending = {
      'Mon': 0, 'Tue': 0, 'Wed': 0, 'Thu': 0, 'Fri': 0, 'Sat': 0, 'Sun': 0,
    };

    for (var transaction in transactions) {
      if (transaction.type == TransactionType.expense) {
        final day = DateFormat('E').format(transaction.date);
        if (weeklySpending.containsKey(day)) {
          weeklySpending[day] = weeklySpending[day]! + transaction.amount;
        }
      }
    }
    return weeklySpending.entries.map((e) => ChartData(e.key, e.value)).toList();
  }

  List<ChartData> _getMonthlySpendingByWeek(List<Transaction> transactions) {
    final Map<String, double> weeklySpending = {
      'Week 1': 0, 'Week 2': 0, 'Week 3': 0, 'Week 4': 0, 'Week 5': 0,
    };

    for (var transaction in transactions) {
      if (transaction.type == TransactionType.expense) {
        final weekOfMonth = ((transaction.date.day - 1) / 7).ceil();
        final key = 'Week $weekOfMonth';
        if (weeklySpending.containsKey(key)) {
          weeklySpending[key] = weeklySpending[key]! + transaction.amount;
        }
      }
    }
    return weeklySpending.entries.where((e) => e.value > 0).map((e) => ChartData(e.key, e.value)).toList();
  }

  List<ChartData> _getOverallSpendingByMonth(List<Transaction> transactions) {
    final Map<String, double> monthlySpending = {};
    for (var transaction in transactions) {
      if (transaction.type == TransactionType.expense) {
        final month = DateFormat('MMM yyyy').format(transaction.date);
        monthlySpending[month] = (monthlySpending[month] ?? 0) + transaction.amount;
      }
    }
    return monthlySpending.entries.map((e) => ChartData(e.key, e.value)).toList();
  }
}

class ChartData {
  ChartData(this.x, this.y);
  final String x;
  final double y;
}

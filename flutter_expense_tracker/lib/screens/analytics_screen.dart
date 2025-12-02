import 'package:flutter/material.dart';
import '../widgets/analytics/category_pie_chart.dart';
import '../widgets/analytics/spending_chart.dart';
import '../widgets/date_filter_selector.dart'; // Import the new widget

class AnalyticsScreen extends StatelessWidget {
  const AnalyticsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Spending Analytics'),
        elevation: 0,
        backgroundColor: Colors.transparent,
      ),
      body: ListView(
        padding: const EdgeInsets.symmetric(horizontal: 16.0),
        children: const [
          SizedBox(height: 16),
          DateFilterSelector(), // Add the filter selector
          SizedBox(height: 16),
          SpendingChart(),
          SizedBox(height: 16),
          CategoryPieChart(),
          SizedBox(height: 80), // Add space at the bottom for FAB
        ],
      ),
    );
  }
}

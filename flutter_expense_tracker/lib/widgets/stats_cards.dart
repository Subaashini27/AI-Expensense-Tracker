import 'package:flutter/material.dart';
import 'common/glass_card.dart'; // Import the new GlassCard
import '../utils/theme.dart';

class StatsCards extends StatelessWidget {
  final double todaySpending;
  final double weeklySpending;
  final double monthlySpending;
  final String currency;

  const StatsCards({
    super.key,
    required this.todaySpending,
    required this.weeklySpending,
    required this.monthlySpending,
    required this.currency,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: _StatCard(
            title: 'Today',
            amount: todaySpending,
            currency: currency,
            icon: Icons.today,
            color: AppTheme.success,
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _StatCard(
            title: 'This Week',
            amount: weeklySpending,
            currency: currency,
            icon: Icons.date_range,
            color: AppTheme.warning,
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _StatCard(
            title: 'This Month',
            amount: monthlySpending,
            currency: currency,
            icon: Icons.calendar_month,
            color: AppTheme.info,
          ),
        ),
      ],
    );
  }
}

class _StatCard extends StatelessWidget {
  final String title;
  final double amount;
  final String currency;
  final IconData icon;
  final Color color;

  const _StatCard({
    required this.title,
    required this.amount,
    required this.currency,
    required this.icon,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    return GlassCard(
      color: color,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: color.withOpacity(0.2),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Icon(icon, color: Colors.white, size: 20),
          ),
          const SizedBox(height: 12),
          Text(
            title,
            style: AppTheme.bodySmall.copyWith(color: colorScheme.onSurface.withOpacity(0.7)),
          ),
          const SizedBox(height: 4),
          Text(
            '$currency ${amount.toStringAsFixed(0)}',
            style: AppTheme.headingSmall.copyWith(
              color: colorScheme.onSurface,
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }
}

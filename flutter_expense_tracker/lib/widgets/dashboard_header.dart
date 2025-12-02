import 'package:flutter/material.dart';
import 'common/gradient_card.dart'; // Import the new GradientCard
import '../utils/theme.dart';

class DashboardHeader extends StatelessWidget {
  final double totalBalance;
  final double monthlySpending;
  final String currency;

  const DashboardHeader({
    super.key,
    required this.totalBalance,
    required this.monthlySpending,
    required this.currency,
  });

  @override
  Widget build(BuildContext context) {
    return GradientCard(
      gradient: LinearGradient(
        colors: [
          Theme.of(context).colorScheme.primary,
          Theme.of(context).colorScheme.primary.withOpacity(0.7),
          Theme.of(context).colorScheme.secondary.withOpacity(0.8),
        ],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Total Balance',
            style: AppTheme.bodyMedium.copyWith(
              color: Colors.white.withOpacity(0.8),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            '$currency ${totalBalance.toStringAsFixed(2)}',
            style: AppTheme.headingLarge.copyWith(
              color: Colors.white,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.2,
            ),
          ),
          const SizedBox(height: 24),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Monthly Spending',
                style: AppTheme.bodySmall.copyWith(
                  color: Colors.white.withOpacity(0.7),
                ),
              ),
              Text(
                '$currency ${monthlySpending.toStringAsFixed(2)}',
                style: AppTheme.bodyMedium.copyWith(
                  color: Colors.white,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

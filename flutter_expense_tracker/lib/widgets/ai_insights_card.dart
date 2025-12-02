import 'package:flutter/material.dart';
import '../models/transaction.dart';
import '../utils/theme.dart';
import 'common/glass_card.dart'; // Import the new GlassCard

class AIInsightsCard extends StatelessWidget {
  final List<AIInsight> insights;

  const AIInsightsCard({
    super.key,
    required this.insights,
  });

  @override
  Widget build(BuildContext context) {
    if (insights.isEmpty) {
      return _buildEmptyState();
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Icon(
              Icons.lightbulb,
              color: AppTheme.warning,
              size: 20,
            ),
            const SizedBox(width: 8),
            Text(
              'AI Insights',
              style: AppTheme.headingSmall.copyWith(
                color: Theme.of(context).textTheme.titleLarge?.color,
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        SizedBox(
          height: 140,
          child: ListView.builder(
            scrollDirection: Axis.horizontal,
            itemCount: insights.length,
            itemBuilder: (context, index) {
              return _InsightCard(insight: insights[index]);
            },
          ),
        ),
      ],
    );
  }

  Widget _buildEmptyState() {
    return GlassCard(
      color: AppTheme.warning,
      padding: const EdgeInsets.all(24),
      child: Column(
        children: [
          Icon(
            Icons.lightbulb_outline,
            size: 32,
            color: Colors.white.withOpacity(0.8),
          ),
          const SizedBox(height: 12),
          Text(
            'AI Insights',
            style: AppTheme.bodyMedium.copyWith(
              fontWeight: FontWeight.w600,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Add more transactions to get personalized insights and spending recommendations',
            textAlign: TextAlign.center,
            style: AppTheme.bodySmall.copyWith(
              color: Colors.white.withOpacity(0.7),
            ),
          ),
        ],
      ),
    );
  }
}

class _InsightCard extends StatelessWidget {
  final AIInsight insight;

  const _InsightCard({required this.insight});

  @override
  Widget build(BuildContext context) {
    final color = _getInsightColor(insight.type);
    final icon = _getInsightIcon(insight.type);

    return SizedBox(
      width: 280,
      child: GlassCard(
        margin: const EdgeInsets.only(right: 16),
        color: color,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Icon(
                    icon,
                    color: Colors.white,
                    size: 16,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    insight.title,
                    style: AppTheme.bodyMedium.copyWith(
                      fontWeight: FontWeight.w600,
                      color: Colors.white,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Expanded(
              child: Text(
                insight.description,
                style: AppTheme.bodySmall.copyWith(
                  color: Colors.white.withOpacity(0.8),
                ),
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
              ),
            ),
            if (insight.amount != null) ...[
              const SizedBox(height: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  'RM ${insight.amount!.toStringAsFixed(2)}',
                  style: AppTheme.bodySmall.copyWith(
                    color: Colors.white,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Color _getInsightColor(InsightType type) {
    switch (type) {
      case InsightType.savings:
        return AppTheme.success;
      case InsightType.trend:
        return AppTheme.info;
      case InsightType.achievement:
        return AppTheme.success;
      case InsightType.warning:
        return AppTheme.error;
      case InsightType.tip:
        return AppTheme.warning;
    }
  }

  IconData _getInsightIcon(InsightType type) {
    switch (type) {
      case InsightType.savings:
        return Icons.savings;
      case InsightType.trend:
        return Icons.trending_up;
      case InsightType.achievement:
        return Icons.emoji_events;
      case InsightType.warning:
        return Icons.warning;
      case InsightType.tip:
        return Icons.lightbulb;
    }
  }
}

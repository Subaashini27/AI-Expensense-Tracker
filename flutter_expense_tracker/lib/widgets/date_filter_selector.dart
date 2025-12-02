import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/transaction_provider.dart';
import '../utils/theme.dart';

class DateFilterSelector extends StatelessWidget {
  const DateFilterSelector({super.key});

  @override
  Widget build(BuildContext context) {
    final transactionProvider = Provider.of<TransactionProvider>(context);
    final selectedFilter = transactionProvider.selectedFilter;

    return SegmentedButton<DateFilterType>(
      segments: const <ButtonSegment<DateFilterType>>[
        ButtonSegment<DateFilterType>(
          value: DateFilterType.daily,
          label: Text('Daily'),
          icon: Icon(Icons.today),
        ),
        ButtonSegment<DateFilterType>(
          value: DateFilterType.weekly,
          label: Text('Weekly'),
          icon: Icon(Icons.calendar_view_week),
        ),
        ButtonSegment<DateFilterType>(
          value: DateFilterType.monthly,
          label: Text('Monthly'),
          icon: Icon(Icons.calendar_month),
        ),
        ButtonSegment<DateFilterType>(
          value: DateFilterType.all,
          label: Text('All'),
          icon: Icon(Icons.all_inclusive),
        ),
      ],
      selected: <DateFilterType>{selectedFilter},
      onSelectionChanged: (Set<DateFilterType> newSelection) {
        transactionProvider.setFilter(newSelection.first);
      },
      style: SegmentedButton.styleFrom(
        backgroundColor: Theme.of(context).colorScheme.surface,
        foregroundColor: Theme.of(context).colorScheme.onSurface.withOpacity(0.6),
        selectedForegroundColor: Theme.of(context).colorScheme.onPrimary,
        selectedBackgroundColor: Theme.of(context).colorScheme.primary,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }
}

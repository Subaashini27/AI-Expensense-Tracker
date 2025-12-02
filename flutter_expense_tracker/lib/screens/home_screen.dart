import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/transaction.dart' as models;
import '../providers/transaction_provider.dart';
import '../providers/settings_provider.dart';
import '../widgets/dashboard_header.dart';
import '../widgets/stats_cards.dart';
import '../widgets/recent_transactions.dart';
import '../widgets/ai_insights_card.dart';
import '../widgets/quick_actions.dart';
import '../widgets/date_filter_selector.dart';
import '../widgets/common/background_pattern.dart'; // Import background
import '../utils/theme.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  @override
  void initState() {
    super.initState();
    // Defer initialization to after the first frame
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _initializeData();
    });
  }

  Future<void> _initializeData() async {
    if (!mounted) return;
    
    final transactionProvider = Provider.of<TransactionProvider>(context, listen: false);
    final settingsProvider = Provider.of<SettingsProvider>(context, listen: false);
    
    await Future.wait([
      transactionProvider.initialize(),
      settingsProvider.initialize(),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack( // Use Stack to layer background and content
        children: [
          const BackgroundPattern(), // Add the background pattern
          RefreshIndicator(
            onRefresh: () => _handleRefresh(),
            child: Consumer<TransactionProvider>(
              builder: (context, transactionProvider, child) {
                if (transactionProvider.isLoading) {
                  return const Center(child: CircularProgressIndicator());
                }

                if (transactionProvider.error != null) {
                  return _buildErrorState(transactionProvider.error!);
                }

                return _buildContent(transactionProvider);
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildContent(TransactionProvider transactionProvider) {
    final filteredTransactions = transactionProvider.filteredTransactions;

    return CustomScrollView(
      slivers: [
        // App Bar
        SliverAppBar(
          expandedHeight: 0,
          floating: true,
          backgroundColor: Colors.transparent,
          elevation: 0,
          title: Consumer<SettingsProvider>(
            builder: (context, settingsProvider, child) {
              final name = settingsProvider.settings.name ?? 'User';
              return Text(
                'Hello, $name!',
                style: AppTheme.headingMedium.copyWith(
                  color: Theme.of(context).textTheme.titleLarge?.color,
                ),
              );
            },
          ),
          actions: [
            IconButton(
              icon: const Icon(Icons.notifications_outlined),
              onPressed: () => _showNotifications(),
            ),
          ],
        ),

        // Main Content
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Date Filter
                const DateFilterSelector(),
                const SizedBox(height: 24),

                // Dashboard Header with Balance
                DashboardHeader(
                  totalBalance: _calculateBalance(transactionProvider),
                  monthlySpending: _calculateMonthlySpending(transactionProvider),
                  currency: context.read<SettingsProvider>().settings.currency,
                ),
                
                const SizedBox(height: 24),
                
                // Stats Cards
                StatsCards(
                  todaySpending: transactionProvider.calculateTotal(
                    transactionProvider.todayTransactions,
                    type: models.TransactionType.expense,
                  ),
                  weeklySpending: transactionProvider.calculateTotal(
                    transactionProvider.thisWeekTransactions,
                    type: models.TransactionType.expense,
                  ),
                  monthlySpending: transactionProvider.calculateTotal(
                    transactionProvider.thisMonthTransactions,
                    type: models.TransactionType.expense,
                  ),
                  currency: context.read<SettingsProvider>().settings.currency,
                ),
                
                const SizedBox(height: 24),
                
                // Quick Actions
                const QuickActions(),
                
                const SizedBox(height: 24),
                
                // AI Insights
                AIInsightsCard(
                  insights: transactionProvider.getAIInsights(),
                ),
                
                const SizedBox(height: 24),
                
                // Recent Transactions
                RecentTransactions(
                  transactions: filteredTransactions, // Use filtered list
                  currency: context.read<SettingsProvider>().settings.currency,
                ),
                
                const SizedBox(height: 80), // Bottom padding for navigation
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildErrorState(String error) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.error_outline,
              size: 64,
              color: Colors.grey[400],
            ),
            const SizedBox(height: 16),
            Text(
              'Something went wrong',
              style: AppTheme.headingMedium.copyWith(
                color: Colors.grey[600],
              ),
            ),
            const SizedBox(height: 8),
            Text(
              error,
              textAlign: TextAlign.center,
              style: AppTheme.bodyMedium.copyWith(
                color: Colors.grey[500],
              ),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () => _handleRefresh(),
              child: const Text('Try Again'),
            ),
          ],
        ),
      ),
    );
  }

  double _calculateBalance(TransactionProvider provider) {
    final income = provider.calculateTotal(
      provider.transactions,
      type: models.TransactionType.income,
    );
    final expenses = provider.calculateTotal(
      provider.transactions,
      type: models.TransactionType.expense,
    );
    return income - expenses;
  }

  double _calculateMonthlySpending(TransactionProvider provider) {
    return provider.calculateTotal(
      provider.thisMonthTransactions,
      type: models.TransactionType.expense,
    );
  }

  Future<void> _handleRefresh() async {
    final transactionProvider = Provider.of<TransactionProvider>(context, listen: false);
    await transactionProvider.refresh();
  }

  void _showNotifications() {
    // TODO: Implement notifications
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Notifications feature coming soon!'),
      ),
    );
  }
}

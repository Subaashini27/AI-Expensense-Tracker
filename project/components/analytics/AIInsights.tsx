import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Lightbulb, TrendingDown, Target, Zap } from 'lucide-react-native';

interface AIInsightsProps {
  insights: Array<{
    id: string;
    type: 'savings' | 'trend' | 'goal' | 'tip';
    title: string;
    description: string;
    amount?: number;
    icon: 'lightbulb' | 'trending-down' | 'target' | 'zap';
  }>;
}

export default function AIInsights({ insights }: AIInsightsProps) {
  const getIcon = (iconType: string) => {
    switch (iconType) {
      case 'lightbulb':
        return <Lightbulb size={20} color="#f59e0b" />;
      case 'trending-down':
        return <TrendingDown size={20} color="#10b981" />;
      case 'target':
        return <Target size={20} color="#3b82f6" />;
      case 'zap':
        return <Zap size={20} color="#8b5cf6" />;
      default:
        return <Lightbulb size={20} color="#f59e0b" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'savings':
        return '#10b981';
      case 'trend':
        return '#3b82f6';
      case 'goal':
        return '#8b5cf6';
      case 'tip':
        return '#f59e0b';
      default:
        return '#64748b';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>AI Insights</Text>
        <View style={styles.aiBadge}>
          <Text style={styles.aiText}>AI</Text>
        </View>
      </View>

      <View style={styles.insightsContainer}>
        {insights.map((insight, index) => (
          <View key={insight.id} style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <View style={styles.iconContainer}>
                {getIcon(insight.icon)}
              </View>
              <View style={styles.insightContent}>
                <Text style={styles.insightTitle}>{insight.title}</Text>
                <Text style={styles.insightDescription}>{insight.description}</Text>
                {insight.amount && (
                  <View style={styles.amountContainer}>
                    <Text style={[
                      styles.amountText,
                      { color: getTypeColor(insight.type) }
                    ]}>
                      RM{insight.amount}
                    </Text>
                    <Text style={styles.amountLabel}>potential savings</Text>
                  </View>
                )}
              </View>
            </View>
            
            <View style={[
              styles.typeIndicator,
              { backgroundColor: getTypeColor(insight.type) }
            ]} />
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          💡 Tips are personalized based on your spending patterns
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
  },
  aiBadge: {
    backgroundColor: '#14B8A6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  aiText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
  },
  insightsContainer: {
    gap: 16,
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    position: 'relative',
  },
  insightHeader: {
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  insightDescription: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 16,
    marginBottom: 8,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  amountText: {
    fontSize: 16,
    fontWeight: '700',
  },
  amountLabel: {
    fontSize: 10,
    color: '#64748b',
  },
  typeIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  footer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  footerText: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
    fontStyle: 'italic',
  },
}); 
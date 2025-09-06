import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { theme } from '@/styles/theme';
import Svg, { Path, Circle, Line, Text as SvgText } from 'react-native-svg';
import { TrendingUp, TrendingDown } from 'lucide-react-native';

interface MonthlyTrendChartProps {
  data: Array<{ month: string; amount: number }>;
}

export default function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  const width = Dimensions.get('window').width - 80; // Account for padding
  const height = 200;
  const padding = 40;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const hasData = data && data.length > 0 && data.some(d => d.amount > 0);
  const maxAmount = Math.max(...data.map(d => d.amount));
  const minAmount = Math.min(...data.map(d => d.amount));

  const getX = (index: number) => {
    return padding + (index / (data.length - 1)) * chartWidth;
  };

  const getY = (amount: number) => {
    const normalizedAmount = (amount - minAmount) / (maxAmount - minAmount);
    return padding + (1 - normalizedAmount) * chartHeight;
  };

  const pathData = data.map((item, index) => {
    const x = getX(index);
    const y = getY(item.amount);
    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  const trend = data[data.length - 1].amount - data[0].amount;
  const trendPercentage = ((trend / data[0].amount) * 100).toFixed(1);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>6-Month Spending Trend</Text>
        <View style={styles.trendContainer}>
          {trend >= 0 ? (
            <TrendingUp size={16} color={theme.colors.danger} />
          ) : (
            <TrendingDown size={16} color={theme.colors.success} />
          )}
          <Text style={[
            styles.trendText,
            { color: trend >= 0 ? theme.colors.danger : theme.colors.success }
          ]}>
            {trend >= 0 ? '+' : ''}{trendPercentage}%
          </Text>
        </View>
      </View>

      <View style={styles.chartContainer}>
        {!hasData ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No data yet</Text>
            <Text style={styles.emptySubtitle}>Add transactions to see your monthly trend</Text>
          </View>
        ) : (
        <Svg width={width} height={height}>
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
            <Line
              key={index}
              x1={padding}
              y1={padding + ratio * chartHeight}
              x2={width - padding}
              y2={padding + ratio * chartHeight}
              stroke={theme.colors.border}
              strokeWidth="1"
            />
          ))}

          {/* Chart line */}
          <Path
            d={pathData}
            stroke={theme.colors.primary}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {data.map((item, index) => {
            const x = getX(index);
            const y = getY(item.amount);
            return (
              <Circle
                key={index}
                cx={x}
                cy={y}
                r="4"
                fill="#14B8A6"
              />
            );
          })}

          {/* Month labels */}
          {data.map((item, index) => {
            const x = getX(index);
            return (
              <SvgText
                key={index}
                x={x}
                y={height - 10}
                fontSize="12"
                fill={theme.colors.textSecondary}
                textAnchor="middle"
              >
                {item.month}
              </SvgText>
            );
          })}
        </Svg>
        )}
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Average</Text>
          <Text style={styles.statValue}>
            {hasData ? `RM${(data.reduce((sum, item) => sum + item.amount, 0) / data.length).toFixed(0)}` : '—'}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Highest</Text>
          <Text style={styles.statValue}>{hasData ? `RM${maxAmount}` : '—'}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Lowest</Text>
          <Text style={styles.statValue}>{hasData ? `RM${minAmount}` : '—'}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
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
    color: theme.colors.textPrimary,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendText: {
    fontSize: 14,
    fontWeight: '600',
  },
  chartContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 4,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
}); 
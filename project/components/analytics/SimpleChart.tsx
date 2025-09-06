import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { theme } from '@/styles/theme';

const { width } = Dimensions.get('window');

interface ChartData {
  label: string;
  value: number;
  color?: string;
}

interface SimpleChartProps {
  data: ChartData[];
  type: 'bar' | 'line' | 'pie';
  title: string;
  height?: number;
}

/**
 * SIMPLE CHART COMPONENT
 * 
 * Creates basic charts without external dependencies:
 * 1. BAR CHART - Show spending by category
 * 2. LINE CHART - Show trends over time
 * 3. PIE CHART - Show percentage breakdown
 * 
 * Built with pure React Native components for demo purposes
 */
export default function SimpleChart({ data, type, title, height = 200 }: SimpleChartProps) {
  const chartWidth = width - 80; // Account for padding
  const maxValue = Math.max(...data.map(d => d.value));

  /**
   * RENDER BAR CHART
   */
  const renderBarChart = () => {
    const barWidth = (chartWidth - (data.length - 1) * 8) / data.length;
    
    return (
      <View style={styles.chartContainer}>
        <View style={[styles.barChart, { height }]}>
          {data.map((item, index) => {
            const barHeight = maxValue > 0 ? (item.value / maxValue) * (height - 40) : 0;
            return (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <Text style={styles.barValue}>RM{item.value.toFixed(0)}</Text>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: barHeight,
                        width: barWidth,
                        backgroundColor: item.color || theme.colors.primary,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel} numberOfLines={2}>
                  {item.label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  /**
   * RENDER LINE CHART
   */
  const renderLineChart = () => {
    const pointSpacing = chartWidth / (data.length - 1);
    
    return (
      <View style={styles.chartContainer}>
        <View style={[styles.lineChart, { height }]}>
          <View style={styles.lineBackground}>
            {/* Grid lines */}
            {[...Array(5)].map((_, i) => (
              <View
                key={i}
                style={[
                  styles.gridLine,
                  { top: (i * (height - 40)) / 4 + 20 }
                ]}
              />
            ))}
          </View>
          
          {/* Data points and line */}
          <View style={styles.lineWrapper}>
            {data.map((item, index) => {
              const pointHeight = maxValue > 0 ? 
                (height - 40) - (item.value / maxValue) * (height - 40) + 20 : height / 2;
              const pointX = index * pointSpacing;
              
              return (
                <View key={index}>
                  {/* Point */}
                  <View
                    style={[
                      styles.linePoint,
                      {
                        left: pointX - 4,
                        top: pointHeight - 4,
                        backgroundColor: item.color || theme.colors.primary,
                      },
                    ]}
                  />
                  
                  {/* Value label */}
                  <Text
                    style={[
                      styles.pointValue,
                      {
                        left: pointX - 20,
                        top: pointHeight - 25,
                      },
                    ]}
                  >
                    RM{item.value.toFixed(0)}
                  </Text>
                  
                  {/* Line to next point */}
                  {index < data.length - 1 && (
                    <View
                      style={[
                        styles.lineSegment,
                        {
                          left: pointX + 4,
                          top: pointHeight,
                          width: pointSpacing - 8,
                          backgroundColor: item.color || theme.colors.primary,
                        },
                      ]}
                    />
                  )}
                </View>
              );
            })}
          </View>
          
          {/* X-axis labels */}
          <View style={styles.xAxisLabels}>
            {data.map((item, index) => (
              <Text
                key={index}
                style={[
                  styles.xAxisLabel,
                  { left: index * pointSpacing - 20 }
                ]}
              >
                {item.label}
              </Text>
            ))}
          </View>
        </View>
      </View>
    );
  };

  /**
   * RENDER PIE CHART (Simple donut chart)
   */
  const renderPieChart = () => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const centerX = chartWidth / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 60;
    
    return (
      <View style={styles.chartContainer}>
        <View style={[styles.pieChart, { height }]}>
          {/* Pie slices (simplified as rectangles for demo) */}
          <View style={styles.pieWrapper}>
            {data.map((item, index) => {
              const percentage = total > 0 ? (item.value / total) * 100 : 0;
              return (
                <View key={index} style={styles.pieSlice}>
                  <View
                    style={[
                      styles.pieBar,
                      {
                        width: `${percentage}%`,
                        backgroundColor: item.color || `hsl(${index * 60}, 70%, 60%)`,
                      },
                    ]}
                  />
                  <View style={styles.pieSliceInfo}>
                    <Text style={styles.pieSliceLabel}>{item.label}</Text>
                    <Text style={styles.pieSliceValue}>
                      RM{item.value.toFixed(0)} ({percentage.toFixed(1)}%)
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {type === 'bar' && renderBarChart()}
      {type === 'line' && renderLineChart()}
      {type === 'pie' && renderPieChart()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  chartContainer: {
    alignItems: 'center',
  },
  
  // Bar Chart
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 2,
  },
  barWrapper: {
    alignItems: 'center',
    marginBottom: 8,
  },
  bar: {
    borderRadius: 4,
    minHeight: 4,
  },
  barValue: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  barLabel: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  
  // Line Chart
  lineChart: {
    width: '100%',
    position: 'relative',
  },
  lineBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  gridLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: theme.colors.borderLight,
    opacity: 0.5,
  },
  lineWrapper: {
    position: 'relative',
    width: '100%',
    height: '100%',
  },
  linePoint: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#fff',
  },
  pointValue: {
    position: 'absolute',
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    width: 40,
    textAlign: 'center',
  },
  lineSegment: {
    position: 'absolute',
    height: 2,
  },
  xAxisLabels: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
  },
  xAxisLabel: {
    position: 'absolute',
    fontSize: 10,
    color: theme.colors.textSecondary,
    width: 40,
    textAlign: 'center',
  },
  
  // Pie Chart (Simplified)
  pieChart: {
    width: '100%',
  },
  pieWrapper: {
    gap: 8,
  },
  pieSlice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pieBar: {
    height: 20,
    borderRadius: 10,
    minWidth: 20,
  },
  pieSliceInfo: {
    flex: 1,
  },
  pieSliceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  pieSliceValue: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
});






// Star Chart Component - Simple custom implementation
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { format, parseISO } from 'date-fns';
import Svg, { Polyline, Line, Circle, Text as SvgText } from 'react-native-svg';

const screenWidth = Dimensions.get('window').width;

export default function StarChart({ data }) {
  const { colors } = useTheme();
  
  if (!data || data.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.card }]}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No historical data available for this repository
        </Text>
      </View>
    );
  }
  
  // Chart dimensions
  const chartWidth = screenWidth - 64;
  const chartHeight = 150;
  const padding = { top: 20, right: 20, bottom: 30, left: 50 };
  
  const graphWidth = chartWidth - padding.left - padding.right;
  const graphHeight = chartHeight - padding.top - padding.bottom;
  
  // Calculate min/max values
  const values = data.map(d => d.stars);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const range = maxValue - minValue || 1;
  
  // Generate points for the line
  const points = data.map((item, index) => {
    const x = padding.left + (index / (data.length - 1 || 1)) * graphWidth;
    const y = padding.top + graphHeight - ((item.stars - minValue) / range) * graphHeight;
    return { x, y, value: item.stars, date: item.date };
  }).filter(p => !isNaN(p.x) && !isNaN(p.y));
  
  // Create polyline points string
  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
  
  // Y-axis labels
  const yLabels = [minValue, Math.floor((minValue + maxValue) / 2), maxValue];
  
  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        Star Growth (Last {data.length} days)
      </Text>
      
      <View style={styles.chartWrapper}>
        <Svg width={chartWidth} height={chartHeight}>
          {/* Y-axis */}
          <Line
            x1={padding.left}
            y1={padding.top}
            x2={padding.left}
            y2={chartHeight - padding.bottom}
            stroke={colors.cardBorder}
            strokeWidth={1}
          />
          
          {/* X-axis */}
          <Line
            x1={padding.left}
            y1={chartHeight - padding.bottom}
            x2={chartWidth - padding.right}
            y2={chartHeight - padding.bottom}
            stroke={colors.cardBorder}
            strokeWidth={1}
          />
          
          {/* Y-axis labels */}
          {yLabels.map((value, index) => {
            const y = padding.top + graphHeight - (index / 2) * graphHeight;
            return (
              <SvgText
                key={value}
                x={padding.left - 8}
                y={y + 4}
                fill={colors.textSecondary}
                fontSize={10}
                textAnchor="end"
              >
                {value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}
              </SvgText>
            );
          })}
          
          {/* Chart line */}
          {points.length > 1 && (
            <Polyline
              points={polylinePoints}
              fill="none"
              stroke={colors.primary}
              strokeWidth={2}
            />
          )}
          
          {/* Data points */}
          {points.map((point, index) => (
            <Circle
              key={index}
              cx={point.x}
              cy={point.y}
              r={data.length <= 10 ? 4 : 2}
              fill={colors.primary}
            />
          ))}
        </Svg>
      </View>
      
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Start</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {data[0]?.stars?.toLocaleString() || '0'}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Current</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {data[data.length - 1]?.stars?.toLocaleString() || '0'}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Growth</Text>
          <Text style={[styles.statValue, { color: colors.success }]}>
            +{((data[data.length - 1]?.stars || 0) - (data[0]?.stars || 0)).toLocaleString()}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  chartWrapper: {
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    borderRadius: 12,
    padding: 24,
    marginHorizontal: 16,
    marginVertical: 8,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});

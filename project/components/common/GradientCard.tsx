import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/styles/theme';

interface GradientCardProps {
  children: React.ReactNode;
  gradient?: 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'purple' | 'sunset' | 'ocean' | 'forest';
  style?: ViewStyle;
  padding?: number;
  borderRadius?: number;
}

export default function GradientCard({ 
  children, 
  gradient = 'primary', 
  style, 
  padding = 20,
  borderRadius = 16 
}: GradientCardProps) {
  const getGradientColors = (): readonly [string, string] => {
    switch (gradient) {
      case 'primary':
        return theme.gradients.primary;
      case 'secondary':
        return theme.gradients.secondary;
      case 'success':
        return theme.gradients.success;
      case 'warning':
        return theme.gradients.warning;
      case 'info':
        return theme.gradients.info;
      case 'purple':
        return theme.gradients.purple;
      case 'sunset':
        return theme.gradients.sunset;
      case 'ocean':
        return theme.gradients.ocean;
      case 'forest':
        return theme.gradients.forest;
      default:
        return theme.gradients.primary;
    }
  };

  return (
    <View style={[styles.container, { borderRadius }, style]}>
      <LinearGradient
        colors={getGradientColors()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, { borderRadius, padding }]}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  gradient: {
    overflow: 'hidden',
  },
});








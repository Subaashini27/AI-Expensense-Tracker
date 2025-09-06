import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { theme } from '@/styles/theme';

interface GlassCardProps {
  children: React.ReactNode;
  intensity?: number;
  style?: ViewStyle;
  padding?: number;
  borderRadius?: number;
  tint?: 'light' | 'dark' | 'default';
  elevated?: boolean;
}

export default function GlassCard({ 
  children, 
  intensity = 30, 
  style, 
  padding = 24,
  borderRadius = 20,
  tint = 'light',
  elevated = true
}: GlassCardProps) {
  return (
    <View style={[
      styles.container, 
      { borderRadius },
      elevated && styles.elevated,
      style
    ]}>
      <BlurView
        intensity={intensity}
        style={[styles.blurView, { borderRadius, padding }]}
        tint={tint}
      >
        {children}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
  },
  blurView: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    backdropFilter: 'blur(20px)',
  },
});








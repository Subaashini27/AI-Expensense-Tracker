import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/styles/theme';

interface FloatingActionButtonProps {
  onPress: () => void;
  icon: React.ReactNode;
  style?: ViewStyle;
  size?: number;
  gradient?: 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'purple' | 'sunset' | 'ocean' | 'forest';
}

export default function FloatingActionButton({
  onPress,
  icon,
  style,
  size = 64,
  gradient = 'primary',
}: FloatingActionButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const getGradientColors = () => {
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

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 300,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { 
          width: size, 
          height: size,
          transform: [{ scale: scaleAnim }],
        },
        style
      ]}
    >
      <TouchableOpacity
        style={{ width: size, height: size }}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <LinearGradient
          colors={getGradientColors()}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradient, { borderRadius: size / 2 }]}
        >
          {icon}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 16,
  },
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});








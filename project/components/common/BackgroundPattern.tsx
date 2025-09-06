import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

interface BackgroundPatternProps {
  style?: any;
}

export default function BackgroundPattern({ style }: BackgroundPatternProps) {
  return (
    <View style={[styles.container, style]}>
      {/* Floating circles pattern */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />
      <View style={[styles.circle, styles.circle3]} />
      <View style={[styles.circle, styles.circle4]} />
      <View style={[styles.circle, styles.circle5]} />
      
      {/* Floating money symbols */}
      <View style={[styles.symbol, styles.symbol1]}>
        <View style={styles.dollarSymbol} />
      </View>
      <View style={[styles.symbol, styles.symbol2]}>
        <View style={styles.coinSymbol} />
      </View>
      <View style={[styles.symbol, styles.symbol3]}>
        <View style={styles.chartSymbol} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  circle: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 1000,
  },
  circle1: {
    width: 120,
    height: 120,
    top: '10%',
    left: '80%',
  },
  circle2: {
    width: 80,
    height: 80,
    top: '70%',
    left: '10%',
  },
  circle3: {
    width: 100,
    height: 100,
    top: '30%',
    left: '5%',
  },
  circle4: {
    width: 60,
    height: 60,
    top: '80%',
    left: '70%',
  },
  circle5: {
    width: 140,
    height: 140,
    top: '50%',
    left: '75%',
  },
  symbol: {
    position: 'absolute',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  symbol1: {
    top: '20%',
    left: '20%',
  },
  symbol2: {
    top: '60%',
    left: '80%',
  },
  symbol3: {
    top: '40%',
    left: '85%',
  },
  dollarSymbol: {
    width: 20,
    height: 30,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 10,
  },
  coinSymbol: {
    width: 25,
    height: 25,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 12.5,
  },
  chartSymbol: {
    width: 30,
    height: 20,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
});









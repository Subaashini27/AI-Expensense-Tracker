import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { 
  Rect, 
  Circle, 
  Path, 
  Line, 
  Ellipse 
} from 'react-native-svg';

interface FinanceIllustrationProps {
  type: 'wallet' | 'chart' | 'coins';
  width?: number;
  height?: number;
  style?: any;
}

export default function FinanceIllustration({ 
  type, 
  width = 120, 
  height = 80, 
  style 
}: FinanceIllustrationProps) {
  const renderWallet = () => (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      {/* Wallet body */}
      <Rect x="20" y="25" width="80" height="30" rx="6" fill="#14B8A6" opacity="0.9"/>
      
      {/* Wallet fold */}
      <Rect x="20" y="25" width="80" height="8" rx="6" fill="#0D9488"/>
      
      {/* Cards inside wallet */}
      <Rect x="30" y="35" width="60" height="8" rx="2" fill="#ffffff" opacity="0.8"/>
      <Rect x="30" y="45" width="50" height="6" rx="2" fill="#ffffff" opacity="0.6"/>
      
      {/* Wallet clasp */}
      <Circle cx="95" cy="40" r="3" fill="#ffffff"/>
      
      {/* Decorative elements */}
      <Circle cx="35" cy="38" r="1" fill="#0D9488"/>
      <Circle cx="40" cy="38" r="1" fill="#0D9488"/>
      <Circle cx="45" cy="38" r="1" fill="#0D9488"/>
      
      {/* Soft shadow */}
      <Ellipse cx="60" cy="75" rx="50" ry="3" fill="#000000" opacity="0.1"/>
    </Svg>
  );

  const renderChart = () => (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      {/* Chart background */}
      <Rect x="15" y="15" width="90" height="50" rx="8" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1"/>
      
      {/* Grid lines */}
      <Line x1="15" y1="35" x2="105" y2="35" stroke="#e2e8f0" strokeWidth="1"/>
      <Line x1="15" y1="45" x2="105" y2="45" stroke="#e2e8f0" strokeWidth="1"/>
      <Line x1="15" y1="25" x2="105" y2="25" stroke="#e2e8f0" strokeWidth="1"/>
      
      {/* Chart line */}
      <Path 
        d="M 20 50 L 35 40 L 50 35 L 65 30 L 80 25 L 95 20" 
        stroke="#14B8A6" 
        strokeWidth="3" 
        fill="none" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      
      {/* Data points */}
      <Circle cx="20" cy="50" r="2" fill="#14B8A6"/>
      <Circle cx="35" cy="40" r="2" fill="#14B8A6"/>
      <Circle cx="50" cy="35" r="2" fill="#14B8A6"/>
      <Circle cx="65" cy="30" r="2" fill="#14B8A6"/>
      <Circle cx="80" cy="25" r="2" fill="#14B8A6"/>
      <Circle cx="95" cy="20" r="2" fill="#14B8A6"/>
      
      {/* Area fill */}
      <Path 
        d="M 20 50 L 35 40 L 50 35 L 65 30 L 80 25 L 95 20 L 95 65 L 20 65 Z" 
        fill="#14B8A6" 
        opacity="0.1"
      />
      
      {/* Decorative elements */}
      <Circle cx="30" cy="70" r="1" fill="#14B8A6" opacity="0.3"/>
      <Circle cx="40" cy="70" r="1" fill="#14B8A6" opacity="0.3"/>
      <Circle cx="50" cy="70" r="1" fill="#14B8A6" opacity="0.3"/>
      <Circle cx="60" cy="70" r="1" fill="#14B8A6" opacity="0.3"/>
      <Circle cx="70" cy="70" r="1" fill="#14B8A6" opacity="0.3"/>
      <Circle cx="80" cy="70" r="1" fill="#14B8A6" opacity="0.3"/>
      <Circle cx="90" cy="70" r="1" fill="#14B8A6" opacity="0.3"/>
    </Svg>
  );

  const renderCoins = () => (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      {/* Large coin */}
      <Circle cx="60" cy="40" r="25" fill="#fbbf24" opacity="0.9"/>
      <Circle cx="60" cy="40" r="20" fill="#f59e0b"/>
      
      {/* Coin center */}
      <Circle cx="60" cy="40" r="8" fill="#ffffff" opacity="0.8"/>
      <Circle cx="60" cy="40" r="4" fill="#f59e0b"/>
      
      {/* Smaller coins */}
      <Circle cx="35" cy="30" r="12" fill="#14b8a6" opacity="0.8"/>
      <Circle cx="35" cy="30" r="8" fill="#0d9488"/>
      <Circle cx="35" cy="30" r="3" fill="#ffffff" opacity="0.6"/>
      
      <Circle cx="85" cy="30" r="10" fill="#ef4444" opacity="0.8"/>
      <Circle cx="85" cy="30" r="6" fill="#dc2626"/>
      <Circle cx="85" cy="30" r="2" fill="#ffffff" opacity="0.6"/>
      
      <Circle cx="45" cy="55" r="8" fill="#8b5cf6" opacity="0.8"/>
      <Circle cx="45" cy="55" r="5" fill="#7c3aed"/>
      <Circle cx="45" cy="55" r="2" fill="#ffffff" opacity="0.6"/>
      
      <Circle cx="75" cy="55" r="6" fill="#10b981" opacity="0.8"/>
      <Circle cx="75" cy="55" r="4" fill="#059669"/>
      <Circle cx="75" cy="55" r="1.5" fill="#ffffff" opacity="0.6"/>
      
      {/* Decorative sparkles */}
      <Circle cx="25" cy="20" r="1" fill="#fbbf24" opacity="0.6"/>
      <Circle cx="95" cy="20" r="1" fill="#14b8a6" opacity="0.6"/>
      <Circle cx="30" cy="65" r="1" fill="#ef4444" opacity="0.6"/>
      <Circle cx="90" cy="65" r="1" fill="#8b5cf6" opacity="0.6"/>
    </Svg>
  );

  const renderIllustration = () => {
    switch (type) {
      case 'wallet':
        return renderWallet();
      case 'chart':
        return renderChart();
      case 'coins':
        return renderCoins();
      default:
        return renderWallet();
    }
  };

  return (
    <View style={[styles.container, style]}>
      {renderIllustration()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
}); 
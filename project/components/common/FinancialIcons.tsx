import React from 'react';
import { View, StyleSheet } from 'react-native';

interface FinancialIconProps {
  type: 'wallet' | 'chart' | 'coin' | 'card' | 'bank' | 'receipt';
  size?: number;
  color?: string;
}

export default function FinancialIcon({ type, size = 24, color = '#ffffff' }: FinancialIconProps) {
  const renderIcon = () => {
    switch (type) {
      case 'wallet':
        return (
          <View style={[styles.wallet, { width: size, height: size * 0.7 }]}>
            <View style={[styles.walletFlap, { borderColor: color }]} />
            <View style={[styles.walletBody, { borderColor: color }]} />
            <View style={[styles.walletCard, { backgroundColor: color }]} />
          </View>
        );
        
      case 'chart':
        return (
          <View style={[styles.chart, { width: size, height: size }]}>
            <View style={[styles.chartBar1, { backgroundColor: color }]} />
            <View style={[styles.chartBar2, { backgroundColor: color }]} />
            <View style={[styles.chartBar3, { backgroundColor: color }]} />
            <View style={[styles.chartLine, { borderBottomColor: color }]} />
          </View>
        );
        
      case 'coin':
        return (
          <View style={[styles.coin, { width: size, height: size, borderColor: color }]}>
            <View style={[styles.coinDollar, { borderColor: color }]} />
          </View>
        );
        
      case 'card':
        return (
          <View style={[styles.card, { width: size, height: size * 0.65, borderColor: color }]}>
            <View style={[styles.cardChip, { backgroundColor: color }]} />
            <View style={[styles.cardStripe, { backgroundColor: color }]} />
          </View>
        );
        
      case 'bank':
        return (
          <View style={[styles.bank, { width: size, height: size }]}>
            <View style={[styles.bankRoof, { borderBottomColor: color }]} />
            <View style={[styles.bankBody, { borderColor: color }]} />
            <View style={[styles.bankPillar1, { backgroundColor: color }]} />
            <View style={[styles.bankPillar2, { backgroundColor: color }]} />
          </View>
        );
        
      case 'receipt':
        return (
          <View style={[styles.receipt, { width: size * 0.7, height: size, borderColor: color }]}>
            <View style={[styles.receiptLine1, { backgroundColor: color }]} />
            <View style={[styles.receiptLine2, { backgroundColor: color }]} />
            <View style={[styles.receiptLine3, { backgroundColor: color }]} />
          </View>
        );
        
      default:
        return <View />;
    }
  };

  return <View style={styles.container}>{renderIcon()}</View>;
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Wallet styles
  wallet: {
    position: 'relative',
  },
  walletFlap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '30%',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  walletBody: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '80%',
    borderWidth: 1,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  walletCard: {
    position: 'absolute',
    bottom: '40%',
    right: '10%',
    width: '60%',
    height: '20%',
    borderRadius: 2,
    opacity: 0.8,
  },
  
  // Chart styles
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: 4,
  },
  chartBar1: {
    width: '20%',
    height: '40%',
    borderRadius: 1,
  },
  chartBar2: {
    width: '20%',
    height: '70%',
    borderRadius: 1,
  },
  chartBar3: {
    width: '20%',
    height: '90%',
    borderRadius: 1,
  },
  chartLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderBottomWidth: 1,
  },
  
  // Coin styles
  coin: {
    borderRadius: 1000,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coinDollar: {
    width: '50%',
    height: '60%',
    borderWidth: 1,
    borderRadius: 4,
  },
  
  // Card styles
  card: {
    borderRadius: 4,
    borderWidth: 1,
    padding: 2,
  },
  cardChip: {
    width: '25%',
    height: '30%',
    borderRadius: 1,
    marginBottom: 2,
  },
  cardStripe: {
    width: '100%',
    height: '15%',
    borderRadius: 1,
  },
  
  // Bank styles
  bank: {
    position: 'relative',
  },
  bankRoof: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  bankBody: {
    position: 'absolute',
    top: '25%',
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 1,
    borderTopWidth: 0,
  },
  bankPillar1: {
    position: 'absolute',
    top: '40%',
    left: '20%',
    width: '8%',
    bottom: 0,
  },
  bankPillar2: {
    position: 'absolute',
    top: '40%',
    right: '20%',
    width: '8%',
    bottom: 0,
  },
  
  // Receipt styles
  receipt: {
    borderWidth: 1,
    borderRadius: 2,
    padding: 2,
    borderStyle: 'dashed',
  },
  receiptLine1: {
    width: '80%',
    height: 1,
    marginBottom: 2,
  },
  receiptLine2: {
    width: '60%',
    height: 1,
    marginBottom: 2,
  },
  receiptLine3: {
    width: '90%',
    height: 1,
  },
});









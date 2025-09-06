import React from 'react';
import { View, StyleSheet, Image } from 'react-native';

interface AppLogoProps {
  size?: number;
  style?: any;
}

export default function AppLogo({ size = 100, style }: AppLogoProps) {
  // You can replace this with your downloaded image
  // Example: const logoSource = require('../../assets/images/app-logo.png');
  
  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {/* Option 1: Use a downloaded image */}
      {/* <Image 
        source={require('../../assets/images/app-logo.png')} 
        style={styles.image}
        resizeMode="contain"
      /> */}
      
      {/* Option 2: Use a beautiful gradient circle as placeholder */}
      <View style={[styles.gradientCircle, { width: size, height: size, borderRadius: size / 2 }]}>
        <View style={styles.innerCircle}>
          <View style={styles.dollarSign}>
            <View style={styles.dollarLine1} />
            <View style={styles.dollarS} />
            <View style={styles.dollarLine2} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradientCircle: {
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  innerCircle: {
    width: '70%',
    height: '70%',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 1000,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dollarSign: {
    width: 30,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dollarLine1: {
    width: 2,
    height: 8,
    backgroundColor: '#ffffff',
    position: 'absolute',
    top: 0,
  },
  dollarS: {
    width: 20,
    height: 24,
    borderWidth: 2,
    borderColor: '#ffffff',
    borderRadius: 12,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 0,
    marginTop: 4,
    marginBottom: 4,
  },
  dollarLine2: {
    width: 2,
    height: 8,
    backgroundColor: '#ffffff',
    position: 'absolute',
    bottom: 0,
  },
});









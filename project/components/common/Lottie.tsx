import React from 'react';
import LottieView from 'lottie-react-native';

interface LottieProps {
  source: any;
  size?: number;
  loop?: boolean;
  autoPlay?: boolean;
  style?: any;
}

export default function Lottie({ source, size = 100, loop = true, autoPlay = true, style }: LottieProps) {
  return (
    <LottieView
      source={source}
      autoPlay={autoPlay}
      loop={loop}
      style={[{ width: size, height: size }, style]}
    />
  );
}

















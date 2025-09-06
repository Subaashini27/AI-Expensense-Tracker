declare module 'lucide-react-native' {
  import { ComponentType } from 'react';
  
  interface IconProps {
    size?: number;
    color?: string;
    strokeWidth?: number;
  }
  
  export const Lightbulb: ComponentType<IconProps>;
  export const TrendingDown: ComponentType<IconProps>;
  export const Target: ComponentType<IconProps>;
  export const Zap: ComponentType<IconProps>;
  export const TrendingUp: ComponentType<IconProps>;
  export const DollarSign: ComponentType<IconProps>;
  export const AlertCircle: ComponentType<IconProps>;
  export const Brain: ComponentType<IconProps>;
  export const BarChart3: ComponentType<IconProps>;
  export const ChartPie: ComponentType<IconProps>;
  export const Bell: ComponentType<IconProps>;
  export const Sparkles: ComponentType<IconProps>;
} 
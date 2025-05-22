import { textMap } from './ComplimentSection';
import { ColorValue } from 'react-native';
export type Props = {
  section: keyof typeof textMap;
  borderRadius: number;
  variant: 'blue' | 'green';
  meta?: { index?: number };
  bgColor?: ColorValue;
  onPress?: () => void;
};

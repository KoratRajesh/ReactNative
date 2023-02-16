import type { ColorValue } from 'react-native';

export interface Props {
  backgroundColor?: ColorValue;
  message: string;
  width?: number | string;
}

export interface TipProps {
  color?: ColorValue;
  height?: number;
}

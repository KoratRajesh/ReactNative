import { TextStyle, ViewStyle } from 'react-native';
import { StyledTextProps } from '../StyledText';

export interface Props extends StyledTextProps {
  content: string;
  duration?: number; // Duration per letter
  style?: TextStyle; // Custom text styles
  containerStyle?: ViewStyle; // Custom container styles
  onFinish?: () => void;
  forPovCard?: boolean;
  disableHaptics?: boolean;
}

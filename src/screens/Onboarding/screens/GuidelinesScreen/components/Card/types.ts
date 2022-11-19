import { ReactNode } from 'react';
import { AccessibilityProps, ColorValue } from 'react-native';

interface BaseProps extends AccessibilityProps {
  buttonColor?: ColorValue;
  children: ReactNode;
  onPress?: () => void;
}

interface ButtonCardProps extends BaseProps {
  buttonLabel: string;
  hasButton: true;
}

interface ButtonlessCardProps extends BaseProps {
  buttonLabel?: string;
  hasButton?: false;
}

export type Props = ButtonCardProps | ButtonlessCardProps;

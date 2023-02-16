import type { ReactNode } from 'react';
import type { AccessibilityProps, ColorValue } from 'react-native';

type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps extends AccessibilityProps {
  contentColor?: ColorValue;
  icon?: ReactNode;
  isDisabled?: boolean;
  isLoading?: boolean;
  label: string;
  size?: ButtonSize;
  testID?: string;
  onPress?: () => void;
}

interface NoCustomColorButtonProps extends BaseProps {
  backgroundColor?: null;
  disabledBackgroundColor?: null;
  pressedBackgroundColor?: null;
}

interface CustomColorButtonProps extends BaseProps {
  backgroundColor: ColorValue;
  disabledBackgroundColor: ColorValue;
  pressedBackgroundColor: ColorValue;
}

export type Props = NoCustomColorButtonProps | CustomColorButtonProps;

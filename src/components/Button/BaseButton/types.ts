import { ReactElement } from 'react';
import { AccessibilityProps, ColorValue } from 'react-native';

import { IconComponentProps } from '@components/Icon';
import { AnimateProps } from 'react-native-reanimated';

type ButtonSize = 'sm' | 'lg';

interface BaseProps extends AccessibilityProps {
  contentColor?: ColorValue;
  icon?: ReactElement<AnimateProps<IconComponentProps>>;
  isDisabled?: boolean;
  isLoading?: boolean;
  label: string;
  size?: ButtonSize;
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

type Props = NoCustomColorButtonProps | CustomColorButtonProps;

export type { Props };

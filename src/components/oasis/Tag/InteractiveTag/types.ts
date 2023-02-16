import type { AccessibilityProps } from 'react-native';

import type colorSchemes from './colorSchemes';

interface BaseProps extends AccessibilityProps {
  colorScheme?: keyof typeof colorSchemes;
  testID?: string;
  onPress?: () => void;
}

interface LabelTagProps extends BaseProps {
  label: string;
  variant?: 'default' | 'edit';
}

interface NonLabelTagProps extends BaseProps {
  label?: string;
  variant: 'add';
}

export type Props = LabelTagProps | NonLabelTagProps;

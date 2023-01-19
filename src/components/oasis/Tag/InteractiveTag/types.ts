import { AccessibilityProps } from 'react-native';

import { colorSchemes } from './colorSchemes';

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
  label?: null;
  variant: 'add';
}

export type Props = LabelTagProps | NonLabelTagProps;

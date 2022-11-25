import { ReactNode } from 'react';

import { colorSchemes } from './colorSchemes';

export interface Props {
  colorScheme?: keyof typeof colorSchemes;
  icon?: ReactNode;
  isDisabled?: boolean;
  isSelected?: boolean;
  label: string;
  onChange?: (isSelected: boolean) => void;
}

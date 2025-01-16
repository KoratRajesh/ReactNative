import type { ReactNode } from 'react';

import colorSchemes from './colorScheme';

export interface Props {
  children?: ReactNode;
  colorScheme?: keyof typeof colorSchemes;
}

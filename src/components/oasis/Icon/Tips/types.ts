import type { Props as BaseProps } from '../types';

export interface Props extends BaseProps {
  isFilled?: boolean;
  gradientColors?: string[];
}

import type { ColorValue } from 'react-native';

import type { Props as IconProps } from '../types';

export interface Props extends IconProps {
  backgroundColor?: ColorValue;
  borderColor?: ColorValue;
  borderWidth?: number;
}

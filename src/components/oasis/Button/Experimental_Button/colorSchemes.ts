import { colors } from '@foundation';

import type { ColorSchemeColors } from './types';

const colorSchemes = {
  blue: {
    backgroundGradientColor: ['#0D476E', '#042337'] as string[],
    contentColor: colors.white,
    disabledContentColor: '#5993BA',
    disabledBackgroundColor: '#7FC3F2',
  },
  white: {
    backgroundGradientColor: ['#0D476E', '#042337'] as string[],
    contentColor: colors.white,
    disabledContentColor: colors.dGray,
    disabledBackgroundColor: '#D6E5EF',
  },
} as const satisfies Record<string, ColorSchemeColors>;

export default colorSchemes;

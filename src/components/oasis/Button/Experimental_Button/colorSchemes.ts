import { colors } from '@foundation';

import type { ColorSchemeColors } from './types';

const colorSchemes = {
  blue: {
    backgroundGradientColor: ['#042337', '#0D476E'] as string[],
    contentColor: colors.white,
    disabledContentColor: '#5993BA',
    disabledBackgroundColor: '#7FC3F2',
  },
  white: {
    backgroundGradientColor: ['#042337', '#0D476E'] as string[],
    contentColor: colors.white,
    disabledContentColor: colors.dGray,
    disabledBackgroundColor: '#D6E5EF',
  },
} as const satisfies Record<string, ColorSchemeColors>;

export default colorSchemes;

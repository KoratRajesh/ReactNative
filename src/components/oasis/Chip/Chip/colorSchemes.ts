import { colors } from '@foundation';

import type { ColorValues } from './types';

const colorSchemes = {
  purple: {
    backgroundColor: colors.lilacPurple,
    borderColor: colors.trexPurple,
    contentColor: colors.white,
  },
  yellow: {
    backgroundColor: colors.comicYellow,
    borderColor: colors.brightYellow,
    contentColor: colors.black,
  },
  green: {
    backgroundColor: colors.tidalGreen,
    borderColor: '#CCDC9C',
    contentColor: colors.black,
  },
} as const satisfies Record<string, ColorValues>;

export default colorSchemes;

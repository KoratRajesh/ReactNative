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
  paleBlue: {
    backgroundColor: colors.paleBlue,
    borderColor: 'rgba(15, 94, 146, 0.1)',
    contentColor: colors.blueTypo,
  },
  steelBlue: {
    backgroundColor: colors.steelBlue,
    borderColor: colors.steelBlue,
    contentColor: colors.white,
  },
  orange: {
    backgroundColor: colors.orangeAccent,
    borderColor: colors.transparent,
    contentColor: colors.vampireBlack,
  },
} as const satisfies Record<string, ColorValues>;

export default colorSchemes;

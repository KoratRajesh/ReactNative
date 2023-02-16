import { colors } from '@foundation';

import type { VariantColors } from './types';

const variants = {
  primary: {
    yellow: {
      backgroundColor: colors.comicYellow,
      contentColor: colors.vampireBlack,
      disabledBackgroundColor: colors.comicYellowExtraLight,
      pressedBackgroundColor: colors.comicYellowLight,
    },
    purple: {
      backgroundColor: colors.lilacPurple,
      contentColor: colors.white,
      disabledBackgroundColor: colors.lilacPurpleExtraLight,
      pressedBackgroundColor: colors.lilacPurpleLight,
    },
    green: {
      backgroundColor: colors.aquamarineGreen,
      contentColor: colors.vampireBlack,
      disabledBackgroundColor: colors.aquamarineGreenExtraLight,
      pressedBackgroundColor: colors.aquamarineGreenLight,
    },
  },
  secondary: {
    white: {
      backgroundColor: colors.flashWhite,
      contentColor: colors.vampireBlack,
      disabledBackgroundColor: colors.flashWhiteExtraLight,
      pressedBackgroundColor: colors.flashWhiteLight,
    },
  },
} as const satisfies Record<
  'primary' | 'secondary',
  Record<string, VariantColors>
>;

export default variants;

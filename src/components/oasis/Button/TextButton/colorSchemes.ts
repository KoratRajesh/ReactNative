import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

import type { ColorSchemes } from './types';

const colorSchemes = {
  red: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors.cinnabarRed,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.cinnabarRed,
    pressedBackgroundColor: colors.flashWhite + convertBase100ToHex(56),
    pressedContentColor: colors.cinnabarRed,
  },
  black: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors.vampireBlack,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.flashWhite + convertBase100ToHex(56),
    pressedContentColor: colors.vampireBlack,
  },
  blue: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors.blueTypo,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.transparent,
    pressedContentColor: colors.vampireBlack,
  },
} satisfies ColorSchemes;

export default colorSchemes;

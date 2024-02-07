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
  purple: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors.trexPurple,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.flashWhite + convertBase100ToHex(56),
    pressedContentColor: colors.trexPurple,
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
    pressedBackgroundColor: colors.flashWhite + convertBase100ToHex(56),
    pressedContentColor: colors.vampireBlack,
  },
  green: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors.tidalGreen,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.flashWhite + convertBase100ToHex(56),
    pressedContentColor: colors.vampireBlack,
  },
  emeraldGreen: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors.emeraldGreen,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.flashWhite + convertBase100ToHex(56),
    pressedContentColor: colors.vampireBlack,
  },
} satisfies ColorSchemes;

export default colorSchemes;

import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

import type { ColorSchemes } from './types';

const colorSchemes = {
  red: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors._newColors.semantics.cinnamonRed,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors._newColors.semantics.cinnamonRed,
    pressedBackgroundColor: colors.flashWhite + convertBase100ToHex(56),
    pressedContentColor: colors._newColors.semantics.cinnamonRed,
  },
  black: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors._newColors.typography.vampireBlack,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.flashWhite + convertBase100ToHex(56),
    pressedContentColor: colors._newColors.typography.vampireBlack,
  },
  blue: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors._newColors.primary.yaleBlue,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.transparent,
    pressedContentColor: colors._newColors.typography.vampireBlack,
  },
} satisfies ColorSchemes;

export default colorSchemes;

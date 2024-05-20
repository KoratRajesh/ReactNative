import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

import type { ColorSchemes } from './types';

const colorSchemes = {
  red: {
    defaultBackgroundColor: colors._newColors.common.transparent,
    defaultContentColor: colors._newColors.semantics.cinnamonRed,
    disabledBackgroundColor: colors._newColors.common.transparent,
    disabledContentColor: colors._newColors.semantics.cinnamonRed,
    pressedBackgroundColor:
      colors._newColors.monoVariants.chillGrey_1 + convertBase100ToHex(56),
    pressedContentColor: colors._newColors.semantics.cinnamonRed,
  },
  black: {
    defaultBackgroundColor: colors._newColors.common.transparent,
    defaultContentColor: colors._newColors.typography.vampireBlack,
    disabledBackgroundColor: colors._newColors.common.transparent,
    disabledContentColor: colors._newColors.typography.tDisabled,
    pressedBackgroundColor:
      colors._newColors.monoVariants.chillGrey_1 + convertBase100ToHex(56),
    pressedContentColor: colors._newColors.typography.vampireBlack,
  },
  blue: {
    defaultBackgroundColor: colors._newColors.common.transparent,
    defaultContentColor: colors._newColors.primary.yaleBlue,
    disabledBackgroundColor: colors._newColors.common.transparent,
    disabledContentColor: colors._newColors.typography.tDisabled,
    pressedBackgroundColor: colors._newColors.common.transparent,
    pressedContentColor: colors._newColors.typography.vampireBlack,
  },
} satisfies ColorSchemes;

export default colorSchemes;

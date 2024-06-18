import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

import type { ColorSchemes } from './types';

const colorSchemes = {
  red: {
    defaultBackgroundColor: colors.common.transparent,
    defaultContentColor: colors.semantics.cinnamonRed,
    disabledBackgroundColor: colors.common.transparent,
    disabledContentColor: colors.semantics.cinnamonRed,
    pressedBackgroundColor:
      colors.monoVariants.chillGrey_1 + convertBase100ToHex(56),
    pressedContentColor: colors.semantics.cinnamonRed,
  },
  black: {
    defaultBackgroundColor: colors.common.transparent,
    defaultContentColor: colors.typography.vampireBlack,
    disabledBackgroundColor: colors.common.transparent,
    disabledContentColor: colors.typography.tDisabled,
    pressedBackgroundColor:
      colors.monoVariants.chillGrey_1 + convertBase100ToHex(56),
    pressedContentColor: colors.typography.vampireBlack,
  },
  blue: {
    defaultBackgroundColor: colors.common.transparent,
    defaultContentColor: colors.primary.yaleBlue,
    disabledBackgroundColor: colors.common.transparent,
    disabledContentColor: colors.typography.tDisabled,
    pressedBackgroundColor: colors.common.transparent,
    pressedContentColor: colors.typography.vampireBlack,
  },
} satisfies ColorSchemes;

export default colorSchemes;

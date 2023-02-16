import { colors } from '@foundation';

import type { ColorSchemes } from './types';

const colorSchemes = {
  purple: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors.trexPurple,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.flashWhite + '8f', // 56% opacity
    pressedContentColor: colors.trexPurple,
  },
  black: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors.vampireBlack,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.flashWhite + '8f', // 56% opacity
    pressedContentColor: colors.vampireBlack,
  },
} satisfies ColorSchemes;

export default colorSchemes;

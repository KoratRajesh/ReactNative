import { colors } from '@foundation';

import { ColorSchemes } from './types';

const colorSchemes = {
  purple: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors.trexPurple,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.flashWhite,
    pressedContentColor: colors.trexPurple,
  },
  black: {
    defaultBackgroundColor: colors.transparent,
    defaultContentColor: colors.vampireBlack,
    disabledBackgroundColor: colors.transparent,
    disabledContentColor: colors.dGray,
    pressedBackgroundColor: colors.flashWhite,
    pressedContentColor: colors.vampireBlack,
  },
} satisfies ColorSchemes;

export { colorSchemes };

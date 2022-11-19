import { colors } from '@foundation';

// TODO: Add `satisfies ColorSchemes` to `colorSchemes` after Prettier upgrade.
// import { ColorSchemes } from './types';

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
};

export { colorSchemes };

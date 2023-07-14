import { colors } from '@foundation';

const colorSchemes = {
  yellow: {
    defaultBackgroundColor: colors.comicYellow,
    pressedBackgroundColor: colors.comicYellowLight,
    contentColor: colors.vampireBlack,
    borderColor: colors.brightYellow,
  },
  purple: {
    defaultBackgroundColor: colors.lilacPurple,
    pressedBackgroundColor: colors.lilacPurpleLight,
    contentColor: colors.white,
    borderColor: colors.trexPurple,
  },
  green: {
    defaultBackgroundColor: colors.aquamarineGreen,
    pressedBackgroundColor: colors.aquamarineGreenLight,
    contentColor: colors.vampireBlack,
    borderColor: colors.emeraldGreen,
  },
  blue: {
    defaultBackgroundColor: colors.aquamarineGreen,
    pressedBackgroundColor: colors.aquamarineGreenLight,
    contentColor: colors.vampireBlack,
    borderColor: colors.transparent,
  },
} as const;

export default colorSchemes;

import { colors } from '@foundation';

const colorSchemes = {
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

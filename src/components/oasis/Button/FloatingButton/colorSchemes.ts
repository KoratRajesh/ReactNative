import { colors } from '@foundation';

const colorSchemes = {
  green: {
    defaultBackgroundColor: colors.primary.greenPrimary,
    pressedBackgroundColor: colors.semantics.aquaGreenGreen_1,
    contentColor: colors.typography.vampireBlack,
    borderColor: colors.semantics.aquaGreen,
  },
  blue: {
    defaultBackgroundColor: colors.primary.yaleBlue,
    pressedBackgroundColor: colors.primary.yaleBlue,
    contentColor: colors.typography.vampireBlack,
    borderColor: colors.common.transparent,
  },
} as const;

export default colorSchemes;

import { colors } from '@foundation';

const colorSchemes = {
  green: {
    defaultBackgroundColor: colors.aquamarineGreen,
    pressedBackgroundColor: colors.aquamarineGreenLight,
    contentColor: colors._newColors.typography.vampireBlack,
    borderColor: colors._newColors.semantics.aquaGreen,
  },
  blue: {
    defaultBackgroundColor: colors._newColors.primary.yaleBlue,
    pressedBackgroundColor: colors._newColors.primary.yaleBlue,
    contentColor: colors._newColors.typography.vampireBlack,
    borderColor: colors._newColors.common.transparent,
  },
} as const;

export default colorSchemes;

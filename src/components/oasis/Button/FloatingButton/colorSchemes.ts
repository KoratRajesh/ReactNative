import { colors } from '@foundation';

const colorSchemes = {
  green: {
    defaultBackgroundColor: colors._newColors.semantics.aquaGreen,
    pressedBackgroundColor: colors._newColors.semantics.aquaGreenGreen_1,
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

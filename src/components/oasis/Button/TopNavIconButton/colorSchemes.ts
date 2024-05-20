import { colors } from '@foundation';

const disabledBorderColor = '#92CCF3';
const colorSchemes = {
  white: {
    backgroundColor: colors._newColors.common.white,
    contentColor: colors._newColors.typography.vampireBlack,
    disabledBackgroundColor: colors._newColors.common.white,
    pressedBackgroundColor: colors._newColors.common.white,
    disabledBorderColor: disabledBorderColor,
  },
} as const;

export default colorSchemes;

import { colors } from '@foundation';

const disabledBorderColor = '#92CCF3';
const colorSchemes = {
  white: {
    backgroundColor: colors.common.white,
    contentColor: colors.typography.vampireBlack,
    disabledBackgroundColor: colors.common.white,
    pressedBackgroundColor: colors.common.white,
    disabledBorderColor: disabledBorderColor,
  },
  blue: {
    backgroundColor: colors.primary.yaleBlue,
    contentColor: colors.typography.typoWhite,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    pressedBackgroundColor: colors.primary.yaleBlue,
    disabledBorderColor: disabledBorderColor,
  },
} as const;

export default colorSchemes;

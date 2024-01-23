import { colors } from '@foundation';

const disabledBorderColor = '#92CCF3';
const colorSchemes = {
  white: {
    backgroundColor: colors.flashWhite,
    contentColor: colors.vampireBlack,
    disabledBackgroundColor: colors.white,
    pressedBackgroundColor: colors.flashWhiteLight,
    disabledBorderColor: disabledBorderColor,
  },
} as const;

export default colorSchemes;

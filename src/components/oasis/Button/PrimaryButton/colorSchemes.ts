import { colors } from '@foundation';

const disabledBorderColor = '#92CCF3';
const colorSchemes = {
  blue: {
    backgroundColor: colors.primary.yaleBlue,
    contentColor: colors.typography.typoWhite,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    pressedBackgroundColor: colors.primary.yaleBlue,
    disabledBorderColor: disabledBorderColor,
  },
} as const;

export default colorSchemes;

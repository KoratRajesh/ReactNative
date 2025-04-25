import { colors } from '@foundation';

const colorSchemes = {
  blue: {
    backgroundColor: colors.primary.yaleBlue,
    contentColor: colors.typography.typoWhite,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    pressedBackgroundColor: colors.primary.yaleBlue,
    disabledContentColor: colors.typography.blueDisabled,
    loaderColor: colors.common.black,
    disabledLoaderColor: colors.typography.blueDisabled,
  },
} as const;

export default colorSchemes;

import { colors, gradients } from '@foundation';

export type ColorSchemeColors = {
  backgroundGradientColor: string[];
  contentColor: string;
  disabledContentColor?: string;
  disabledBackgroundColor: string;
  loaderColor: string;
  disabledLoaderColor: string;
};
const colorSchemes = {
  darkblue: {
    backgroundGradientColor: gradients.darkBlue,
    contentColor: colors.monoVariants.chillGrey_1,
    disabledContentColor: colors.typography.blueDisabled,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    loaderColor: colors.common.white,
    disabledLoaderColor: colors.primary.yaleBlue,
  },
  blue: {
    backgroundGradientColor: [
      colors.primary.yaleBlue,
      colors.primary.yaleBlue,
    ] as string[],
    contentColor: colors.monoVariants.chillGrey_1,
    disabledContentColor: colors.background.blueDisabled,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    loaderColor: colors.common.white,
    disabledLoaderColor: colors.primary.yaleBlue,
  },
  green: {
    backgroundGradientColor: [
      colors.background.tidalGreen,
      colors.background.tidalGreen,
    ] as string[],
    contentColor: colors.typography.vampireBlack,
    disabledContentColor: colors.typography.tDisabled,
    disabledBackgroundColor: colors.background.tidalGreen,
    loaderColor: colors.common.white,
    disabledLoaderColor: colors.primary.yaleBlue,
  },
  white: {
    backgroundGradientColor: [
      colors.common.white,
      colors.common.white,
    ] as string[],
    contentColor: colors.common.white,
    disabledContentColor: '#D6DCE1',
    disabledBackgroundColor: colors.typography.tDisabled,
    loaderColor: colors.common.white,
    disabledLoaderColor: colors.primary.yaleBlue,
  },
  lightblue: {
    backgroundGradientColor: [
      colors.primary.blueShadesBlue_9,
      colors.primary.blueShadesBlue_9,
    ] as string[],
    contentColor: colors.primary.yaleBlue,
    disabledContentColor: colors.typography.blueDisabled,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    loaderColor: colors.primary.yaleBlue,
    disabledLoaderColor: colors.primary.yaleBlue,
  },
} as const satisfies Record<string, ColorSchemeColors>;

export default colorSchemes;

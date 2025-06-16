import { colors, gradients } from '@foundation';

export type ColorSchemeColors = {
  backgroundGradientColor: string[];
  contentColor: string;
  disabledContentColor?: string;
  disabledBackgroundColor: string;
  loaderColor: string;
  disabledLoaderColor: string;
  borderColor: string;
  borderWidth: number;
};
const colorSchemes = {
  outline: {
    backgroundGradientColor: [
      colors.primary.blueShadesBlue_10,
      colors.primary.blueShadesBlue_10,
    ] as string[],
    contentColor: colors.primary.yaleBlue,
    disabledContentColor: colors.typography.blueDisabled,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    loaderColor: colors.common.black,
    disabledLoaderColor: colors.primary.yaleBlue,
    borderColor: colors.primary.yaleBlue,
    borderWidth: 1.6,
  },
  blue: {
    backgroundGradientColor: [
      colors.primary.yaleBlue,
      colors.primary.yaleBlue,
    ] as string[],
    contentColor: colors.common.white,
    disabledContentColor: colors.typography.blueDisabled,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    loaderColor: colors.common.white,
    disabledLoaderColor: colors.primary.yaleBlue,
    borderColor: colors.common.transparent,
    borderWidth: 0,
  },
  gradientBlue: {
    backgroundGradientColor: gradients.extraDarkBlue as string[],
    contentColor: colors.common.white,
    disabledContentColor: colors.typography.blueDisabled,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    loaderColor: colors.common.white,
    disabledLoaderColor: colors.primary.yaleBlue,
    borderColor: colors.common.transparent,
    borderWidth: 0,
  },
  offWhite: {
    backgroundGradientColor: [
      colors.common.white,
      colors.common.white,
    ] as string[],
    contentColor: colors.common.black,
    disabledContentColor: colors.typography.tDisabled,
    disabledBackgroundColor: '#D6DCE1',
    disabledLoaderColor: colors.primary.yaleBlue,
    loaderColor: colors.primary.yaleBlue,
    borderColor: colors.common.transparent,
    borderWidth: 0,
  },
  black: {
    backgroundGradientColor: [
      colors.common.black,
      colors.common.black,
    ] as string[],
    contentColor: colors.background.tidalGreen,
    disabledContentColor: colors.typography.blueDisabled,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    disabledLoaderColor: colors.primary.yaleBlue,
    loaderColor: colors.background.tidalGreen,
    borderColor: colors.common.transparent,
    borderWidth: 0,
  },
} as const satisfies Record<string, ColorSchemeColors>;

export default colorSchemes;

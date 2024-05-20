import { colors } from '@foundation';

export type ColorSchemeColors = {
  backgroundGradientColor: string[];
  contentColor: string;
  disabledContentColor?: string;
  disabledBackgroundColor: string;
  loaderColor: string;
  disabledLoaderColor: string;
};
const colorSchemes = {
  blue: {
    backgroundGradientColor: [
      colors._newColors.primary.yaleBlue,
      colors._newColors.primary.yaleBlue,
    ],
    contentColor: colors._newColors.monoVariants.chillGrey_1,
    disabledContentColor: colors._newColors.typography.blueDisabled,
    disabledBackgroundColor: colors._newColors.primary.blueShadesBlue_10,
    loaderColor: colors._newColors.common.white,
    disabledLoaderColor: colors._newColors.primary.yaleBlue,
  },
  green: {
    backgroundGradientColor: [
      colors._newColors.background.tidalGreen,
      colors._newColors.background.tidalGreen,
    ],
    contentColor: colors._newColors.typography.vampireBlack,
    disabledContentColor: colors._newColors.typography.tDisabled,
    disabledBackgroundColor: colors._newColors.background.tidalGreen,
    loaderColor: colors._newColors.common.white,
    disabledLoaderColor: colors._newColors.primary.yaleBlue,
  },
  white: {
    backgroundGradientColor: [
      colors._newColors.common.white,
      colors._newColors.common.white,
    ] as string[],
    contentColor: colors._newColors.common.white,
    disabledContentColor: '#D6DCE1',
    disabledBackgroundColor: colors._newColors.typography.tDisabled,
    loaderColor: colors._newColors.common.white,
    disabledLoaderColor: colors._newColors.primary.yaleBlue,
  },
} as const satisfies Record<string, ColorSchemeColors>;

export default colorSchemes;

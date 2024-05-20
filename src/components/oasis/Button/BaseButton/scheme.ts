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
    ] as string[],
    contentColor: colors._newColors.common.white,
    disabledContentColor: colors._newColors.typography.blueDisabled,
    disabledBackgroundColor: colors._newColors.primary.blueShadesBlue_10,
    loaderColor: colors._newColors.common.white,
    disabledLoaderColor: colors._newColors.primary.yaleBlue,
  },
  offWhite: {
    backgroundGradientColor: [
      colors._newColors.common.white,
      colors._newColors.common.white,
    ] as string[],
    contentColor: colors._newColors.common.black,
    disabledContentColor: colors._newColors.typography.tDisabled,
    disabledBackgroundColor: '#D6DCE1',
    disabledLoaderColor: colors._newColors.primary.yaleBlue,
    loaderColor: colors._newColors.primary.yaleBlue,
  },
} as const satisfies Record<string, ColorSchemeColors>;

export default colorSchemes;

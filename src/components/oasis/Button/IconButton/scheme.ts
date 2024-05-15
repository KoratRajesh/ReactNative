import { colors } from '@foundation';

export type ColorSchemeColors = {
  backgroundGradientColor: string[];
  contentColor: string;
  disabledContentColor?: string;
  disabledBackgroundColor: string;
};
const colorSchemes = {
  blue: {
    backgroundGradientColor: ['#0D476E', '#042337'] as string[],
    contentColor: colors.flashWhite,
    disabledContentColor: colors.disabledContentColor,
    disabledBackgroundColor: colors.blueB1,
  },
  green: {
    backgroundGradientColor: [colors.tidalGreen, colors.tidalGreen] as string[],
    contentColor: colors.vampireBlack,
    disabledContentColor: colors.disabledContentColor,
    disabledBackgroundColor: colors.blueB1,
  },
  white: {
    backgroundGradientColor: [colors.white, colors.white] as string[],
    contentColor: colors.white,
    disabledContentColor: '#D6DCE1',
    disabledBackgroundColor: colors.dGray,
  },
} as const satisfies Record<string, ColorSchemeColors>;

export default colorSchemes;

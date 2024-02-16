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
    contentColor: colors.white,
    disabledContentColor: '#5993BA',
    disabledBackgroundColor: colors.blueB1,
  },
  white: {
    backgroundGradientColor: ['#0D476E', '#042337'] as string[],
    contentColor: colors.white,
    disabledContentColor: colors.dGray,
    disabledBackgroundColor: '#D6DCE1',
  },
  steelBlue: {
    backgroundGradientColor: [colors.steelBlue, colors.steelBlue] as string[],
    contentColor: colors.white,
    disabledContentColor: colors.dGray,
    disabledBackgroundColor: '#D6DCE1',
  },
  offWhite: {
    backgroundGradientColor: [colors.white, colors.white] as string[],
    contentColor: colors.black,
    disabledContentColor: colors.dGray,
    disabledBackgroundColor: '#D6DCE1',
  },
  greenText: {
    backgroundGradientColor: ['#0D476E', '#042337'] as string[],
    contentColor: colors.cardGreenColor,
    disabledContentColor: '#5993BA',
    disabledBackgroundColor: colors.blueB1,
  },
  outlined: {
    backgroundGradientColor: [colors.blueL5, colors.blueL5] as string[],
    contentColor: colors.blueTypo,
    disabledContentColor: colors.dGray,
    disabledBackgroundColor: '#D6DCE1',
  },
} as const satisfies Record<string, ColorSchemeColors>;

export default colorSchemes;

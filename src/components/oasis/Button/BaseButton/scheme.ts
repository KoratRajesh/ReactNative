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
    disabledContentColor: colors.disabledContentColor,
    disabledBackgroundColor: colors.blueB1,
  },
  offWhite: {
    backgroundGradientColor: [colors.white, colors.white] as string[],
    contentColor: colors.black,
    disabledContentColor: colors.dGray,
    disabledBackgroundColor: '#D6DCE1',
  },
} as const satisfies Record<string, ColorSchemeColors>;

export default colorSchemes;

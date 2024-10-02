import { colors } from '@foundation';

const colorSchemes = {
  black: {
    backgroundColors: [colors.common.black, colors.common.black],
    tipColor: colors.common.black,
    contentColor: colors.common.white,
  },
  green: {
    backgroundColors: [
      colors.background.tidalGreen,
      colors.background.tidalGreen,
    ],
    tipColor: colors.background.tidalGreen,
    contentColor: colors.primary.yaleBlue,
  },
  tidalGreen: {
    backgroundColors: [
      colors.background.tidalGreen,
      colors.background.tidalGreen,
    ],
    tipColor: colors.background.tidalGreen,
    contentColor: colors.typography.vampireBlack,
  },
};

export default colorSchemes;

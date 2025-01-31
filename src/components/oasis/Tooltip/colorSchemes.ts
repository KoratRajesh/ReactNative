import { colors, gradients } from '@foundation';
const SY_GREEN = '#0D6066';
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
  syGreen: {
    backgroundColors: [
      colors.semantics.aquaGreenGreen_1,
      colors.semantics.aquaGreenGreen_1,
    ],
    tipColor: colors.semantics.aquaGreenGreen_1,
    contentColor: colors.typography.vampireBlack,
  },

  supervibeGreen: {
    backgroundColors: gradients.premiumGradient,
    tipColor: SY_GREEN,
    contentColor: colors.background.tidalGreen,
  },
};

export default colorSchemes;

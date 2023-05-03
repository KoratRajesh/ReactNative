import { colors } from '@foundation';

const colorSchemes = {
  purple: {
    backgroundColor: colors.lilacPurple,
    contentColor: colors.white,
  },
  yellow: {
    backgroundColor: colors.comicYellow,
    contentColor: colors.vampireBlack,
  },
  green: {
    backgroundColor: colors.aquamarineGreen,
    contentColor: colors.vampireBlack,
  },
} as const;

export default colorSchemes;

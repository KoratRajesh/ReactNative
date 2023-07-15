import type { ColorValue } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors } from '@foundation';

const colorSchemes = {
  transparent: {
    backgroundColor: colors.vampireBlack + convertBase100ToHex(40),
    textColor: colors.white,
  },
  green: {
    backgroundColor: colors.aquamarineGreenLight,
    textColor: colors.vampireBlack,
  },
  lightPurple: {
    backgroundColor: colors.chalkPurple,
    textColor: colors.vampireBlack,
  },
  purple: {
    backgroundColor: colors.lilacPurple,
    textColor: colors.white,
  },
  yellow: {
    backgroundColor: colors.comicYellow,
    textColor: colors.vampireBlack,
  },
  white: {
    backgroundColor: colors.white,
    textColor: colors.vampireBlack,
  },
} satisfies {
  [scheme: string]: {
    backgroundColor: ColorValue;
    textColor: ColorValue;
  };
};

export default colorSchemes;

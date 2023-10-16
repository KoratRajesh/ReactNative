import type { ColorValue } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors } from '@foundation';

const colorSchemes = {
  transparent: {
    backgroundColor: colors.vampireBlack + convertBase100ToHex(40),
    textColor: colors.white,
  },
  blue: {
    backgroundColor: colors.chalkPurple,
    textColor: colors.vampireBlack,
  },
  green: {
    backgroundColor: colors.lilacPurple,
    textColor: colors.white,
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

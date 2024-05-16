import type { ColorValue } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors } from '@foundation';

const colorSchemes = {
  transparent: {
    backgroundColor: colors.vampireBlack + convertBase100ToHex(40),
    textColor: colors._newColors.common.white,
  },
  green: {
    backgroundColor: colors.aquamarineGreenLight,
    textColor: colors.vampireBlack,
  },
  yellow: {
    backgroundColor: colors.comicYellow,
    textColor: colors.vampireBlack,
  },
  white: {
    backgroundColor: colors._newColors.common.white,
    textColor: colors.vampireBlack,
  },
} satisfies {
  [scheme: string]: {
    backgroundColor: ColorValue;
    textColor: ColorValue;
  };
};

export default colorSchemes;

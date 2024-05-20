import type { ColorValue } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors } from '@foundation';

const colorSchemes = {
  transparent: {
    backgroundColor:
      colors._newColors.typography.vampireBlack + convertBase100ToHex(40),
    textColor: colors._newColors.common.white,
  },
  green: {
    backgroundColor: colors.aquamarineGreenLight,
    textColor: colors._newColors.typography.vampireBlack,
  },
  yellow: {
    backgroundColor: colors.comicYellow,
    textColor: colors._newColors.typography.vampireBlack,
  },
  white: {
    backgroundColor: colors._newColors.common.white,
    textColor: colors._newColors.typography.vampireBlack,
  },
} satisfies {
  [scheme: string]: {
    backgroundColor: ColorValue;
    textColor: ColorValue;
  };
};

export default colorSchemes;

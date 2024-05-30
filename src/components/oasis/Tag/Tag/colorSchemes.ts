import type { ColorValue } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors } from '@foundation';

const colorSchemes = {
  transparent: {
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(40),
    textColor: colors.common.white,
  },
  green: {
    backgroundColor: colors.semantics.aquaGreenGreen_1,
    textColor: colors.typography.vampireBlack,
  },
  yellow: {
    backgroundColor: colors.semantics.cosmicYellowYellow_2,
    textColor: colors.typography.vampireBlack,
  },
  white: {
    backgroundColor: colors.common.white,
    textColor: colors.typography.vampireBlack,
  },
} satisfies {
  [scheme: string]: {
    backgroundColor: ColorValue;
    textColor: ColorValue;
  };
};

export default colorSchemes;

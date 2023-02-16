import type { ColorValue } from 'react-native';

import { colors } from '@foundation';

const colorSchemes = {
  purple: {
    backgroundColor: colors.chalkPurple,
    contentColor: colors.vampireBlack,
  },
  yellow: {
    backgroundColor: colors.comicYellowLight,
    contentColor: colors.vampireBlack,
  },
  blue: {
    backgroundColor: colors.coolMint3,
    contentColor: colors.vampireBlack,
  },
} satisfies {
  [scheme: string]: {
    backgroundColor: ColorValue;
    contentColor: ColorValue;
  };
};

export default colorSchemes;

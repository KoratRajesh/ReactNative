import { ColorValue } from 'react-native';

import { colors } from '@foundation';

const colorSchemes = {
  purple: {
    backgroundColor: colors.lilacPurple,
    borderColor: colors.trexPurple,
    contentColor: colors.white,
  },
  yellow: {
    backgroundColor: colors.comicYellow,
    borderColor: colors.brightYellow,
    contentColor: colors.black,
  },
} satisfies {
  [scheme: string]: {
    backgroundColor: ColorValue;
    borderColor: ColorValue;
    contentColor: ColorValue;
  };
};

export { colorSchemes };

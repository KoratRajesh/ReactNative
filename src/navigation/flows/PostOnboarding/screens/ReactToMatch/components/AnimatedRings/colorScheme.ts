import type { ColorValue } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors } from '@foundation';
const BLUE_BG_COLOR1 = '#CEE3F3';
const BLUE_BG_COLOR2 = '#C3DCEF';
const BLUE_BG_COLOR3 = '#B3D3EA';
const BLUE_BG_COLOR4 = '#A1C7E3';

const colorSchemes = {
  green: {
    backgroundColor: colors._newColors.background.tidalGreen,
    ringOneColor: colors.darkOliveGreen + convertBase100ToHex(6),
    ringTwoColor: colors.darkOliveGreen + convertBase100ToHex(10),
    ringThreeColor: colors.darkOliveGreen + convertBase100ToHex(14),
    ringFourColor: colors.darkOliveGreen + convertBase100ToHex(20),
  },
  blue: {
    backgroundColor: colors._newColors.background.arcticBlue,
    ringOneColor: BLUE_BG_COLOR1,
    ringTwoColor: BLUE_BG_COLOR2,
    ringThreeColor: BLUE_BG_COLOR3,
    ringFourColor: BLUE_BG_COLOR4,
  },
} satisfies {
  [scheme: string]: {
    backgroundColor: ColorValue;
    ringOneColor: ColorValue;
    ringTwoColor: ColorValue;
    ringThreeColor: ColorValue;
    ringFourColor: ColorValue;
  };
};

export default colorSchemes;

import type { ColorValue } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors } from '@foundation';
const blue_bg = '#CDE7F9';
const BLUE_BG_COLOR1 = '#ADD4EC';
const BLUE_BG_COLOR2 = '#A1CDE8';
const BLUE_BG_COLOR3 = '#95C2DD';
const BLUE_BG_COLOR4 = '#76ADCD';

const colorSchemes = {
  green: {
    backgroundColor: colors.tidalGreen,
    ringOneColor: colors.darkOliveGreen + convertBase100ToHex(6),
    ringTwoColor: colors.darkOliveGreen + convertBase100ToHex(10),
    ringThreeColor: colors.darkOliveGreen + convertBase100ToHex(14),
    ringFourColor: colors.darkOliveGreen + convertBase100ToHex(20),
  },
  blue: {
    backgroundColor: blue_bg,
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

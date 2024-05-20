import type { ColorValue } from 'react-native';
import { colors } from '@foundation';
const BLUE_BG_COLOR1 = '#CEE3F3';
const BLUE_BG_COLOR2 = '#C3DCEF';
const BLUE_BG_COLOR3 = '#B3D3EA';
const BLUE_BG_COLOR4 = '#A1C7E3';

const GREEN_BG_COLOR1 = '#E1F4A5';
const GREEN_BG_COLOR2 = '#D1E496';
const GREEN_BG_COLOR3 = '#BDCE82';
const GREEN_BG_COLOR4 = '#A4B56B';

const colorSchemes = {
  green: {
    backgroundColor: colors._newColors.background.tidalGreen,
    ringOneColor: GREEN_BG_COLOR1,
    ringTwoColor: GREEN_BG_COLOR2,
    ringThreeColor: GREEN_BG_COLOR3,
    ringFourColor: GREEN_BG_COLOR4,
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

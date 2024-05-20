import { colors } from '@foundation';

import type { ColorValues } from './types';

const colorSchemes = {
  green: {
    backgroundColor: colors._newColors.background.tidalGreen,
    borderColor: colors._newColors.greenShades.greenDull1,
    contentColor: colors._newColors.common.black,
  },
  paleBlue: {
    backgroundColor: colors.blueL5,
    borderColor: colors.paleBlue,
    contentColor: colors._newColors.primary.yaleBlue,
  },
  steelBlue: {
    backgroundColor: colors._newColors.primary.yaleBlue,
    borderColor: colors._newColors.primary.yaleBlue,
    contentColor: colors._newColors.common.white,
  },
  orange: {
    backgroundColor: colors.orangeAccent,
    borderColor: colors._newColors.common.transparent,
    contentColor: colors._newColors.typography.vampireBlack,
  },
} as const satisfies Record<string, ColorValues>;

export default colorSchemes;

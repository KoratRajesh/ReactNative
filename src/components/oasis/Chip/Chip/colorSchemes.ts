import { colors } from '@foundation';

import type { ColorValues } from './types';
const orange_accent = '#fddeba';
const colorSchemes = {
  green: {
    backgroundColor: colors._newColors.background.tidalGreen,
    borderColor: colors._newColors.greenShades.greenDull1,
    contentColor: colors._newColors.common.black,
  },
  blue: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderColor: colors._newColors.divider.dividerBlueDiv,
    contentColor: colors._newColors.primary.yaleBlue,
  },
  orange: {
    backgroundColor: orange_accent,
    borderColor: colors._newColors.common.transparent,
    contentColor: colors._newColors.typography.vampireBlack,
  },
} as const satisfies Record<string, ColorValues>;

export default colorSchemes;

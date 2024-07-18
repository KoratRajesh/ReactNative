import { colors } from '@foundation';

import type { ColorValues } from './types';
const orange_accent = '#fddeba';
const colorSchemes = {
  green: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    contentColor: colors.common.black,
  },
  blue: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    contentColor: colors.primary.yaleBlue,
  },
  orange: {
    backgroundColor: orange_accent,
    borderColor: colors.common.transparent,
    contentColor: colors.typography.vampireBlack,
  },
  yaleBlue: {
    backgroundColor: colors.primary.yaleBlue,
    borderColor: colors.common.transparent,
    contentColor: colors.common.white,
  },
} as const satisfies Record<string, ColorValues>;

export default colorSchemes;

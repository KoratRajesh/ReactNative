import { colors } from '@foundation';
import { Variant, VariantColors } from './types';

const variants: Record<Variant, VariantColors> = {
  selected: {
    backgroundColor: colors.steelBlue,
    borderColor: colors.steelBlue,
    borderWidth: 0,
    hasIcon: true,
  },
  default: {
    backgroundColor: colors.white,
    borderColor: colors.mediumGray,
    borderWidth: 2,
    hasIcon: false,
  },
  intermediate: {
    backgroundColor: colors.steelBlue,
    borderColor: colors.steelBlue,
    borderWidth: 0,
    hasIcon: true,
  },
  disabled: {
    backgroundColor: colors.white,
    borderColor: colors.blueB1,
    borderWidth: 2,
    hasIcon: false,
  },
};

export default variants;

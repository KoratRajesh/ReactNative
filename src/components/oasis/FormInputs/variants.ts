import { colors } from '@foundation';

type State = 'default' | 'focused' | 'invalid';
type StateColors = {
  backgroundColor: string;
  borderColor: string;
  color: string;
  placeholderColor: string;
};

const variants = {
  experimental: {
    default: {
      backgroundColor: colors._newColors.common.white,
      borderColor: colors._newColors.divider.dividerBlueDiv,
      color: colors._newColors.typography.vampireBlack,
      placeholderColor: colors._newColors.typography.tDisabled,
    },
    focused: {
      backgroundColor: colors._newColors.primary.blueShadesBlue_10,
      borderColor: colors._newColors.primary.yaleBlue,
      color: colors._newColors.typography.vampireBlack,
      placeholderColor: colors._newColors.typography.tDisabled,
    },
    invalid: {
      backgroundColor: colors._newColors.common.white,
      borderColor: colors._newColors.semantics.cinnamonRed,
      color: colors._newColors.typography.vampireBlack,
      placeholderColor: colors._newColors.typography.tDisabled,
    },
  },
} satisfies Record<string, Record<State, StateColors>>;

export default variants;
export type { State, StateColors };

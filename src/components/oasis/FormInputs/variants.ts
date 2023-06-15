import { colors } from '@foundation';

type State = 'default' | 'focused' | 'disabled' | 'invalid';
type StateColors = {
  backgroundColor: string;
  borderColor: string;
  color: string;
  placeholderColor: string;
};

const variants = {
  v1: {
    default: {
      backgroundColor: colors.white,
      borderColor: colors.black,
      color: colors.vampireBlack,
      placeholderColor: colors.philippineGray,
    },
    disabled: {
      backgroundColor: colors.flashWhiteExtraLight,
      borderColor: colors.dGray,
      color: colors.dGray,
      placeholderColor: colors.dGray,
    },
    focused: {
      backgroundColor: colors.titanWhite,
      borderColor: colors.lilacPurple,
      color: colors.vampireBlack,
      placeholderColor: colors.philippineGray,
    },
    invalid: {
      backgroundColor: colors.white,
      borderColor: colors.cinnabarRed,
      color: colors.vampireBlack,
      placeholderColor: colors.philippineGray,
    },
  },
  experimental: {
    default: {
      backgroundColor: colors.white,
      borderColor: colors.black,
      color: colors.vampireBlack,
      placeholderColor: colors.philippineGray,
    },
    disabled: {
      backgroundColor: colors.flashWhiteExtraLight,
      borderColor: colors.dGray,
      color: colors.dGray,
      placeholderColor: colors.dGray,
    },
    focused: {
      backgroundColor: colors.coolMint4,
      borderColor: '#1576B8',
      color: colors.vampireBlack,
      placeholderColor: colors.philippineGray,
    },
    invalid: {
      backgroundColor: colors.white,
      borderColor: colors.cinnabarRed,
      color: colors.vampireBlack,
      placeholderColor: colors.philippineGray,
    },
  },
} satisfies Record<string, Record<State, StateColors>>;

export default variants;
export type { State, StateColors };

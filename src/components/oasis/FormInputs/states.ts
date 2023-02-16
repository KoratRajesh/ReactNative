import { colors } from '@foundation';

const states = {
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
};

export default states;

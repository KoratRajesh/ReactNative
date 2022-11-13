import { colors } from './colors';

const innerShadows = {
  xs: {
    x: 2,
    y: 4,
    color: colors.vampireBlack,
  },
  sm: {
    x: 3,
    y: 6,
    color: colors.vampireBlack,
  },
  md: {
    x: 0,
    y: 8,
    color: colors.vampireBlack,
  },
  lg: {
    x: 0,
    y: 10,
    color: colors.vampireBlack,
  },
};

const outerShadows = {
  sm: {
    x: 1.2,
    y: 1.2,
    color: colors.vampireBlack,
  },
  lg: {
    x: 2,
    y: 2,
    color: colors.vampireBlack,
  },
  popUpCards: {
    x: 4,
    y: 4,
    color: colors.vampireBlack,
  },
};

const typographyShadows = {
  sm: {
    x: 1,
    y: 1,
    color: colors.vampireBlack,
  },
  lg: {
    x: 2,
    y: 2,
    color: colors.vampireBlack,
  },
};

export { innerShadows, outerShadows, typographyShadows };

import { colors } from '@foundation';

const colorSchemes = {
  blue: {
    backgroundColor: colors.primary.yaleBlue,
    contentColor: colors.typography.typoWhite,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    pressedBackgroundColor: colors.primary.yaleBlue,
    disabledContentColor: colors.typography.blueDisabled,
    loaderColor: colors.common.white,
    disabledLoaderColor: colors.typography.blueDisabled,
  },
  blueDim: {
    backgroundColor: colors.primary.yaleBlue,
    contentColor: colors.typography.typoWhite,
    disabledBackgroundColor: '#0B2D46',
    pressedBackgroundColor: colors.primary.yaleBlue,
    disabledContentColor: '#0C476F',
    loaderColor: colors.common.white,
    disabledLoaderColor: '#0C476F',
  },
  blueDark: {
    backgroundColor: colors.primary.yaleBlue,
    contentColor: colors.typography.typoWhite,
    disabledBackgroundColor: colors.primary.blueShadesBlue_0,
    pressedBackgroundColor: colors.primary.yaleBlue,
    disabledContentColor: colors.primary.blueShadesBlue_2,
    loaderColor: colors.common.white,
    disabledLoaderColor: colors.typography.blueDisabled,
  },
  blueDiv: {
    backgroundColor: colors.divider.dividerBlueDiv,
    contentColor: colors.primary.yaleBlue,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10,
    pressedBackgroundColor: colors.divider.dividerBlueDiv,
    disabledContentColor: colors.typography.blueDisabled,
    loaderColor: colors.primary.yaleBlue,
    disabledLoaderColor: colors.typography.blueDisabled,
  },
  white: {
    backgroundColor: colors.common.white,
    contentColor: colors.primary.yaleBlue,
    disabledBackgroundColor: colors.primary.blueShadesBlue_10, //
    pressedBackgroundColor: colors.common.white,
    disabledContentColor: colors.typography.blueDisabled, //
    loaderColor: colors.primary.yaleBlue,
    disabledLoaderColor: colors.typography.blueDisabled, //
  },
  green: {
    backgroundColor: colors.background.tidalGreen,
    contentColor: colors.primary.yaleBlue,
    disabledBackgroundColor: colors.greenShades.gShadesGreen_10,
    pressedBackgroundColor: colors.background.tidalGreen,
    disabledContentColor: colors.typography.blueDisabled,
    loaderColor: colors.primary.yaleBlue,
    disabledLoaderColor: colors.typography.blueDisabled,
  },
  aquaGreen: {
    backgroundColor: colors.greenShades.typoGreen,
    contentColor: colors.common.white,
    disabledBackgroundColor: colors.typography.blueDisabled,
    pressedBackgroundColor: colors.greenShades.typoGreen,
    disabledContentColor: colors.typography.onyx,
    loaderColor: colors.primary.yaleBlue,
    disabledLoaderColor: colors.typography.blueDisabled,
  },
  lightBlue: {
    backgroundColor: '#EDF6FF',
    contentColor: colors.primary.yaleBlue,
    disabledBackgroundColor: '#EDF6FF',
    pressedBackgroundColor: '#EDF6FF',
    disabledContentColor: colors.typography.blueDisabled,
    loaderColor: colors.primary.yaleBlue,
    disabledLoaderColor: colors.typography.blueDisabled,
  },
  whiteTranslucent: {
    backgroundColor: '#FFFFFF52',
    contentColor: colors.common.white,
    disabledBackgroundColor: '#FFFFFF52',
    pressedBackgroundColor: '#FFFFFF52',
    disabledContentColor: colors.typography.blueDisabled,
    loaderColor: colors.common.white,
    disabledLoaderColor: colors.typography.blueDisabled,
  },
  aquaGreenTranslucent: {
    backgroundColor: '#59FFAF52',
    contentColor: colors.common.white,
    disabledBackgroundColor: '#59FFAF52',
    pressedBackgroundColor: '#59FFAF52',
    disabledContentColor: colors.typography.onyx,
    loaderColor: colors.common.white,
    disabledLoaderColor: colors.typography.blueDisabled,
  },
} as const;

export default colorSchemes;

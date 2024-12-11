import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
} from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  answerButtonWrap: {
    color: colors.primary.yaleBlue,
    fontFamily: GTMaruFont.Italic,
  },
  container: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii['sm'],
    borderWidth: borderWidths['normal'],
    flexDirection: 'column',
    overflow: 'hidden',
    padding: 12,
  },
  dashButtonWrap: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['xs'],
    borderStyle: 'dashed',
    borderWidth: borderWidths['normal'],
    flexDirection: 'row',
    gap: 8,
    marginTop: 38,
    overflow: 'hidden',
    paddingVertical: 14,
    width: '100%',
  },
  heading: {
    color: colors.typography.onyx,
    fontFamily: GTMaruFont.Italic,
  },
  headingShimmerStyle: {
    borderRadius: 12,
    height: 20,
    width: '100%',
  },
  lottie: {
    height: dimensions[15],
    position: 'absolute',
    width: '100%',
    zIndex: 2,
  },
  lottieDice: {
    height: dimensions[8],
    marginBottom: 8,
    width: 30,
  },
  promtText: {
    color: colors.typography.vampireBlack,
  },
  promtTextShimmerStyle: {
    borderRadius: 12,
    height: 30,
    width: '100%',
  },
  shuffleButtonWrap: {
    color: colors.divider.dividerBlueDiv,
    paddingTop: 32,
  },
  wrapperContainer: {
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: 20,
  },
});

export default styles;

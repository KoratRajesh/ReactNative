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
    height: 220,
    overflow: 'hidden',
    padding: 12,
  },
  dashButtonWrap: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['xs'],
    borderStyle: 'dashed',
    borderWidth: borderWidths['normal'],
    bottom: 12,
    flexDirection: 'row',
    gap: 8,
    left: 12,
    overflow: 'hidden',
    paddingVertical: 14,
    position: 'absolute',
    right: 12,
    width: '100%',
  },
  heading: {
    color: colors.typography.onyx,
    fontFamily: GTMaruFont.Italic,
  },
  headingShimmerStyle: {
    borderRadius: 12,
    height: 12,
    width: '70%',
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
    height: 12,
    width: '100%',
  },
  promtTextShimmerStyle1: {
    borderRadius: 12,
    height: 12,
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

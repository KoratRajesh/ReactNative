import { borderRadii, colors, dimensions } from '@foundation';

import { Dimensions, StyleSheet } from 'react-native';
const screenHeight = Dimensions.get('window').height;

const styles = StyleSheet.create({
  allInsiteTitle: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  allInsiteWrap: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
  },
  cardWrap: {
    borderRadius: borderRadii.lg,
    height: screenHeight * 0.5,
    overflow: 'hidden',
    zIndex: 1,
  },
  gradientBg: {
    borderRadius: borderRadii.lg,
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  headerInfoText: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  headerTitleText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  infoIcon: {
    marginLeft: 'auto',
    position: 'absolute',
    right: dimensions[4],
    top: dimensions[4],
  },
  infoText: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  infoTextWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  insideWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.lg,
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
    margin: 1,
    paddingBottom: dimensions[20],
    paddingTop: dimensions[20],
    paddingVertical: dimensions[4],
  },
  scrollUp: {
    color: colors.background.tidalGreen,
  },
  scrollUpWrap: {
    bottom: dimensions[5],
    marginTop: dimensions[10],
    position: 'absolute',
  },
  seePreview: {
    color: colors.background.tidalGreen,
  },
  seePreviewWrap: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  swipeUpLottie: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[10],
  },
  titleImage: {
    aspectRatio: 260 / 46,
    height: dimensions[11.5],
  },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingTop: dimensions[30],
  },
});

export default styles;

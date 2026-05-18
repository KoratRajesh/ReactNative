import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';
// import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  emptyDataWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  // emptyHeaderButtons: {
  //   justifyContent: 'space-between',
  //   paddingRight: dimensions[5],
  // },
  emptyListAnimation: {
    borderRadius: borderRadii.lg,
    height: '100%',
    justifyContent: 'center',
    padding: borderWidths.thin,
  },
  insideGradient: {
    alignItems: 'center',
    borderRadius: borderRadii.lg,
    gap: dimensions[8],
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[10],
  },
  // insideShareFeedback: {
  //   alignItems: 'center',
  //   backgroundColor: colors.common.black,
  //   borderRadius: borderRadii.sm,
  //   flexDirection: 'row',
  //   gap: dimensions[2],
  //   padding: dimensions[3],
  // },
  piLottie: {
    height: 200,
    width: 160,
  },
  piLottieWrap: {
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
    paddingTop: dimensions[8],
  },
  // shareFeedbackWrap: {
  //   backgroundColor: colors.background.white + convertBase100ToHex(8),
  //   borderRadius: borderRadii.sm,
  //   gap: dimensions[3],
  //   padding: dimensions[3],
  // },
  // shareYourFeedbackText: {
  //   color: colors.background.tidalGreen,
  // },
  title: { color: colors.background.white, textAlign: 'center' },
  // titleImage: {
  //   aspectRatio: 260 / 40,
  //   height: 40,
  //   marginBottom: dimensions[3],
  // },
  wrapper: {
    height: 420,
    marginBottom: 0,
    marginTop: 40,
    overflow: 'hidden',
    zIndex: 1,
  },
  // yourThoughtSubtitleText: {
  //   color: colors.typography.tDisabled,
  // },
  // yourThoughtText: {
  //   color: colors.common.white,
  // },
});

export default styles;

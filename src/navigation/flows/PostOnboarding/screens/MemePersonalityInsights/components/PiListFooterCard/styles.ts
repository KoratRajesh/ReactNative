import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  emptyDataWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    margin: dimensions[5],
  },
  emptyHeaderButtons: {
    justifyContent: 'space-between',
    paddingRight: dimensions[5],
  },
  emptyListAnimation: {
    borderRadius: borderRadii.lg,
    justifyContent: 'center',
    padding: borderWidths.thin,
  },
  insideGradient: {
    alignItems: 'center',
    borderRadius: borderRadii.lg,
    gap: dimensions[8],
    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[10],
  },
  insideShareFeedback: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  piLottie: {
    height: 200,
    width: 160,
  },
  piLottieWrap: {
    backgroundColor: colors.red,
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
  },
  shareFeedbackWrap: {
    backgroundColor: colors.background.white + convertBase100ToHex(8),
    borderRadius: borderRadii.sm,
    // bottom: dimensions[7.5],
    gap: dimensions[3],
    // left: dimensions[5],
    padding: dimensions[3],
    // position: 'absolute',
    // right: dimensions[5],
  },
  shareYourFeedbackText: {
    color: colors.background.tidalGreen,
  },
  title: { color: colors.common.white, textAlign: 'center' },
  titleImage: {
    aspectRatio: 260 / 40,
    height: 40,
    marginBottom: dimensions[3],
  },
  wrapper: { flex: 1 },
  yourThoughtSubtitleText: {
    color: colors.typography.tDisabled,
  },
  yourThoughtText: {
    color: colors.common.white,
  },
});

export default styles;

import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.sm,
    opacity: 0.5,
  },
  buttonText: {
    color: colors.primary.yaleBlue,
  },
  buttonWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingVertical: dimensions[3],
  },
  emptyStateLottie: {
    height: 110,
    width: 76,
  },
  fallbackStateLottie: {
    height: 68,
    width: 72,
  },
  fallbackStateWrapper: {
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[1],
  },
  feedbackInfoText: {
    alignSelf: 'center',
    color: colors.typography.onyx,
    flex: 1,
    marginRight: dimensions[3],
  },
  feedbackStateWrapper: {
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[1],
  },
  gradientHeaderBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.sm,
  },
  graphics: {
    height: dimensions[11],
  },
  headerWrap: {
    gap: dimensions[3],
  },
  infoWrap: {
    gap: dimensions[2],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
  },
  insideWrap: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: borderRadii.xs,
    overflow: 'hidden',
    paddingTop: dimensions[2],
  },
  insightText: {
    color: colors.typography.onyx,
  },
  loaderBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  loaderLottie: {
    aspectRatio: 1,
    height: dimensions[15],
  },
  loaderWrap: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  newTag: {
    backgroundColor: colors.greenShades.matchRecCard,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    paddingHorizontal: dimensions[1.5],
    paddingVertical: 1,
  },
  newText: { color: colors.typography.vampireBlack },
  shareCardWrapper: {
    borderRadius: borderRadii.lg,
    left: -9999,
    marginHorizontal: dimensions[5],
    opacity: 1,
    overflow: 'hidden',
    position: 'absolute',
    top: -9999,
  },
  title: {
    color: colors.typography.vampireBlack,
  },
  titleText: {
    color: colors.common.white,
  },
  titleWrap: {
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[2],
  },
  wrapper: {
    borderRadius: borderRadii.sm,
    gap: dimensions[3],
    overflow: 'hidden',
    padding: dimensions[1],
    paddingTop: dimensions[2],
  },
});

export default styles;

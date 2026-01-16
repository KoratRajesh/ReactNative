import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  cardList: {
    gap: dimensions[7],
    paddingTop: dimensions[7],
  },
  cardWrapper: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    flexDirection: 'column',
    gap: 12,
    padding: 16,
    width: 291,
  },
  dayOfferWrapper: {
    bottom: 28,
    left: 20,
    position: 'absolute',
  },
  metaText: {
    textAlign: 'center',
  },
  monetizationWrapper: {
    gap: dimensions[3],
    paddingBottom: 4,
    paddingLeft: dimensions[5],
    paddingRight: dimensions[5],
    paddingTop: 4,
  },
  offerWrapper: {
    bottom: 28,
    left: 20,
    position: 'absolute',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.transparent,
    zIndex: 3,
  },
  premiumNudge: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    gap: 4,
    padding: 12,
  },
  premiumNudgeCrown: {
    height: 20,
    position: 'absolute',
    right: 4,
    top: 4,
    transform: [{ rotate: '45deg' }],
    width: 24,
  },
  premiumNudgeTip: {
    left: 36,
  },
  premiumNudgeWrapper: {
    marginHorizontal: 20,
  },
  priceCardTitle: {
    color: colors.typography.vampireBlack,
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[7],
  },
  purchaseCardWrap: {
    // paddingHorizontal: dimensions[5],
    paddingTop: dimensions[7],
  },
  viewHeight: {
    height: 20,
  },
  viewSpacing: {
    paddingHorizontal: 20,
  },
  wrapper: {
    flex: 1,
  },
  yoursubscriptionTitle: {
    color: colors.typography.vampireBlack,
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;

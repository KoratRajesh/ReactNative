import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  cardWrapper: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'column',
    gap: 12,
    padding: 16,
    width: 291,
  },
  memeSectionView: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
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
  myMemesTitle: {
    color: colors.typography.vampireBlack,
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
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[7],
  },
  spacingView: {
    height: 20,
  },
  valentineOfferWrapper: {
    bottom: 28,
    left: 20,
    position: 'absolute',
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
  },
});

export default styles;

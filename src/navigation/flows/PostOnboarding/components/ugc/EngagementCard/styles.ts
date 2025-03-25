import { borderRadii, colors, dimensions, newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  badge: { height: dimensions[15], width: dimensions[15] },
  countInfo: { color: colors.primary.yaleBlue },
  countInfoText: { color: colors.typography.onyx },
  creatorImageFrame: {
    aspectRatio: 1.19,
    height: dimensions[13],
  },
  creatorImageWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorInfoInside: {
    flex: 1,
    gap: dimensions[3],
  },
  creatorPhoto: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 40,
    position: 'absolute',
  },
  engagementView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  info: {
    color: colors.typography.vampireBlack,
  },
  metricCard: {
    alignItems: 'center',
    backgroundColor: newColors.background.backgroundWhite,
    borderColor: newColors.divider.dividerWhiteDiv,
    borderRadius: dimensions[2],
    borderWidth: 1.2,
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[2],
  },
  metricCardFc: {
    gap: dimensions[1],
  },
  metricCardView: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
  },
  metricCardViewFc: {
    flexDirection: 'row',
    gap: dimensions[5],
  },
  sepratorView: {
    backgroundColor: colors.monoVariants.chillGrey_2,
    width: 1.6,
  },
});

export { styles };

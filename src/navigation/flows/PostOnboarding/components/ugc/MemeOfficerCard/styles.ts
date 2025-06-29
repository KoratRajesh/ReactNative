import { borderRadii, colors, dimensions, newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addMemeCardWrpper: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
  },
  addMemeInsideWrap: {
    flex: 1,
    gap: 4,
  },
  addMemes: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    height: dimensions[11],
    justifyContent: 'center',
  },
  addMemesText: { color: colors.primary.yaleBlue },
  badgeImage: {
    height: dimensions[15],
    width: dimensions[15],
  },
  container: {
    backgroundColor: newColors.background.backgroundWhite,
    borderRadius: borderRadii.sm,
  },
  creatorInfoWrap: {
    gap: dimensions[1],
  },
  emptyAddMemeCard: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  emptyCardInfo: {
    color: colors.typography.onyx,
    flex: 1,
  },
  emptyMemeWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[4],
  },
  memeSectionView: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  metaText: { textAlign: 'center' },
  myMemesTitle: {
    color: colors.typography.vampireBlack,
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  verifiedIcon: { aspectRatio: 1, height: dimensions[4] },
});

export { styles };

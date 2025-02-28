import { borderWidths, colors, dimensions, newColors } from '@foundation';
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
  badgeImage: {
    height: dimensions[15.5],
    width: dimensions[15.5],
  },
  container: {
    backgroundColor: newColors.background.backgroundWhite,
    borderColor: newColors.divider.dividerBlueDiv,
    borderRadius: dimensions[5],
    borderWidth: borderWidths.normal,
    padding: dimensions[4],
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
  metaText: { textAlign: 'center' },
});

export { styles };

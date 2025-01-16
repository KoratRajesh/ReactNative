import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const ROW_ITEM_CARD_PADDING = dimensions[0.5];
const ROW_ITEM_CARD_RADIUS = borderRadii['xs'];

const styles = StyleSheet.create({
  coverImage: { aspectRatio: 0.7, borderRadius: 6, width: '100%' },
  row: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  rowItem: {
    aspectRatio: 75 / 104,
    borderRadius: ROW_ITEM_CARD_RADIUS,
    flex: 1,
    position: 'relative',
  },
  rowItemIconButton: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    justifyContent: 'center',
    position: 'absolute',
    right: -dimensions[1.5],
    top: -dimensions[1.5],
    width: dimensions[4],
  },
  rowItemImage: {
    borderRadius: ROW_ITEM_CARD_RADIUS - ROW_ITEM_CARD_PADDING,
    height: '100%',
    width: '100%',
  },
  selectedItem: {
    backgroundColor: colors.common.black,
    borderRadius: 8,
    opacity: 0.6,
    position: 'absolute',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;

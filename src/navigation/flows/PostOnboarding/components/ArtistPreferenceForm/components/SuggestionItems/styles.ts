import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const ROW_ITEM_CARD_PADDING = dimensions[0.5];
const ROW_ITEM_CARD_RADIUS = borderRadii['xs'];

const styles = StyleSheet.create({
  emptyRowItem: {
    alignItems: 'center',
    aspectRatio: 75 / 104,
    backgroundColor: colors._newColors.others.paleBlue,
    borderColor: colors._newColors.divider.dividerBlueDiv,
    borderRadius: ROW_ITEM_CARD_RADIUS,
    borderStyle: 'dashed',
    borderWidth: borderWidths.normal,
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[5],
  },
  rowItem: {
    aspectRatio: 75 / 104,
    borderRadius: ROW_ITEM_CARD_RADIUS,
    flex: 1,
    position: 'relative',
  },
  rowItemIconButton: {
    alignItems: 'center',
    backgroundColor: colors._newColors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    height: dimensions[4],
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
    backgroundColor: colors._newColors.common.black,
    opacity: 0.5,
    position: 'absolute',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;

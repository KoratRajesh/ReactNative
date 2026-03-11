import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const ROW_ITEM_CARD_PADDING = dimensions[0.5];
const ROW_ITEM_CARD_RADIUS = borderRadii['xs'];

const styles = StyleSheet.create({
  crossWrapper: {
    padding: 4,
    position: 'absolute',
    right: -10,
    top: -10,
  },
  emptyRowItem: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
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
    paddingTop: dimensions[2],
    zIndex: -1,
  },
  rowItem: {
    aspectRatio: 1,
    borderRadius: ROW_ITEM_CARD_RADIUS,
    flex: 1,
    position: 'relative',
  },
  rowItemIconButton: {
    aspectRatio: 1,
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    height: dimensions[4],
  },
  rowItemImage: {
    borderRadius: ROW_ITEM_CARD_RADIUS - ROW_ITEM_CARD_PADDING,
    height: '100%',
    overflow: 'hidden',
    width: '100%',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;

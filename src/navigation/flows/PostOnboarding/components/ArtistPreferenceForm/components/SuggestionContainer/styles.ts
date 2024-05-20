import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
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
    flex: 1,
    gap: dimensions[3],
  },
  rowItem: {
    aspectRatio: 75 / 104,
    borderRadius: ROW_ITEM_CARD_RADIUS,
    flex: 1,
  },
  rowItemIconButton: {
    alignItems: 'center',
    backgroundColor:
      colors._newColors.typography.vampireBlack + convertBase100ToHex(80),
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
    overflow: 'hidden',
    width: '100%',
  },
  suggestionBody: {
    backgroundColor: colors._newColors.common.white,
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
    flexDirection: 'column',
    gap: dimensions[4],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
  },

  suggestionHeader: { alignSelf: 'center', flex: 1 },
  suggestionTopBar: {
    backgroundColor: colors._newColors.common.white,
    borderBottomColor: colors._newColors.divider.dividerWhiteDiv,
    borderBottomWidth: 1.2,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  suggestionWrapper: {
    flexDirection: 'column',
  },

  tipWrapper: {
    bottom: -dimensions[3.5],
    position: 'absolute',
    right: 16,
  },
  toolTipTextWrapper: {
    backgroundColor: colors._newColors.common.black,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tooltipWrapper: { position: 'absolute', right: 0, top: -44 },
});

export default styles;

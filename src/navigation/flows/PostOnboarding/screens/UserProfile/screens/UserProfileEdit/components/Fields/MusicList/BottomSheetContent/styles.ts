import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const ROW_ITEM_CARD_PADDING = dimensions[0.5];
const ROW_ITEM_CARD_RADIUS = borderRadii['xs'];

const styles = StyleSheet.create({
  body: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[10],
    justifyContent: 'center',
    position: 'relative',
    width: '100%',
  },
  bodyImage: {
    aspectRatio: 1 / 1,
    height: dimensions[20],
  },
  emptyBodyContent: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingVertical: dimensions[3],
  },
  emptyBodyText: {
    color: colors._newColors.typography.vampireBlack,
    textAlign: 'center',
    width: gridSystem.nestedGrid.getWidthByColumns(6),
  },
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  header: {
    alignItems: 'center',
    gap: dimensions[2],
    width: '100%',
  },
  headerSubTitle: { color: colors._newColors.typography.onyx },
  headerWrapper: { gap: dimensions[5] },
  limitMessage: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingBottom: dimensions[6],
    paddingTop: dimensions[4],
    width: '100%',
  },
  limitMessageImage: {
    aspectRatio: 72 / 40,
    height: dimensions[10],
  },
  nonHeader: {
    gap: dimensions[8],

    /**
     * Top padding has been used to add spacing between header (title and search bar) and
     * content body. Because the search results menu will span the size of this view. If
     * gap was used (which is ideal), the search results menu will be down by the same gap
     * and is undesirable.
     */
    paddingTop: dimensions[8],
    position: 'relative',
  },
  nonHeaderIncomplete: { height: dimensions[72] },
  row: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  rowItem: {
    aspectRatio: 75 / 104,
    borderRadius: ROW_ITEM_CARD_RADIUS,
    //  borderWidth: borderWidths.thin,
    flex: 1,
    // padding: ROW_ITEM_CARD_PADDING,
    position: 'relative',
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
  rowWrapper: {
    flex: 1,
    width: '100%',
  },
  wrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[3],
  },
});

export default styles;

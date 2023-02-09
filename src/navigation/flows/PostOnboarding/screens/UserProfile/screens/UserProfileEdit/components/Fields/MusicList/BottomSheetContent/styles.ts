import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';
import { convertBase100ToHex } from '@utils';

const ROW_ITEM_CARD_PADDING = dimensions[0.5];
const ROW_ITEM_CARD_RADIUS = borderRadii['xs'];

const styles = StyleSheet.create({
  body: {
    alignItems: 'center',
    marginBottom: dimensions[14],
    marginTop: dimensions[5],
    position: 'relative',
    width: '100%',
  },
  bodyImage: {
    aspectRatio: 120 / 108,
    height: dimensions[20],
  },
  emptyBodyContent: {
    alignItems: 'center',
    paddingVertical: dimensions[3],
  },
  emptyBodyText: {
    color: colors.vampireBlack,
    paddingHorizontal: dimensions[3],
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  header: {
    alignItems: 'center',
    marginTop: dimensions[2.5],
    width: '100%',
  },
  headerSubTitle: { color: colors.onyx },
  limitMessage: {
    alignItems: 'center',
    marginTop: dimensions[14],
    width: '100%',
  },
  limitMessageImage: {
    aspectRatio: 72 / 40,
    height: dimensions[10],
  },
  nonHeader: { position: 'relative' },
  rowItem: {
    aspectRatio: 75 / 104,
    borderRadius: ROW_ITEM_CARD_RADIUS,
    borderWidth: borderWidths.thin,
    flex: 1,
    padding: ROW_ITEM_CARD_PADDING,
    position: 'relative',
  },
  rowItemIconButton: {
    alignItems: 'center',
    backgroundColor: colors.vampireBlack + convertBase100ToHex(80),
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
  wrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;

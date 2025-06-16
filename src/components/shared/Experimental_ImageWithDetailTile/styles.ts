import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const CARD_RADIUS = borderRadii['xs'];
const SELECTED_CARD_BORDER_WIDTH = borderWidths['normal'];

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  image: {
    borderBottomLeftRadius: CARD_RADIUS,
    borderTopLeftRadius: CARD_RADIUS,
    height: '100%',
    width: dimensions[20],
  },
  imageGradient: {
    bottom: 0,
    height: '100%',
    opacity: 1,
    position: 'absolute',
    right: 0,
    top: 0,
    width: dimensions[2.5],
  },
  newChipWrapper: {
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: 12,
    paddingHorizontal: 2,
  },
  selectedImage: {
    borderBottomLeftRadius: CARD_RADIUS - SELECTED_CARD_BORDER_WIDTH,
    borderTopLeftRadius: CARD_RADIUS - SELECTED_CARD_BORDER_WIDTH,
  },
  selectedWrapper: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    borderWidth: SELECTED_CARD_BORDER_WIDTH,
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: CARD_RADIUS,
    flexDirection: 'row',
    maxHeight: dimensions[16.5],
    minHeight: dimensions[16.5],
  },
});

export default styles;

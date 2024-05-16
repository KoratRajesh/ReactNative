import { Platform, StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const CARD_RADIUS = borderRadii['sm'];
const SELECTED_CARD_BORDER_WIDTH = borderWidths['normal'];

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[5],
  },
  image: {
    borderBottomLeftRadius: CARD_RADIUS,
    borderTopLeftRadius: CARD_RADIUS,
    height: '100%',
    width: dimensions[28],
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
    backgroundColor: colors._newColors.semantics.cinnamonRed,
    borderRadius: 12,
    paddingHorizontal: 2,
  },
  selectedImage: {
    borderBottomLeftRadius: CARD_RADIUS - SELECTED_CARD_BORDER_WIDTH,
    borderTopLeftRadius: CARD_RADIUS - SELECTED_CARD_BORDER_WIDTH,
  },
  selectedWrapper: {
    backgroundColor: colors._newColors.background.tidalGreen,
    borderColor: colors.fernGreen,
    borderWidth: SELECTED_CARD_BORDER_WIDTH,
  },
  wrapper: {
    backgroundColor: colors.cardColor,
    borderRadius: CARD_RADIUS,
    elevation: 10,
    flexDirection: 'row',
    maxHeight: dimensions[28],
    minHeight: dimensions[23],
    shadowColor: Platform.select({
      ios: colors.black + convertBase100ToHex(16),
      android: colors.black + convertBase100ToHex(50),
    }),
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
});

export default styles;

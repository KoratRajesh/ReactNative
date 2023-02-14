import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

import { convertBase100ToHex } from '@utils';

const CARD_PADDING = dimensions[1];
const CARD_CROSS_BUTTON_OFFSET = dimensions[2];

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.vampireBlack,
    borderRadius: borderRadii['md'],
    borderWidth: borderWidths.normal,
    flex: 1,
    padding: CARD_PADDING,
    position: 'relative',
  },
  cardCrossButton: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.vampireBlack + convertBase100ToHex(80),
    borderRadius: borderRadii['full'],
    justifyContent: 'center',
    position: 'absolute',
    right: -CARD_CROSS_BUTTON_OFFSET,
    top: -CARD_CROSS_BUTTON_OFFSET,
    width: dimensions[5],
  },
  cardImage: {
    borderRadius: borderRadii['md'] - CARD_PADDING,
    height: '100%',
    overflow: 'hidden',
  },
  cardImageBackground: {
    borderRadius: borderRadii['md'] - CARD_PADDING,
    bottom: CARD_PADDING,
    left: CARD_PADDING,
    position: 'absolute',
    right: CARD_PADDING,
    top: CARD_PADDING,
  },
});

export default styles;

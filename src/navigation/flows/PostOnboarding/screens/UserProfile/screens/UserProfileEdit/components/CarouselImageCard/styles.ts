import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions } from '@foundation';

const CARD_PADDING = dimensions[1];
const CARD_CROSS_BUTTON_OFFSET = dimensions[2];

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors._newColors.common.white,

    borderRadius: borderRadii['md'],

    flex: 1,

    position: 'relative',
  },
  cardCrossButton: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.vampireBlack + convertBase100ToHex(80),
    borderRadius: borderRadii['full'],
    justifyContent: 'center',
    marginRight: dimensions[2],
    position: 'absolute',
    right: -CARD_CROSS_BUTTON_OFFSET,
    top: -CARD_CROSS_BUTTON_OFFSET,
    width: dimensions[6],
  },
  cardImage: {
    borderRadius: borderRadii['md'] - CARD_PADDING,
    height: '100%',
    overflow: 'hidden',
  },
  cardImageBackground: {
    borderRadius: borderRadii['md'] - CARD_PADDING,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
});

export default styles;

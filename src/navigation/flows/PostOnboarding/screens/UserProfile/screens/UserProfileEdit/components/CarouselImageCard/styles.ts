import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const CARD_PADDING = dimensions[1];

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii['md'],
    flex: 1,
    position: 'relative',
  },
  cardCrossButton: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.yaleBlue,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    justifyContent: 'center',
    marginRight: dimensions[2],
    position: 'absolute',
    right: -dimensions[4],
    top: -dimensions[2],
    width: dimensions[5],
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

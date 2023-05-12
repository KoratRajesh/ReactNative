import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions } from '@foundation';

const CARD_BORDER = borderWidths['normal'];

const styles = StyleSheet.create({
  gradient: {
    alignItems: 'flex-start',
    bottom: 0,
    left: 0,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[8],
    position: 'absolute',
    right: 0,
  },
  image: { aspectRatio: 4 / 5 },
  imageFallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.darkBlueExtraLight,
  },
  wrapper: {
    borderBottomWidth: CARD_BORDER,
    borderColor: colors.black,
    overflow: 'hidden',
    width: '100%',
  },
});

export default styles;

import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions } from '@foundation';

const CARD_RADIUS = borderRadii['md'];
const CARD_PADDING = dimensions[2];

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[2] },
  gif: {
    aspectRatio: 1 / 1,
    width: '100%',
  },
  gifCover: { ...StyleSheet.absoluteFillObject },
  media: {
    aspectRatio: 1 / 1,
    borderRadius: CARD_RADIUS - CARD_PADDING,
    overflow: 'hidden',
    width: '100%',
  },
  text: { color: colors.vampireBlack },
  textContentWrapper: { paddingHorizontal: dimensions[1] },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: colors.black + convertBase100ToHex(24),
    justifyContent: 'center',
  },
});

export default styles;

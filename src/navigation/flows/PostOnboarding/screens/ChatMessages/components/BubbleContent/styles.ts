import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions } from '@foundation';

const CARD_RADIUS = borderRadii['md'];
const CARD_PADDING = dimensions[2];

const styles = StyleSheet.create({
  complimentAsset: {
    aspectRatio: 3 / 4,
    borderRadius: 12,
    width: '100%',
  },
  contentWrapper: { gap: dimensions[2] },
  gif: {
    aspectRatio: 1 / 1,
    width: '100%',
  },
  gifCover: { ...StyleSheet.absoluteFillObject },
  highlighted: {
    color: colors.primary.blueShadesBlue_3,
    textDecorationLine: 'underline',
  },
  media: {
    aspectRatio: 1 / 1,
    borderRadius: CARD_RADIUS - CARD_PADDING,
    overflow: 'hidden',
    width: '100%',
  },
  playIcon: {
    left: '40%',
    opacity: 0.8,
    position: 'absolute',
    top: '40%',
  },
  promptsView: {
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: 8,
    padding: 12,
  },
  quotes: {
    height: 15,
    position: 'absolute',
    right: 0,
    top: -5,
    width: 20,
  },
  text: { color: colors.typography.vampireBlack },
  textContentWrapper: { paddingHorizontal: dimensions[1] },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(24),
    justifyContent: 'center',
  },
});

export default styles;

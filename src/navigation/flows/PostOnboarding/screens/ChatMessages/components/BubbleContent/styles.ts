import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions } from '@foundation';

const CARD_RADIUS = borderRadii['md'];
const CARD_PADDING = dimensions[2];

const styles = StyleSheet.create({
  chipInside: {
    borderRadius: borderRadii.xs,
    padding: dimensions[1],
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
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
  interestsWrap: {
    borderRadius: borderRadii.sm,
    gap: dimensions[2],
    overflow: 'hidden',
    padding: dimensions[3],
    width: '100%',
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
  profileSectionReply: {
    gap: dimensions[2],
  },
  promptsView: {
    borderRadius: 12,
    gap: 8,
    padding: 12,
  },
  quotes: {
    height: dimensions[7],
    transform: [{ scaleX: -1 }],
    width: dimensions[9.5],
    zIndex: 2,
  },
  text: { color: colors.typography.vampireBlack },
  textContentWrapper: { paddingHorizontal: dimensions[1] },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(24),
    justifyContent: 'center',
  },
  viewOnceWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    padding: 4,
  },
});

export default styles;

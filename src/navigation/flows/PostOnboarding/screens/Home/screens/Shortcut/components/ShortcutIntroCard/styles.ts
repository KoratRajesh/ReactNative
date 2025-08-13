import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const newTextColor = '#0E3148';

const styles = StyleSheet.create({
  arcWrap: {
    height: dimensions[14],
    width: '100%',
  },
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  cardTopWrap: {
    gap: 12,
    height: '44%',
    justifyContent: 'flex-end',
    width: '100%',
  },
  headerImage: {
    height: dimensions[34],
  },
  imageWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    padding: dimensions[2],
    position: 'absolute',
    width: 108,
  },
  infoText: {
    color: colors.background.white,
    textAlign: 'center',
  },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[10],
    height: '56%',
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  lockOverlay: {
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(60),
    borderRadius: borderRadii.full,
    ...StyleSheet.absoluteFillObject,
  },
  lockedView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
    width: '100%',
  },
  lottie: {
    height: '100%',
    width: '100%',
  },
  mainWrapper: {
    height: '100%',
    width: '100%',
  },
  newTag: {
    alignSelf: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderColor: newTextColor,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thicker,
    bottom: -dimensions[1.5],
    paddingHorizontal: dimensions[2],
    position: 'absolute',
  },
  newTagText: { color: colors.primary.yaleBlue },
  profileWrap: { aspectRatio: 1, width: '100%' },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    bottom: 0,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  progressRingContainer: {
    alignItems: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[30],
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  shortCutTitle: {
    color: colors.background.tidalGreen,
  },
  topGradientBg: StyleSheet.absoluteFillObject,
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flex: 1,
  },
});

export default styles;

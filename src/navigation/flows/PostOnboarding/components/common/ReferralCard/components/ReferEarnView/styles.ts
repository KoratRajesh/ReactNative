import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  freePoke: {
    bottom: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    width: 122,
  },
  giftIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 20,
    position: 'absolute',
  },
  giftIconWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    height: 40,
    justifyContent: 'center',
    marginBottom: 8,
  },
  gradientBg: StyleSheet.absoluteFillObject,
  info: { color: colors.typography.onyx },
  info1: { color: colors.typography.vampireBlack },
  insideWrap: {
    paddingRight: 130,
  },
  progressWrapper: {
    borderRadius: borderRadii.full,
    height: dimensions[10],
    overflow: 'hidden',
  },
  titleTextContainer: {
    gap: dimensions[1],
  },
  wrapper: {
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    gap: dimensions[2],
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: dimensions[2],
    // height: 106,
  },
});

export default styles;

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  catGif: {
    height: '100%',
    width: '100%',
  },
  failedIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.semantics.cinnamonRedRed_2,
    borderRadius: borderRadii.full,
    height: dimensions[15],
    justifyContent: 'center',
  },
  iconWrap: { aspectRatio: 1, width: dimensions[8] },
  infoSubTitle: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  infoTitle: {
    color: colors.background.white,
    textAlign: 'center',
  },
  infoWrapper: { gap: dimensions[2] },
  insideWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[6],
  },
  retryButton: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thick,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingVertical: dimensions[3],
    width: '100%',
  },
  retryText: { color: colors.primary.yaleBlue },
  topView: {
    backgroundColor: colors.red,
    flex: 1,
  },
  wrapper: {
    borderRadius: borderRadii.lg,
    flex: 1,
    overflow: 'hidden',
  },
});

export default styles;

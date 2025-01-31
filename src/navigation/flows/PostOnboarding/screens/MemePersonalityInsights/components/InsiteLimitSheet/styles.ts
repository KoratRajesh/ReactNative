import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bodyWrapper: {
    borderRadius: borderRadii.md,
    overflow: 'hidden',
  },
  bottomSheet: {
    gap: dimensions[6],
  },
  headerWrapper: {
    alignItems: 'flex-end',
  },
  infoImageWrap: {
    height: 180,
    width: 160,
  },
  lottie: {
    aspectRatio: 302 / 372,
    justifyContent: 'center',
  },
  tipWrapper: {},
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.md,
    padding: dimensions[2],
  },
  tooltipText: {
    color: colors.typography.typoWhite,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
    textAlign: 'center',
  },
  wrapper: { padding: dimensions[5] },
});

export default styles;

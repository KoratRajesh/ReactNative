import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'flex-end',
  },
  infoImageWrap: {
    aspectRatio: 183 / 223,
    width: dimensions[45],
  },
  lottie: {
    aspectRatio: 302 / 372,
    justifyContent: 'center',
  },
  tipWrapper: {
    right: -dimensions[10],
  },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.md,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  tooltipText: {
    color: colors.typography.typoWhite,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;

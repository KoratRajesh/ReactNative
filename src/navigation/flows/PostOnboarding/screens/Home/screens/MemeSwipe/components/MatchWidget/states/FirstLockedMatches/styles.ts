import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  emptyBar: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.zero,
    height: '100%',
  },
  infoText: {
    flex: 1,
  },
  progressBarWrapper: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  wrap: {
    borderRadius: borderRadii.md,
    flex: 1,
    gap: dimensions[1],
    overflow: 'hidden',
  },
});

export default styles;

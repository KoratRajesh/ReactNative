import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors._newColors.primary.yaleBlue,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths.zero,
    height: '100%',
    left: 0,
    position: 'absolute',
    top: 0,
    width: 0,
  },
  contentWrapper: {
    flex: 1,
    gap: dimensions[2],
  },
  emptyBar: {
    backgroundColor: colors._newColors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.zero,
    height: '100%',
  },
  progressBarWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  wrapper: {
    borderRadius: borderRadii['xs'],
    flex: 1,
    height: dimensions[1.5],
    maxHeight: dimensions[1.5],
    overflow: 'hidden',
    position: 'relative',
  },
});

export default styles;

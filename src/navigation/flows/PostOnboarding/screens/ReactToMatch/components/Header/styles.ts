import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  tipWrapper: { bottom: 22, position: 'absolute', right: 10 },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tooltipText: { color: colors.primary.blueShadesBlue_8 },
  tooltipWrapper: { position: 'absolute', right: -12, top: 44, zIndex: 4 },
  undoIconWrap: {
    marginLeft: 'auto',
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingBottom: dimensions[2],
  },
});

export default styles;

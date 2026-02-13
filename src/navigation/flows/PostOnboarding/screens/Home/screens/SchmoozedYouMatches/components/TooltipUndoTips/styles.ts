import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  tipIcon: {
    alignSelf: 'flex-end',
    height: 12,
    right: 15,
    width: 16,
  },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tooltipText: { color: colors.common.white },
  tooltipWrapper: { position: 'absolute', right: 44, top: 80, zIndex: 4 },
});

export default styles;

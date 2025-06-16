import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  infoIcon: { transform: [{ scaleY: -1 }] },
  tipWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.transparent,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 8,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
  tooltipText: { color: colors.typography.onyx, flex: 1 },
});

export default styles;

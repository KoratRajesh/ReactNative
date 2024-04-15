import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bulletText: { color: colors.onyx, flex: 1 },
  bulletWrapper: { flexDirection: 'row', flex: 1, gap: 12 },
  header: { textAlign: 'center' },
  infoIcon: { transform: [{ scaleY: -1 }] },
  infoWrapper: { gap: 16 },
  textWrapper: { gap: 12 },
  tipWrapper: {
    alignItems: 'center',
    backgroundColor: colors.cardGreenColor,
    borderColor: colors.darkGreen,
    borderRadius: 8,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  tooltipText: { color: colors.shadyGreen, flex: 1 },
  wrapper: { gap: 28, paddingHorizontal: 20 },
});

export default styles;

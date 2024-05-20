import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bulletText: { color: colors._newColors.typography.onyx, flex: 1 },
  bulletWrapper: { flexDirection: 'row', flex: 1, gap: dimensions[3] },
  header: {
    color: colors._newColors.typography.vampireBlack,
    textAlign: 'center',
  },
  infoIcon: { transform: [{ scaleY: -1 }] },
  infoWrapper: { gap: dimensions[4] },
  textWrapper: { gap: dimensions[3] },
  tipWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.greenShades.matchRecCard,
    borderColor: colors._newColors.greenShades.matchRecCard,
    borderRadius: 8,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  tooltipText: { color: colors._newColors.greenShades.gShadesGreen_3, flex: 1 },
  wrapper: {
    gap: dimensions[7],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
});

export default styles;

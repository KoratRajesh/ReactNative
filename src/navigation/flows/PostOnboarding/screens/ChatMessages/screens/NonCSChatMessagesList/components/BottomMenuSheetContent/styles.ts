import { borderRadii, colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingVertical: dimensions[4],
  },
  divider: {
    backgroundColor: colors.background.arcticBlue,
    height: stroke['md'],
    marginHorizontal: dimensions[2],
  },
  getReadReceipts: { color: colors.background.tidalGreen },
  getReadReceiptsView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[3],
  },
  gradient: { ...StyleSheet.absoluteFillObject, borderRadius: borderRadii.md },
  readReceiptIcon: {
    aspectRatio: 1,
    height: dimensions[6],
  },
});

export default styles;

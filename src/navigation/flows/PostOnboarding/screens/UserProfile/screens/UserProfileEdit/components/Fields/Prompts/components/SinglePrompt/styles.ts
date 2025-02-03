import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  aiText: { color: colors.background.tidalGreen, flex: 1 },
  aiWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  bottomRadius: {
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
  },
  bottomWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    padding: dimensions[4],
  },
  prompt: { flex: 1 },
  topWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    color: colors.typography.vampireBlack,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
  wrapper: { overflow: 'hidden' },
});

export default styles;

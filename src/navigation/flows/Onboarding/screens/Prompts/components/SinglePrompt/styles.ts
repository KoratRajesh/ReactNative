import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  answer: { color: colors.typography.onyx },
  bottomWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
    padding: dimensions[4],
  },
  prompt: { color: colors.typography.onyx, flex: 1 },
  topWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    color: colors.typography.vampireBlack,
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
  wrapper: {},
});

export default styles;

import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    gap: 8,
  },
  headingText: {
    color: colors.typography.onyx,
    flex: 0,
  },
  icon: { aspectRatio: 1, height: dimensions[5] },
  placeholderText: {
    color: colors.primary.yaleBlue,
  },
  text: {
    color: colors.typography.vampireBlack,
  },
  valueText: {
    flex: 1,
    textAlign: 'right',
  },
  valueWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: 4,
    justifyContent: 'space-between',
  },
  wrapper: {
    flexDirection: 'row',
    gap: dimensions[5],
    paddingVertical: dimensions[4],
  },
});

export default styles;

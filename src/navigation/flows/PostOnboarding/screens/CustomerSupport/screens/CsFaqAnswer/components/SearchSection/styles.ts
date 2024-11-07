import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[4],
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[4],
  },
  questionText: {
    color: colors.typography.vampireBlack,
    flex: 1,
  },
  questionWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
  },
  wrapper: {
    gap: dimensions[3],
  },
});

export default styles;

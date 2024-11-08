import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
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

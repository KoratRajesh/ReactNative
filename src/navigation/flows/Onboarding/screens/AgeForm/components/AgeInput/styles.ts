import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const styles = StyleSheet.create({
  container: { flexDirection: 'column', gap: dimensions[2] },
  errorStack: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  feedbackText: { color: colors._newColors.semantics.cinnamonRed },
  innerWrapper: {
    flexDirection: 'column',
    gap: dimensions[2],
    minWidth: dimensions[18],
  },
  wrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[5],
  },
});
export { styles };

import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  errorStack: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  feedbackText: { color: colors._newColors.semantics.cinnamonRed },

  genderWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
  },
  innerWrapper: { flexDirection: 'column', gap: dimensions[3] },
  wrapper: { flexDirection: 'column', gap: dimensions[2] },
});

export default styles;

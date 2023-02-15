import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  errorStack: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  feedbackText: { color: colors.cinnabarRed },
  wrapper: {
    gap: dimensions[2],
    width: '100%',
  },
});

export default styles;

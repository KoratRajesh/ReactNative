import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  answer: { color: colors.vampireBlack },
  answerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  label: { color: colors.onyx },
  wrapper: { gap: dimensions[1] },
});

export default styles;

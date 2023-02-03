import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  answer: { color: colors.vampireBlack },
  header: { alignItems: 'flex-start' },
  headerText: {
    color: colors.onyx,
    flex: 1,
  },
  wrapper: {
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['sm'],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
});

export default styles;

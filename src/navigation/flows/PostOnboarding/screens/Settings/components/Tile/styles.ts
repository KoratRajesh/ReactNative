import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    marginRight: dimensions[4],
  },
  description: { color: colors.onyx },
  title: {
    color: colors.vampireBlack,
    marginBottom: dimensions[2],
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: dimensions[4],
  },
});

export default styles;

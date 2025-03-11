import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    gap: dimensions[1],
    marginRight: dimensions[4],
  },
  description: { color: colors.typography.onyx },
  iconAlign: { alignSelf: 'flex-start' },
  iconWrapper: { alignSelf: 'center', marginRight: dimensions[2] },
  title: {
    color: colors.typography.vampireBlack,
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});

export default styles;

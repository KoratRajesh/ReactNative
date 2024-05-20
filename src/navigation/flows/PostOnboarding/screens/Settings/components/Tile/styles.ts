import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    gap: dimensions[1],
    marginRight: dimensions[4],
  },
  description: { color: colors._newColors.typography.onyx },
  iconWrapper: { alignSelf: 'flex-start', marginRight: 8 },
  title: {
    color: colors._newColors.typography.vampireBlack,
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});

export default styles;

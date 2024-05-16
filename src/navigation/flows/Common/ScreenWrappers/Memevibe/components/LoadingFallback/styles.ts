import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: { minHeight: dimensions[13] },
  gif: { flex: 1 },
  innerWrapper: {
    flex: 1,
    gap: dimensions[8],
    justifyContent: 'center',
  },
  videoWrapper: {
    aspectRatio: 1 / 1,
    backgroundColor: colors._newColors.common.white,
    overflow: 'hidden',
    width: '100%',
  },
  wrapper: { flex: 1 },
});

export default styles;

import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    alignSelf: 'center',
    bottom: 32,
    position: 'absolute',
    width: '100%',
  },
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
  wrapper: { flex: 1, paddingHorizontal: dimensions[5] },
});

export default styles;

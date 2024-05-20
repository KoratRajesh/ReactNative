import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    paddingBottom: 32,
    paddingHorizontal: 20,
    paddingTop: 12,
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

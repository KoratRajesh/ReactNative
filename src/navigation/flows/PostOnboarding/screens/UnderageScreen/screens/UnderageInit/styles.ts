import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: dimensions[5],
    paddingTop: 16,
    position: 'absolute',
    right: 0,
  },
  gif: { flex: 1 },
  gifWrapper: {
    aspectRatio: 1.75,
    borderRadius: 12,
    overflow: 'hidden',
    width: '100%',
  },
  titleWrapper: { gap: 12 },
  wrapper: {
    flex: 1,
    gap: 32,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;

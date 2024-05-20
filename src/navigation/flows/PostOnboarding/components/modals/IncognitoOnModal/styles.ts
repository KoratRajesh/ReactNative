import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionView: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.6,
  },
  gif: { aspectRatio: 1.8, borderRadius: 12, width: '100%' },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;

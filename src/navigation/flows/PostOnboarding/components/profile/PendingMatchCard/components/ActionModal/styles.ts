import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionItem: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  actionView: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[3],
    bottom: dimensions[26],
    gap: dimensions[3.5],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[5],
    position: 'absolute',
    right: dimensions[4],
  },
  background: { flex: 1 },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.75,
  },
  closeButton: {
    bottom: 0,
    position: 'absolute',
  },
  icon: { aspectRatio: 1, height: dimensions[5] },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'center',
  },
});

export { styles };

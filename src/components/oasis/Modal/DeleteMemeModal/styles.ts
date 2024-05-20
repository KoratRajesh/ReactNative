import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  alertWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    flexDirection: 'column',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  background: { flex: 1 },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  buttons: { flexDirection: 'row', gap: 20, justifyContent: 'flex-end' },
  carouselWrapper: {
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  deleteText: {
    alignSelf: 'center',
    color: colors._newColors.typography.onyx,
    flex: 1,
    flexWrap: 'wrap',
  },
  dustbin: { height: 68, width: 52 },
  dustbinView: { flexDirection: 'row', gap: 4 },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
  },
});

export { styles };

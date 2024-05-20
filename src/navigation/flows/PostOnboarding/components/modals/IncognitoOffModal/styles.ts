import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.6,
  },
  image: {
    aspectRatio: 1.56,
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    width: '100%',
  },
  modalView: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    paddingBottom: dimensions[6],
  },
  text: { textAlign: 'center' },
  textView: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;

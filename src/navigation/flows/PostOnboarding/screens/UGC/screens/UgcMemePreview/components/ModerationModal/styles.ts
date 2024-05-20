import { StyleSheet } from 'react-native';
import { dimensions, colors } from '@foundation';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.8,
  },
  gif: {
    alignSelf: 'center',
    aspectRatio: 0.75,
    borderRadius: dimensions[3],
    height: dimensions[63],
  },
  innerWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[4],
    flexDirection: 'column',
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  text: { textAlign: 'center' },
  textWrapper: { gap: dimensions[2] },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;

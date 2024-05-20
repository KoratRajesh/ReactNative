import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionView: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[3],
    bottom: dimensions[8],
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.6,
  },
  lottie: { aspectRatio: 1, height: dimensions[30] },
  text: {
    textAlign: 'center',
  },
  textGroup: {
    flexDirection: 'column',
    gap: dimensions[3],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
  },
});

export { styles };

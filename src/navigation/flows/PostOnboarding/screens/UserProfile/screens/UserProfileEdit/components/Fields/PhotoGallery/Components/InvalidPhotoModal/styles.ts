import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionView: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[5],
    bottom: dimensions[2],
    gap: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.6,
  },
  image: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 160,
  },
  text: { textAlign: 'center' },
  warningIcon: {
    bottom: 90,
    height: 32,
    left: Dimensions.get('screen').width / 2 + 20,
    position: 'absolute',
    width: 32,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;

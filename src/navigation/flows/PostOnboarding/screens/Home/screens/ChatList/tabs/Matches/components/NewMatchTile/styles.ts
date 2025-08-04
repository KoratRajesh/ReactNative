import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const CHIP_COLOR = '#CDEBF6';
const DURATION_COLOR = '#14779A';

const styles = StyleSheet.create({
  duration: { color: DURATION_COLOR },
  durationWrapper: {
    alignSelf: 'center',
    backgroundColor: CHIP_COLOR,
    borderColor: colors.common.white,
    borderRadius: borderRadii['sm'],
    borderWidth: borderWidths['thicker'],
    paddingHorizontal: dimensions[1],
    paddingVertical: dimensions[0.5] / 2,
    position: 'absolute',
    top: '100%',
    transform: [{ translateY: dimensions[1] }],
  },
  icon: {
    alignSelf: 'center',
    aspectRatio: 1,
    bottom: 0,
    height: dimensions[5],
    position: 'absolute',
  },
  image: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    width: '100%',
  },
  ringWrapper: {
    aspectRatio: 1,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  wrapper: {
    height: dimensions[19.5],
    padding: dimensions[1.5],
    width: dimensions[18],
  },
});

export default styles;

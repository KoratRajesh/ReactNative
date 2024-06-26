import { borderRadii, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';
const flip_bg = `rgba(69, 69, 69, 0.45)`;
const styles = StyleSheet.create({
  camera: { aspectRatio: 3 / 4, width: Dimensions.get('screen').width },
  flipWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: flip_bg,
    borderRadius: borderRadii.full,
    height: 52,
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: dimensions[9],
    paddingHorizontal: dimensions[6],
  },
  footerImage: {
    aspectRatio: 1,
    height: dimensions[13],
  },
  header: {
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;

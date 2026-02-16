import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';
const flip_bg = `rgba(69, 69, 69, 0.45)`;
const styles = StyleSheet.create({
  camera: { aspectRatio: 3 / 4, width: Dimensions.get('screen').width },
  closeButton: {
    backgroundColor: colors.common.black,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[1.5],
    transform: [{ scaleX: -1 }],
  },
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
    alignItems: 'flex-start',
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  loaderWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    height: dimensions[13],
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
